import { bookmarks, createFromSnapshot } from "./api.js";

// Chrome's bookmarks.move() interprets `index` as "insert before the item currently at
// this index" (measured before the moved node is removed). These helpers compute a full
// desired child order and then apply it with the minimum number of moves, which avoids
// all the off-by-one bugs of moving items one at a time.

export async function applyOrder(parentId, desiredIds) {
  const live = (await bookmarks.getChildren(parentId)).map(child => child.id);
  for (let index = 0; index < desiredIds.length; index += 1) {
    const id = desiredIds[index];
    const currentIndex = live.indexOf(id);
    if (currentIndex === index) continue;
    await bookmarks.move(id, { parentId, index });
    if (currentIndex !== -1) live.splice(currentIndex, 1);
    live.splice(index, 0, id);
  }
}

// Move `ids` (in order) into `parentId`, inserted before `beforeId` (or appended).
export async function moveIdsTo(ids, parentId, beforeId = null) {
  const moving = new Set(ids);
  const siblings = (await bookmarks.getChildren(parentId)).map(child => child.id).filter(id => !moving.has(id));
  let insertAt = beforeId ? siblings.indexOf(beforeId) : siblings.length;
  if (insertAt < 0) insertAt = siblings.length;
  siblings.splice(insertAt, 0, ...ids);
  await applyOrder(parentId, siblings);
}

// Put moved items back where they were. `records` hold each item's original parent and index.
// `ignoreIds` are items about to be removed (e.g. folders an operation created); they're
// left out when computing indexes so the restored order is right once they're gone.
export async function restorePositions(records, ignoreIds = []) {
  const ignore = new Set(ignoreIds.map(resolveId));
  const byParent = new Map();
  for (const record of records) {
    const id = resolveId(record.id);
    const parentId = resolveId(record.parentId);
    if (!(await exists(id)) || !(await exists(parentId))) continue;
    if (!byParent.has(parentId)) byParent.set(parentId, []);
    byParent.get(parentId).push({ id, index: record.index ?? Number.MAX_SAFE_INTEGER });
  }
  for (const [parentId, items] of byParent) {
    const returning = new Set(items.map(item => item.id));
    const live = (await bookmarks.getChildren(parentId)).map(child => child.id).filter(id => !returning.has(id));
    const order = live.filter(id => !ignore.has(id));
    for (const item of items.sort((a, b) => a.index - b.index)) {
      order.splice(Math.min(item.index, order.length), 0, item.id);
    }
    await applyOrder(parentId, [...order, ...live.filter(id => ignore.has(id))]);
  }
}

async function exists(id) {
  if (!id) return false;
  try {
    await chrome.bookmarks.get(id);
    return true;
  } catch {
    return false;
  }
}

export async function removeIds(ids) {
  for (const id of [...ids].reverse()) {
    const liveId = resolveId(id);
    try {
      await bookmarks.removeTree(liveId);
    } catch {
      // Already gone.
    }
  }
}

// Deleted-then-restored bookmarks get new IDs. Older undo entries keep working by
// resolving their IDs through this map.
const idRemap = new Map();

export function resolveId(id) {
  let current = id;
  const seen = new Set();
  while (idRemap.has(current) && !seen.has(current)) {
    seen.add(current);
    current = idRemap.get(current);
  }
  return current;
}

export async function restoreSnapshots(snapshots, fallbackParentId) {
  const sorted = [...snapshots].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
  const restoredIds = [];
  for (const snap of sorted) {
    const parentId = (await exists(resolveId(snap.parentId))) ? resolveId(snap.parentId) : fallbackParentId;
    const created = await createFromSnapshotTracked(snap, parentId, snap.index);
    restoredIds.push(created.id);
  }
  return restoredIds;
}

async function createFromSnapshotTracked(snap, parentId, index) {
  const data = { parentId, title: snap.title };
  if (typeof index === "number") {
    const siblingCount = (await bookmarks.getChildren(parentId)).length;
    data.index = Math.min(index, siblingCount);
  }
  if (snap.url) data.url = snap.url;
  const created = await bookmarks.create(data);
  idRemap.set(snap.id, created.id);
  if (!snap.url) {
    for (const child of snap.children || []) await createFromSnapshotTracked(child, created.id);
  }
  return created;
}

export { createFromSnapshot };
