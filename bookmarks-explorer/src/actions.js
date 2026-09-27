import { batch, bookmarks, snapshot } from "./api.js";
import {
  canAddInto,
  canModifyNode,
  countDescendants,
  getDisplayTitle,
  getDomain,
  getNode,
  getTopLevelNodes,
  isDescendant,
  isFolder,
  isOpenableUrl,
  normalizeUrl,
  parseUrl,
  plural,
  state
} from "./state.js";
import { applyOrder, moveIdsTo, removeIds, resolveId, restorePositions, restoreSnapshots } from "./ops.js";
import { pushUndo } from "./undo.js";
import { showErrorToast, showToast } from "./toast.js";
import { confirmDialog, promptAddBookmark, promptAddFolder, promptEditBookmark, promptMove } from "./dialogs.js";
import { flashRows, getSelectedNodes, renderContent, scrollRowIntoView, setSelection } from "./list.js";
import { markInlineEditAsNew, startInlineEdit } from "./inline-edit.js";
import { navigateTo } from "./nav.js";

// ---------- Helpers ----------

function modifiable(nodes) {
  return getTopLevelNodes(nodes.filter(canModifyNode));
}

function describe(nodes) {
  if (nodes.length === 1) return `“${getDisplayTitle(nodes[0])}”`;
  return plural(nodes.length, "item");
}

function positions(nodes) {
  return nodes.map(node => ({ id: node.id, parentId: node.parentId, index: node.index }));
}

export function currentFolder() {
  return getNode(state.currentFolderId);
}

// After an operation, show the affected items selected in the current folder.
function selectResult(ids) {
  const visible = new Set(state.visibleItems.map(node => node.id));
  const shown = ids.filter(id => visible.has(id));
  if (!shown.length) return;
  setSelection(shown, { preview: false });
  scrollRowIntoView(shown[shown.length - 1]);
  flashRows(shown);
}

// ---------- Opening ----------

export function collectUrls(nodes) {
  const urls = [];
  const walk = node => {
    if (!node) return;
    if (!isFolder(node)) {
      if (isOpenableUrl(node.url)) urls.push(node.url);
      return;
    }
    for (const child of node.children || []) walk(child);
  };
  nodes.forEach(walk);
  return urls;
}

export async function openUrls(urls, mode = "tab") {
  if (!urls.length) return;
  if (urls.length > 15) {
    const ok = await confirmDialog({
      title: `Open ${urls.length} tabs?`,
      message: "That's a lot of tabs at once. Do you want to continue?",
      confirmLabel: "Open all",
      danger: false
    });
    if (!ok) return;
  }
  try {
    if (mode === "window") {
      await chrome.windows.create({ url: urls, focused: true });
    } else if (mode === "incognito") {
      await chrome.windows.create({ url: urls, incognito: true });
    } else {
      const active = mode === "tab" && urls.length === 1;
      for (const url of urls) await chrome.tabs.create({ url, active });
    }
  } catch {
    showErrorToast(mode === "incognito" ? "Allow this extension in Incognito to open incognito windows." : "Couldn't open that link.");
  }
}

export function openNode(node, { background = false } = {}) {
  if (!node) return;
  if (isFolder(node)) {
    navigateTo(node.id, { focusList: true });
    return;
  }
  if (!isOpenableUrl(node.url)) {
    showErrorToast("This bookmark can't be opened from the extension.");
    return;
  }
  chrome.tabs.create({ url: node.url, active: !background }).catch(() => showErrorToast("Couldn't open that link."));
}

export function openSelection(nodes) {
  if (nodes.length === 1) {
    openNode(nodes[0]);
    return;
  }
  openUrls(collectUrls(nodes.filter(node => !isFolder(node))));
}

export async function copyLinkAddresses(nodes) {
  const urls = collectUrls(nodes);
  if (!urls.length) return;
  try {
    await navigator.clipboard.writeText(urls.join("\n"));
    showToast(urls.length === 1 ? "Link address copied." : `${urls.length} link addresses copied.`);
  } catch {
    showErrorToast("Couldn't write to the clipboard.");
  }
}

export function showInFolder(node) {
  if (!node?.parentId) return;
  navigateTo(node.parentId, { select: [node.id], focusList: true });
}

// ---------- Clipboard ----------

