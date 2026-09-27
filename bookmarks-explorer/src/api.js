import { indexTree, state } from "./state.js";

// All bookmark mutations go through `batch()` so a multi-step operation (sort, paste,
// undo, AI apply…) triggers exactly one tree reload and one render at the end instead
// of one per change event.

let batchDepth = 0;
let reloadTimer = null;
let reloadPromise = null;
let onReload = () => {};

export function setReloadHandler(handler) {
  onReload = handler;
}

export async function loadTree() {
  const tree = await chrome.bookmarks.getTree();
  indexTree(tree);
  return tree;
}

export async function reload() {
  if (reloadTimer) {
    clearTimeout(reloadTimer);
    reloadTimer = null;
  }
  if (!reloadPromise) {
    reloadPromise = (async () => {
      try {
        await loadTree();
        onReload();
      } finally {
        reloadPromise = null;
      }
    })();
  }
  return reloadPromise;
}

export function scheduleReload() {
  if (batchDepth > 0) return;
  clearTimeout(reloadTimer);
  reloadTimer = setTimeout(() => {
    reloadTimer = null;
    reload().catch(() => {});
  }, 30);
}

export async function batch(work) {
  batchDepth += 1;
  try {
    return await work();
  } finally {
    batchDepth -= 1;
    if (batchDepth === 0) await reload().catch(() => {});
  }
}

export function isBatching() {
  return batchDepth > 0;
}

export function listenForExternalChanges() {
  const events = ["onCreated", "onRemoved", "onChanged", "onMoved", "onChildrenReordered", "onImportEnded"];
  for (const name of events) chrome.bookmarks[name]?.addListener(scheduleReload);
}

export const bookmarks = {
  create: data => chrome.bookmarks.create(data),
  update: (id, changes) => chrome.bookmarks.update(id, changes),
  move: (id, destination) => chrome.bookmarks.move(id, destination),
  remove: id => chrome.bookmarks.remove(id),
  removeTree: id => chrome.bookmarks.removeTree(id),
  async getChildren(id) {
    return chrome.bookmarks.getChildren(id);
  }
};

// Fresh index of a node inside its parent (the cached tree can be stale mid-batch).
export async function getLiveNode(id) {
  const [node] = await chrome.bookmarks.get(id);
  return node;
}

export function snapshot(node) {
  return {
    id: node.id,
    parentId: node.parentId,
    index: node.index,
    title: node.title || "",
    url: node.url || null,
    children: (node.children || []).map(snapshot)
  };
}

export async function createFromSnapshot(snap, parentId, index, titleOverride = null) {
  const data = { parentId, title: titleOverride ?? snap.title };
  if (typeof index === "number") data.index = index;
  if (snap.url) data.url = snap.url;
  const created = await chrome.bookmarks.create(data);
  if (!snap.url) {
    for (const child of snap.children || []) {
      await createFromSnapshot(child, created.id, undefined);
    }
  }
  return created;
}

export { state };
