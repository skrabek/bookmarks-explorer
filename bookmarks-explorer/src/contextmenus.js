import { canAddInto, canModifyNode, isFolder, ROOT_ID, state } from "./state.js";
import { hasSubfolders, persistCollapsed, renderTree } from "./tree.js";
import { getSelectedNodes, isSearchMode, selectAll } from "./list.js";
import { startInlineEdit } from "./inline-edit.js";
import { openAiOrganize } from "./ai.js";
import { navigateTo } from "./nav.js";
import {
  SORT_OPTIONS,
  addBookmarkViaDialog,
  addFolderViaDialog,
  canPasteInto,
  canSort,
  collectUrls,
  copyLinkAddresses,
  copyNodes,
  createFolderIn,
  createFolderWithSelection,
  currentFolder,
  cutNodes,
  deleteNodes,
  duplicateNodes,
  editBookmarkViaDialog,
  getPasteTarget,
  moveViaDialog,
  openNode,
  openUrls,
  pasteInto,
  showInFolder,
  sortCurrentFolder
} from "./actions.js";

function openItems(urls, { single = null } = {}) {
  const count = urls.length;
  const many = count > 1;
  return [
    single
      ? { label: "Open in new tab", icon: "external-link", shortcut: "open", action: () => openNode(single) }
      : { label: many ? `Open all (${count}) in new tabs` : "Open in new tab", icon: "external-link", disabled: !count, action: () => openUrls(urls, "tab") },
    { label: many ? "Open all in new window" : "Open in new window", icon: "app-window", disabled: !count, action: () => openUrls(urls, "window") },
    { label: many ? "Open all in incognito window" : "Open in incognito window", disabled: !count, action: () => openUrls(urls, "incognito") }
  ];
}

function editItems(nodes) {
  const pasteTarget = getPasteTarget();
  const modifiable = nodes.some(canModifyNode);
  return [
    { label: "Cut", icon: "scissors", shortcut: "cut", disabled: !modifiable, action: () => cutNodes(nodes) },
    { label: "Copy", icon: "copy", shortcut: "copy", disabled: !nodes.length, action: () => copyNodes(nodes) },
    { label: "Paste", icon: "clipboard-paste", shortcut: "paste", disabled: !canPasteInto(pasteTarget), action: () => pasteInto(pasteTarget) },
    { label: "Duplicate", icon: "copy-plus", shortcut: "duplicate", disabled: !modifiable, action: () => duplicateNodes(nodes) }
  ];
}

// Right-click on a bookmark or folder in the list (acts on the whole selection).
export function getItemMenu(node) {
  const nodes = state.selection.has(node.id) ? getSelectedNodes() : [node];
  const single = nodes.length === 1 ? nodes[0] : null;
  const urls = collectUrls(nodes);
  const bookmarksOnly = nodes.filter(item => !isFolder(item));
  const items = [];

  if (single && isFolder(single)) {
    items.push({ label: "Open folder", icon: "folder-open", action: () => navigateTo(single.id, { focusList: true }) });
    items.push(...openItems(urls).map(item => ({ ...item, label: item.label.replace("Open in new tab", "Open all in new tabs") })));
  } else {
    items.push(...openItems(urls, { single: single && !isFolder(single) ? single : null }));
  }
  if (isSearchMode() && single) {
    items.push({ label: "Show in folder", icon: "folder-input", action: () => showInFolder(single) });
  }
  items.push("-", ...editItems(nodes), "-");

  if (single) {
    items.push({ label: "Rename", icon: "pencil", shortcut: "rename", disabled: !canModifyNode(single), action: () => startInlineEdit(single.id, "title", "content") });
    if (!isFolder(single)) {
      items.push({ label: "Edit URL", disabled: !canModifyNode(single), action: () => startInlineEdit(single.id, "url", "content") });
      items.push({ label: "Edit…", disabled: !canModifyNode(single), action: () => editBookmarkViaDialog(single) });
    }
  }
  if (urls.length) items.push({ label: urls.length > 1 ? "Copy link addresses" : "Copy link address", icon: "link", action: () => copyLinkAddresses(nodes) });
  items.push({ label: "Move to…", icon: "folder-input", disabled: !nodes.some(canModifyNode), action: () => moveViaDialog(nodes) });

  items.push("-");
  if (single && isFolder(single)) {
    items.push({ label: "New folder inside", icon: "folder-plus", disabled: !canAddInto(single), action: () => createFolderIn(single) });
  }
  if (bookmarksOnly.length && !isSearchMode()) {
    items.push({ label: "Create folder with selection", icon: "folder-plus", action: () => createFolderWithSelection(nodes) });
  }
  items.push({ label: single && isFolder(single) ? "AI organize folder" : "AI organize selection", icon: "sparkles", disabled: !nodes.some(canModifyNode), action: () => openAiOrganize(single && isFolder(single) ? single.children || [] : nodes, single && isFolder(single) ? single.id : null) });

  items.push("-", { label: "Delete", icon: "trash-2", shortcut: "delete", danger: true, disabled: !nodes.some(canModifyNode), action: () => deleteNodes(nodes) });
  return items;
}