function clipboardText(nodes) {
  const urls = collectUrls(nodes);
  return urls.length ? urls.join("\n") : nodes.map(getDisplayTitle).join("\n");
}

async function writeSystemClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // The internal clipboard still works without system clipboard access.
  }
}

export function copyNodes(nodes) {
  const targets = getTopLevelNodes(nodes);
  if (!targets.length) return;
  const text = clipboardText(targets);
  state.clipboard = { mode: "copy", snapshots: targets.map(snapshot), text };
  writeSystemClipboard(text);
  refreshCutStyles();
  showToast(`Copied ${describe(targets)}.`);
}

export function cutNodes(nodes) {
  const targets = modifiable(nodes);
  if (!targets.length) return;
  const text = clipboardText(targets);
  state.clipboard = { mode: "cut", ids: targets.map(node => node.id), text };
  writeSystemClipboard(text);
  refreshCutStyles();
  showToast(`Cut ${describe(targets)}. Paste to move ${targets.length === 1 ? "it" : "them"}.`);
}

function refreshCutStyles() {
  renderContent();
}

export function canPasteInto(folder) {
  if (!canAddInto(folder) || !state.clipboard) return false;
  if (state.clipboard.mode === "copy") return state.clipboard.snapshots.length > 0;
  return state.clipboard.ids.some(id => {
    const node = getNode(id);
    return canModifyNode(node) && !(isFolder(node) && (node.id === folder.id || isDescendant(folder.id, node.id)));
  });
}

// Paste target: a single selected folder, otherwise the current folder.
export function getPasteTarget() {
  const selected = getSelectedNodes();
  if (selected.length === 1 && isFolder(selected[0]) && canAddInto(selected[0])) return selected[0];
  return currentFolder();
}

function insertionPoint(folder) {
  // Paste after the last selected item when pasting into the current folder.
  if (folder.id !== state.currentFolderId || state.searchText) return null;
  const selected = getSelectedNodes().filter(node => node.parentId === folder.id);
  if (!selected.length) return null;
  const last = selected[selected.length - 1];
  return (folder.children || [])[last.index + 1]?.id ?? null;
}

export async function pasteInto(folder = getPasteTarget(), systemText = null) {
  if (!canAddInto(folder)) return;
  const clip = state.clipboard;
  // Text copied from elsewhere (a URL from the address bar, say) becomes a new bookmark.
  if (systemText && (!clip || systemText.trim() !== clip.text.trim())) {
    const urls = extractUrls(systemText);
    if (urls.length) {
      await createBookmarks(folder, urls.map(url => ({ url })));
      return;
    }
  }
  if (!clip || !canPasteInto(folder)) return;
  const beforeId = insertionPoint(folder);

  if (clip.mode === "cut") {
    const nodes = modifiable(clip.ids.map(getNode).filter(Boolean)).filter(node => !(isFolder(node) && (node.id === folder.id || isDescendant(folder.id, node.id))));
    if (!nodes.length) return;
    const records = positions(nodes);
    try {
      await batch(() => moveIdsTo(nodes.map(node => node.id), folder.id, beforeId));
    } catch {
      showErrorToast("Paste failed. Nothing was moved.");
      return;
    }
    state.clipboard = null;
    renderContent();
    selectResult(nodes.map(node => node.id));
    pushUndo(`Moved ${describe(nodes)}`, () => restorePositions(records));
    return;
  }

  const created = [];
  try {
    await batch(async () => {
      const names = new Set((folder.children || []).map(getDisplayTitle));
      let index = beforeId ? (folder.children || []).findIndex(child => child.id === beforeId) : undefined;
      for (const snap of clip.snapshots) {
        const title = uniqueTitle(names, snap.title || (snap.url ? "" : "New folder"));
        names.add(title);
        const node = await createCopy(snap, folder.id, index, title);
        created.push(node.id);
        if (typeof index === "number") index += 1;
      }
    });
  } catch {
    await batch(() => removeIds(created));
    showErrorToast("Paste failed. Nothing was added.");
    return;
  }
  selectResult(created);
  pushUndo(`Pasted ${plural(created.length, "item")}`, () => removeIds(created));
}

async function createCopy(snap, parentId, index, title) {
  const data = { parentId, title };
  if (typeof index === "number") data.index = index;
  if (snap.url) data.url = snap.url;
  const node = await bookmarks.create(data);
  if (!snap.url) {
    for (const child of snap.children || []) await createCopy(child, node.id, undefined, child.title);
  }
  return node;
}

