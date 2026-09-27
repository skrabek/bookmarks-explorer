import { $, h } from "./dom.js";
import { icon } from "./icons.js";
import { getDisplayTitle, getNode, isFolder, persist, ROOT_ID, state } from "./state.js";
import { renderInlineInput } from "./inline-edit.js";

const rowCache = new Map();
let treeEl;

export function initTree() {
  treeEl = $("#folderTree");
}

export function getTreeElement() {
  return treeEl;
}

export function hasSubfolders(folder) {
  return (folder?.children || []).some(isFolder);
}

// Folders currently visible in the tree, in display order.
export function getVisibleFolders() {
  const out = [];
  const walk = (folder, depth) => {
    out.push({ folder, depth });
    if (!state.collapsed.has(folder.id)) {
      for (const child of folder.children || []) {
        if (isFolder(child)) walk(child, depth + 1);
      }
    }
  };
  const root = getNode(ROOT_ID);
  for (const child of root?.children || []) {
    if (isFolder(child)) walk(child, 0);
  }
  return out;
}

export function revealFolder(folderId) {
  let changed = false;
  let node = getNode(getNode(folderId)?.parentId);
  while (node && node.id !== ROOT_ID) {
    if (state.collapsed.delete(node.id)) changed = true;
    node = getNode(node.parentId);
  }
  if (changed) persistCollapsed();
  return changed;
}

export function persistCollapsed() {
  persist({ collapsedFolderIds: [...state.collapsed] });
}

export function setCollapsed(folderId, collapsed) {
  const was = state.collapsed.has(folderId);
  if (was === collapsed) return;
  if (collapsed) state.collapsed.add(folderId);
  else state.collapsed.delete(folderId);
  persistCollapsed();
  renderTree();
}

export function renderTree() {
  const visible = getVisibleFolders();
  const liveIds = new Set();
  const wanted = visible.map(({ folder, depth }) => {
    liveIds.add(folder.id);
    return getRow(folder, depth);
  });
  for (const id of rowCache.keys()) {
    if (!liveIds.has(id)) rowCache.delete(id);
  }
  let cursor = treeEl.firstElementChild;
  for (const row of wanted) {
    if (cursor === row) cursor = cursor.nextElementSibling;
    else treeEl.insertBefore(row, cursor);
  }
  while (cursor) {
    const next = cursor.nextElementSibling;
    cursor.remove();
    cursor = next;
  }
  updateTreeClasses();
}

function getRow(folder, depth) {
  const expandable = hasSubfolders(folder);
  const open = expandable && !state.collapsed.has(folder.id);
  const editing = state.inlineEdit?.pane === "folders" && state.inlineEdit.id === folder.id;
  const signature = [folder.title, depth, expandable, open, editing].join("\u0001");
  const cached = rowCache.get(folder.id);
  if (cached && cached.signature === signature) return cached.row;

  const row = cached?.row || h("div.folder-row", { role: "treeitem" });
  row.dataset.id = folder.id;
  row.style.setProperty("--depth", depth);
  row.setAttribute("aria-level", String(depth + 1));
  if (expandable) row.setAttribute("aria-expanded", String(open));
  else row.removeAttribute("aria-expanded");

  const twisty = h("span.twisty", { className: [expandable && "expandable", open && "open"].filter(Boolean).join(" ") });
  if (expandable) twisty.append(icon("chevron-right"));
  const folderIconEl = h("span.item-icon.folder-icon", {}, icon(open ? "folder-open" : "folder"));
  const title = editing ? renderInlineInput(state.inlineEdit) : h("span.item-title", { dataset: { field: "title" } }, getDisplayTitle(folder));
  row.title = getDisplayTitle(folder);
  row.replaceChildren(twisty, folderIconEl, title);
  rowCache.set(folder.id, { row, signature });
  return row;
}

export function updateTreeClasses() {
  for (const { row } of rowCache.values()) {
    const id = row.dataset.id;
    const active = id === state.currentFolderId && !state.searchText;
    row.classList.toggle("active-folder", active);
    row.classList.toggle("focused", id === state.treeFocusId);
    row.setAttribute("aria-selected", String(active));
  }
}

export function getTreeRow(id) {
  return rowCache.get(id)?.row || null;
}

export function scrollTreeRowIntoView(id) {
  getTreeRow(id)?.scrollIntoView({ block: "nearest" });
}