// Right-click on a folder in the tree.
export function getTreeMenu(folder) {
  const urls = collectUrls([folder]);
  const modifiable = canModifyNode(folder);
  return [
    { label: "Open folder", icon: "folder-open", action: () => navigateTo(folder.id, { focusList: true }) },
    ...openItems(urls).map(item => ({ ...item, label: item.label.replace("Open in new tab", "Open all in new tabs") })),
    "-",
    { label: "New folder inside", icon: "folder-plus", disabled: !canAddInto(folder), action: () => createFolderIn(folder) },
    { label: "Add bookmark here…", icon: "bookmark-plus", disabled: !canAddInto(folder), action: () => addBookmarkViaDialog(folder) },
    "-",
    { label: "Cut", icon: "scissors", shortcut: "cut", disabled: !modifiable, action: () => cutNodes([folder]) },
    { label: "Copy", icon: "copy", shortcut: "copy", disabled: !modifiable, action: () => copyNodes([folder]) },
    { label: "Paste", icon: "clipboard-paste", shortcut: "paste", disabled: !canPasteInto(folder), action: () => pasteInto(folder) },
    { label: "Duplicate", icon: "copy-plus", disabled: !modifiable, action: () => duplicateNodes([folder]) },
    "-",
    { label: "Rename", icon: "pencil", shortcut: "rename", disabled: !modifiable, action: () => startInlineEdit(folder.id, "title", "folders") },
    { label: "Move to…", icon: "folder-input", disabled: !modifiable, action: () => moveViaDialog([folder]) },
    { label: "AI organize folder", icon: "sparkles", disabled: !(folder.children || []).length, action: () => openAiOrganize(folder.children || [], folder.id) },
    "-",
    { label: "Delete", icon: "trash-2", shortcut: "delete", danger: true, disabled: !modifiable, action: () => deleteNodes([folder]) }
  ];
}

// Right-click on empty space in the list.
export function getBlankMenu() {
  const folder = currentFolder();
  const search = isSearchMode();
  return [
    { label: "New folder", icon: "folder-plus", disabled: search || !canAddInto(folder), action: () => createFolderIn(folder) },
    { label: "Add bookmark…", icon: "bookmark-plus", disabled: search || !canAddInto(folder), action: () => addBookmarkViaDialog(folder) },
    "-",
    { label: "Paste", icon: "clipboard-paste", shortcut: "paste", disabled: search || !canPasteInto(folder), action: () => pasteInto(folder) },
    { label: "Select all", icon: "square-mouse-pointer", shortcut: "selectAll", disabled: !state.visibleItems.length, action: () => selectAll() },
    "-",
    { label: "Open all in new tabs", icon: "external-link", disabled: !collectUrls(state.visibleItems).length, action: () => openUrls(collectUrls(state.visibleItems.filter(node => !isFolder(node))), "tab") },
    "-",
    { heading: "Sort this folder" },
    ...getSortItems(),
    "-",
    { label: "AI organize this folder", icon: "sparkles", disabled: search || !(folder?.children || []).length, action: () => openAiOrganize(folder.children || [], folder.id) }
  ];
}