function uniqueTitle(existing, title) {
  if (!existing.has(title) || !title) return title;
  let counter = 1;
  while (existing.has(`(${counter}) ${title}`)) counter += 1;
  return `(${counter}) ${title}`;
}

export function extractUrls(text) {
  return String(text || "")
    .split(/\s+/)
    .map(part => part.trim())
    .filter(part => /^(https?|ftp|file):\/\/\S+$/i.test(part) || /^www\.[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(part))
    .map(normalizeUrl)
    .filter(url => parseUrl(url));
}

// ---------- Create ----------

export async function createBookmarks(folder, entries, beforeId = null) {
  if (!canAddInto(folder) || !entries.length) return [];
  const created = [];
  let index = beforeId ? (folder.children || []).findIndex(child => child.id === beforeId) : -1;
  try {
    await batch(async () => {
      for (const entry of entries) {
        const data = { parentId: folder.id, title: entry.title || titleFromUrl(entry.url), url: entry.url };
        if (index >= 0) data.index = index++;
        created.push((await bookmarks.create(data)).id);
      }
    });
  } catch {
    showErrorToast("Couldn't add that bookmark.");
    return created;
  }
  if (folder.id !== state.currentFolderId || state.searchText) navigateTo(folder.id);
  selectResult(created);
  pushUndo(created.length === 1 ? `Added “${getDisplayTitle(getNode(created[0]))}”` : `Added ${created.length} bookmarks`, () => removeIds(created));
  return created;
}

function titleFromUrl(url) {
  const parsed = parseUrl(url);
  if (!parsed) return url;
  const path = parsed.pathname.replace(/\/$/, "");
  return getDomain(url) + (path && path.length < 40 ? path : "");
}

export async function addBookmarkViaDialog(folder = currentFolder()) {
  if (!canAddInto(folder)) return;
  const result = await promptAddBookmark();
  if (!result) return;
  await createBookmarks(folder, [{ title: result.title, url: result.url }]);
}

// New folder appears at the top (or after the selection) and opens straight into rename.
export async function createFolderIn(folder = currentFolder(), { beforeId = null, atTop = true } = {}) {
  if (!canAddInto(folder)) return;
  const names = new Set((folder.children || []).filter(isFolder).map(getDisplayTitle));
  let title = "New folder";
  for (let counter = 2; names.has(title); counter += 1) title = `New folder ${counter}`;
  let created;
  try {
    await batch(async () => {
      const data = { parentId: folder.id, title };
      if (beforeId) data.index = Math.max(0, (folder.children || []).findIndex(child => child.id === beforeId));
      else if (atTop) data.index = 0;
      created = await bookmarks.create(data);
    });
  } catch {
    showErrorToast("Couldn't create a folder here.");
    return;
  }
  if (folder.id !== state.currentFolderId || state.searchText) navigateTo(folder.id);
  pushUndo(`Created “${title}”`, () => removeIds([created.id]), { toast: false });
  setSelection([created.id], { preview: false });
  scrollRowIntoView(created.id);
  startInlineEdit(created.id, "title", "content");
  markInlineEditAsNew();
}

export async function addFolderViaDialog(folder = currentFolder()) {
  if (!canAddInto(folder)) return;
  const result = await promptAddFolder();
  if (!result) return;
  let created;
  try {
    await batch(async () => {
      created = await bookmarks.create({ parentId: folder.id, title: result.title || "New folder" });
    });
  } catch {
    showErrorToast("Couldn't create that folder.");
    return;
  }
  if (folder.id === state.currentFolderId) selectResult([created.id]);
  pushUndo(`Created “${getDisplayTitle(created)}”`, () => removeIds([created.id]));
}

export async function createFolderWithSelection(nodes) {
  const items = modifiable(nodes);
  if (!items.length) return;
  const parent = getNode(items[0].parentId);
  if (!canAddInto(parent)) return;
  const records = positions(items);
  const names = new Set((parent.children || []).filter(isFolder).map(getDisplayTitle));
  let title = "New folder";
  for (let counter = 2; names.has(title); counter += 1) title = `New folder ${counter}`;
  let folder;
  try {
    await batch(async () => {
      const firstIndex = Math.min(...items.filter(node => node.parentId === parent.id).map(node => node.index));
      folder = await bookmarks.create({ parentId: parent.id, title, index: Number.isFinite(firstIndex) ? firstIndex : undefined });
      for (const node of items) await bookmarks.move(node.id, { parentId: folder.id });
    });
  } catch {
    showErrorToast("Couldn't create a folder with the selection.");
    return;
  }
  pushUndo(`Grouped ${plural(items.length, "item")} into a folder`, async () => {
    await restorePositions(records, [folder.id]);
    await removeIds([folder.id]);
  });
  if (parent.id !== state.currentFolderId) navigateTo(parent.id);
  setSelection([folder.id], { preview: false });
  startInlineEdit(folder.id, "title", "content");
  markInlineEditAsNew();
}

// ---------- Edit / move ----------

export async function editBookmarkViaDialog(node) {
  if (!canModifyNode(node) || isFolder(node)) return;
  const result = await promptEditBookmark(node);
  if (!result) return;
  const previous = { title: node.title, url: node.url };
  const changes = { title: result.title, url: result.url };
  if (changes.title === previous.title && changes.url === previous.url) return;
  try {
    await batch(() => bookmarks.update(node.id, changes));
  } catch {
    showErrorToast("Couldn't save that bookmark.");
    return;
  }
  pushUndo(`Edited “${getDisplayTitle(node)}”`, () => bookmarks.update(resolveId(node.id), previous));
}

export async function moveViaDialog(nodes) {
  const items = modifiable(nodes);
  if (!items.length) return;
  const result = await promptMove(items);
  if (!result) return;
  await moveNodes(items, result.folderId, null);
}

export async function moveNodes(nodes, parentId, beforeId) {
  const target = getNode(parentId);
  const items = modifiable(nodes).filter(node => !(isFolder(node) && (node.id === parentId || isDescendant(parentId, node.id))));
  if (!items.length || !canAddInto(target)) return false;

  const ids = items.map(node => node.id);
  const before = (target.children || []).map(child => child.id);
  const records = positions(items);
  try {
    await batch(() => moveIdsTo(ids, parentId, beforeId));
  } catch {
    showErrorToast("Move failed. Nothing was changed.");
    return false;
  }
  const after = (getNode(parentId)?.children || []).map(child => child.id);
  if (before.join() === after.join()) return false;
  const sameParent = items.every(node => node.parentId === parentId);
  const verb = sameParent ? "Reordered" : `Moved ${describe(items)} to “${getDisplayTitle(target)}”`;
  pushUndo(sameParent ? `${verb} ${describe(items)}` : verb, () => restorePositions(records));
  if (parentId === state.currentFolderId && !state.searchText) selectResult(ids);
  return true;
}

// ---------- Duplicate ----------

export async function duplicateNodes(nodes) {
  const items = modifiable(nodes);
  if (!items.length) return;
  const created = [];
  try {
    await batch(async () => {
      // Work from the end so earlier indexes stay valid.
      for (const node of [...items].sort((a, b) => b.index - a.index)) {
        const parent = getNode(node.parentId);
        const names = new Set((parent?.children || []).map(getDisplayTitle));
        const copy = await createCopy(snapshot(node), node.parentId, node.index + 1, uniqueTitle(names, getDisplayTitle(node)));
        created.unshift(copy.id);
      }
    });
  } catch {
    await batch(() => removeIds(created));
    showErrorToast("Duplicate failed.");
    return;
  }
  selectResult(created);
  pushUndo(`Duplicated ${describe(items)}`, () => removeIds(created));
}

// ---------- Delete ----------

export async function deleteNodes(nodes) {
  const items = modifiable(nodes);
  if (!items.length) return;
  const nested = items.filter(isFolder).reduce((sum, folder) => sum + countDescendants(folder), 0);
  if (nested > 0) {
    const ok = await confirmDialog({
      title: items.length === 1 ? `Delete “${getDisplayTitle(items[0])}”?` : `Delete ${items.length} items?`,
      message: `This also deletes ${plural(nested, "item")} inside ${items.filter(isFolder).length === 1 ? "the folder" : "these folders"}. You can undo this right after.`,
      confirmLabel: "Delete"
    });
    if (!ok) return;
  }

  // Keep focus sensible: select the item that slides into the deleted position.
  const order = state.visibleItems.map(node => node.id);
  const deletedIds = new Set(items.map(node => node.id));
  const lastIndex = Math.max(...items.map(node => order.indexOf(node.id)));
  const nextFocus = order.slice(lastIndex + 1).find(id => !deletedIds.has(id)) || [...order.slice(0, lastIndex)].reverse().find(id => !deletedIds.has(id));

  const snapshots = items.map(snapshot);
  const fallback = items[0].parentId;
  const currentWasDeleted = items.some(node => node.id === state.currentFolderId || isDescendant(state.currentFolderId, node.id));
  try {
    await batch(async () => {
      for (const node of items) {
        if (isFolder(node)) await bookmarks.removeTree(node.id);
        else await bookmarks.remove(node.id);
      }
    });
  } catch {
    showErrorToast("Delete failed. Please try again.");
    return;
  }
  if (currentWasDeleted) navigateTo(fallback, { push: false });
  else if (nextFocus && getNode(nextFocus)) setSelection([nextFocus]);
  pushUndo(`Deleted ${describe(items)}`, async () => {
    const restored = await restoreSnapshots(snapshots, fallback);
    return () => selectResult(restored);
  });
}

// ---------- Sort ----------

export const SORT_OPTIONS = [
  { id: "name-asc", label: "Name (A to Z)" },
  { id: "name-desc", label: "Name (Z to A)" },
  "-",
  { id: "url-asc", label: "URL (A to Z)" },
  { id: "domain-asc", label: "Domain (A to Z)" },
  "-",
  { id: "date-newest", label: "Newest first" },
  { id: "date-oldest", label: "Oldest first" },
  "-",
  { id: "folders-first", label: "Folders first" },
  { id: "bookmarks-first", label: "Bookmarks first" }
];

const collator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });
const byTitle = (a, b) => collator.compare(getDisplayTitle(a).trim(), getDisplayTitle(b).trim());
const foldersFirst = (a, b) => (isFolder(a) === isFolder(b) ? 0 : isFolder(a) ? -1 : 1);