export function getSortItems() {
  const disabled = !canSort();
  return SORT_OPTIONS.map(option => option === "-" ? "-" : { label: option.label, disabled, action: () => sortCurrentFolder(option.id) });
}

// Toolbar "Organize" dropdown.
export function getOrganizeMenu() {
  const nodes = getSelectedNodes();
  const single = nodes.length === 1 ? nodes[0] : null;
  const folder = currentFolder();
  const search = isSearchMode();
  const pasteTarget = getPasteTarget();
  return [
    { label: "Add bookmark…", icon: "bookmark-plus", disabled: search || !canAddInto(folder), action: () => addBookmarkViaDialog(folder) },
    { label: "Add folder…", icon: "folder-plus", disabled: search || !canAddInto(folder), action: () => addFolderViaDialog(folder) },
    "-",
    { label: "Rename", icon: "pencil", shortcut: "rename", disabled: !single || !canModifyNode(single), action: () => startInlineEdit(single.id, "title", "content") },
    { label: "Edit bookmark…", disabled: !single || isFolder(single) || !canModifyNode(single), action: () => editBookmarkViaDialog(single) },
    { label: "Cut", icon: "scissors", shortcut: "cut", disabled: !nodes.some(canModifyNode), action: () => cutNodes(nodes) },
    { label: "Copy", icon: "copy", shortcut: "copy", disabled: !nodes.length, action: () => copyNodes(nodes) },
    { label: "Paste", icon: "clipboard-paste", shortcut: "paste", disabled: !canPasteInto(pasteTarget), action: () => pasteInto(pasteTarget) },
    { label: "Duplicate", icon: "copy-plus", shortcut: "duplicate", disabled: !nodes.some(canModifyNode), action: () => duplicateNodes(nodes) },
    { label: "Move selected to…", icon: "folder-input", disabled: !nodes.some(canModifyNode), action: () => moveViaDialog(nodes) },
    { label: "Create folder with selection", disabled: search || !nodes.some(canModifyNode), action: () => createFolderWithSelection(nodes) },
    "-",
    { label: "Select all", icon: "square-mouse-pointer", shortcut: "selectAll", disabled: !state.visibleItems.length, action: () => selectAll() },
    "-",
    { label: nodes.length > 1 ? `Delete ${nodes.length} items` : "Delete", icon: "trash-2", shortcut: "delete", danger: true, disabled: !nodes.some(canModifyNode), action: () => deleteNodes(nodes) }
  ];
}

// Folder panel "Folders" dropdown (acts on the current folder).
export function getFoldersMenu() {
  const folder = currentFolder();
  const modifiable = canModifyNode(folder);
  return [
    { label: "New folder", icon: "folder-plus", disabled: !canAddInto(folder), action: () => createFolderIn(folder) },
    { label: "Add bookmark…", icon: "bookmark-plus", disabled: !canAddInto(folder), action: () => addBookmarkViaDialog(folder) },
    "-",
    { label: "Rename current folder", icon: "pencil", disabled: !modifiable, action: () => startInlineEdit(folder.id, "title", "folders") },
    { label: "Move current folder to…", icon: "folder-input", disabled: !modifiable, action: () => moveViaDialog([folder]) },
    { label: "Delete current folder", icon: "trash-2", danger: true, disabled: !modifiable, action: () => deleteNodes([folder]) },
    "-",
    { label: "Expand all", action: () => expandAll(true) },
    { label: "Collapse all", action: () => expandAll(false) }
  ];
}

function expandAll(expand) {
  state.collapsed = expand ? new Set() : new Set(state.folders.filter(folder => hasSubfolders(folder) && folder.id !== ROOT_ID).map(folder => folder.id));
  persistCollapsed();
  renderTree();
}