function comparator(type) {
  switch (type) {
    case "name-asc":
      return byTitle;
    case "name-desc":
      return (a, b) => -byTitle(a, b);
    case "url-asc":
      return (a, b) => foldersFirst(a, b) || (isFolder(a) ? byTitle(a, b) : collator.compare(a.url, b.url));
    case "domain-asc":
      return (a, b) => foldersFirst(a, b) || (isFolder(a) ? byTitle(a, b) : collator.compare(getDomain(a.url), getDomain(b.url)) || byTitle(a, b));
    case "date-newest":
      return (a, b) => (b.dateAdded || 0) - (a.dateAdded || 0);
    case "date-oldest":
      return (a, b) => (a.dateAdded || 0) - (b.dateAdded || 0);
    case "folders-first":
      return (a, b) => foldersFirst(a, b) || byTitle(a, b);
    case "bookmarks-first":
      return (a, b) => -foldersFirst(a, b) || byTitle(a, b);
    default:
      return () => 0;
  }
}

export function canSort() {
  const folder = currentFolder();
  return !state.searchText && canAddInto(folder) && (folder.children || []).length > 1;
}

export async function sortCurrentFolder(type) {
  const folder = currentFolder();
  if (!canSort()) return;
  const items = folder.children || [];
  const previous = items.map(node => node.id);
  const compare = comparator(type);
  const sorted = items.map((node, index) => ({ node, index })).sort((a, b) => compare(a.node, b.node) || a.index - b.index).map(entry => entry.node.id);
  if (sorted.join() === previous.join()) {
    showToast("Already in that order.");
    return;
  }
  try {
    await batch(() => applyOrder(folder.id, sorted));
  } catch {
    showErrorToast("Sort failed. The folder was refreshed.");
    return;
  }
  const label = SORT_OPTIONS.find(option => option.id === type)?.label || "Sorted";
  pushUndo(`Sorted: ${label}`, async () => {
    const folderId = resolveId(folder.id);
    const live = (await bookmarks.getChildren(folderId)).map(child => child.id);
    const restored = previous.map(resolveId).filter(id => live.includes(id));
    await applyOrder(folderId, [...restored, ...live.filter(id => !restored.includes(id))]);
  });
}
