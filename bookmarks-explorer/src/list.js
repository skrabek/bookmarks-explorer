import { $, h, isPrimaryModifier } from "./dom.js";
import { icon } from "./icons.js";
import {
  canModifyNode,
  getDisplayTitle,
  getNode,
  getNodePath,
  isFolder,
  isWebUrl,
  plural,
  state
} from "./state.js";
import { renderInlineInput } from "./inline-edit.js";
import { renderBreadcrumbs } from "./nav.js";
import { schedulePreviewForSelection } from "./preview.js";

const rowCache = new Map();
let listEl;
let emptyEl;

export function initList() {
  listEl = $("#contentList");
  emptyEl = h("div.empty-state");
}

export function getListElement() {
  return listEl;
}

export function isSearchMode() {
  return !!state.searchText;
}

// ---------- Visible items ----------

function computeVisibleItems() {
  if (state.searchText) return searchBookmarks(state.searchText);
  return getNode(state.currentFolderId)?.children || [];
}

function searchBookmarks(query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const results = [];
  for (const node of state.nodesById.values()) {
    if (node.id === "0" || node.parentId === "0") continue;
    const haystack = `${node.title || ""} ${node.url || ""}`.toLowerCase();
    if (terms.every(term => haystack.includes(term))) results.push(node);
  }
  // Folders first, then by title, so results are easy to scan.
  return results.sort((a, b) => {
    if (isFolder(a) !== isFolder(b)) return isFolder(a) ? -1 : 1;
    return getDisplayTitle(a).localeCompare(getDisplayTitle(b), undefined, { sensitivity: "base", numeric: true });
  });
}

// ---------- Rendering ----------

export function renderContent() {
  const items = computeVisibleItems();
  state.visibleItems = items;
  const search = isSearchMode();
  listEl.classList.toggle("is-search", search);

  const wanted = [];
  const liveIds = new Set();
  for (const node of items) {
    liveIds.add(node.id);
    wanted.push(getRow(node, search));
  }
  for (const id of rowCache.keys()) {
    if (!liveIds.has(id)) rowCache.delete(id);
  }

  // Reorder/insert only what changed so the list never flashes.
  let cursor = listEl.firstElementChild;
  for (const row of wanted) {
    if (cursor === row) {
      cursor = cursor.nextElementSibling;
    } else {
      listEl.insertBefore(row, cursor);
    }
  }
  while (cursor) {
    const next = cursor.nextElementSibling;
    cursor.remove();
    cursor = next;
  }

  if (items.length === 0) {
    renderEmptyState(search);
    listEl.append(emptyEl);
  }

  pruneSelection();
  updateSelectionClasses();
  renderBreadcrumbs();
  renderStatus();
}

function renderEmptyState(search) {
  emptyEl.replaceChildren();
  if (search) {
    emptyEl.append(icon("search"), h("div", {}, `No bookmarks match “${state.searchText}”.`), h("small", {}, "Search looks at titles and URLs in every folder."));
  } else {
    emptyEl.append(icon("folder-open"), h("div", {}, "This folder is empty."), h("small", {}, "Drag bookmarks here, paste a link, or right-click to add a folder."));
  }
}

function rowSignature(node, search) {
  const editing = state.inlineEdit?.pane === "content" && state.inlineEdit.id === node.id ? state.inlineEdit.field : "";
  const cut = state.clipboard?.mode === "cut" && state.clipboard.ids.includes(node.id);
  return [
    node.title,
    node.url || "",
    search ? state.searchText : "",
    search ? node.parentId : "",
    editing,
    cut ? "cut" : "",
    canModifyNode(node) ? "" : "locked"
  ].join("\u0001");
}

function getRow(node, search) {
  const signature = rowSignature(node, search);
  const cached = rowCache.get(node.id);
  if (cached && cached.signature === signature) return cached.row;

  const row = cached?.row || h("div.content-row", { role: "option" });
  row.dataset.id = node.id;
  row.className = "content-row";
  row.classList.toggle("folder-item", isFolder(node));
  row.classList.toggle("cut", signature.includes("\u0001cut\u0001"));
  row.title = isFolder(node) ? getDisplayTitle(node) : `${getDisplayTitle(node)}\n${node.url}`;

  const children = [isFolder(node) ? folderIcon() : bookmarkIcon(node, cached?.row)];
  children.push(fieldCell(node, "title", search));
  if (!isFolder(node)) children.push(fieldCell(node, "url", search));
  if (search) {
    const parent = getNode(node.parentId);
    children.push(h("span.item-path", { title: parent ? getNodePath(parent) : "" }, parent ? getDisplayTitle(parent) : ""));
  }
  row.replaceChildren(...children);
  rowCache.set(node.id, { row, signature });
  return row;
}

function fieldCell(node, field, search) {
  const edit = state.inlineEdit;
  if (edit?.pane === "content" && edit.id === node.id && edit.field === field) {
    return renderInlineInput(edit);
  }
  const text = field === "url" ? node.url || "" : getDisplayTitle(node);
  const cell = h(`span.item-${field}`, { dataset: { field } });
  appendHighlighted(cell, text, search ? state.searchText : "");
  return cell;
}

function appendHighlighted(parent, text, query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) {
    parent.textContent = text;
    return;
  }
  const lower = text.toLowerCase();
  const ranges = [];
  for (const term of terms) {
    let index = lower.indexOf(term);
    while (index !== -1) {
      ranges.push([index, index + term.length]);
      index = lower.indexOf(term, index + term.length);
    }
  }
  ranges.sort((a, b) => a[0] - b[0]);
  let position = 0;
  for (const [start, end] of ranges) {
    if (start < position) continue;
    if (start > position) parent.append(text.slice(position, start));
    parent.append(h("mark", {}, text.slice(start, end)));
    position = end;
  }
  if (position < text.length) parent.append(text.slice(position));
}

export function folderIcon() {
  return h("span.item-icon.folder-icon", {}, icon("folder"));
}

export function faviconUrl(url, size = 32) {
  if (!isWebUrl(url)) return "";
  return `${chrome.runtime.getURL("/_favicon/")}?pageUrl=${encodeURIComponent(url)}&size=${size}`;
}

export function bookmarkIcon(node, previousRow = null) {
  const wrapper = h("span.item-icon.bookmark-icon");
  const src = faviconUrl(node.url);
  // Reuse the already-decoded favicon when a row is rebuilt so it doesn't flicker.
  const previousImg = previousRow?.querySelector(".bookmark-icon img");
  if (previousImg && previousImg.getAttribute("src") === src) {
    wrapper.append(previousImg);
  } else if (src && !state.failedFavicons.has(src)) {
    const img = h("img", { alt: "", decoding: "async", draggable: false });
    img.addEventListener("error", () => {
      state.failedFavicons.add(src);
      img.remove();
    }, { once: true });
    img.src = src;
    wrapper.append(img);
  }
  wrapper.append(icon(isWebUrl(node.url) ? "globe" : "bookmark"));
  return wrapper;
}

export function getRowElement(id) {
  return rowCache.get(id)?.row || null;
}

export function flashRows(ids) {
  for (const id of ids) {
    const row = getRowElement(id);
    if (!row) continue;
    row.classList.remove("is-new");
    void row.offsetWidth;
    row.classList.add("is-new");
    row.addEventListener("animationend", () => row.classList.remove("is-new"), { once: true });
  }
}

function renderStatus() {
  const status = $("#statusText");
  if (isSearchMode()) {
    status.textContent = plural(state.visibleItems.length, "result");
    return;
  }
  const folders = state.visibleItems.filter(isFolder).length;
  const links = state.visibleItems.length - folders;
  const parts = [];
  if (folders) parts.push(plural(folders, "folder"));
  parts.push(plural(links, "bookmark"));
  status.textContent = parts.join(" · ");
}

// ---------- Selection ----------

export function selectedIdsInOrder() {
  return state.visibleItems.map(node => node.id).filter(id => state.selection.has(id));
}

export function getSelectedNodes() {
  if (state.selectionScope !== "content") return [];
  return selectedIdsInOrder().map(getNode).filter(Boolean);
}

function pruneSelection() {
  if (state.selectionScope !== "content") return;
  const visible = new Set(state.visibleItems.map(node => node.id));
  for (const id of state.selection) {
    if (!visible.has(id)) state.selection.delete(id);
  }
  if (state.anchorId && !visible.has(state.anchorId)) state.anchorId = null;
  if (state.focusId && !visible.has(state.focusId)) state.focusId = null;
}

export function setSelection(ids, { anchor = ids[ids.length - 1] ?? null, focus = anchor, preview = true } = {}) {
  state.selectionScope = "content";
  state.selection = new Set(ids);
  state.anchorId = anchor;
  state.focusId = focus;
  updateSelectionClasses();
  if (preview) schedulePreviewForSelection();
}

export function clearSelection() {
  if (state.selection.size === 0 && !state.focusId) return;
  setSelection([], { anchor: null, focus: null });
}

export function selectOnly(id) {
  setSelection([id], { anchor: id, focus: id });
}

export function toggleSelected(id) {
  const ids = new Set(state.selection);
  if (ids.has(id)) ids.delete(id);
  else ids.add(id);
  setSelection([...ids], { anchor: id, focus: id });
}

export function selectRangeTo(id, additive = false) {
  const order = state.visibleItems.map(node => node.id);
  const anchor = state.anchorId && order.includes(state.anchorId) ? state.anchorId : order[0];
  const from = order.indexOf(anchor);
  const to = order.indexOf(id);
  if (from === -1 || to === -1) return selectOnly(id);
  const [start, end] = from < to ? [from, to] : [to, from];
  const ids = new Set(additive ? state.selection : []);
  for (let index = start; index <= end; index += 1) ids.add(order[index]);
  setSelection([...ids], { anchor, focus: id });
}

export function selectAll() {
  const ids = state.visibleItems.map(node => node.id);
  setSelection(ids, { anchor: ids[0] ?? null, focus: ids[ids.length - 1] ?? null, preview: false });
}

export function updateSelectionClasses() {
  for (const { row } of rowCache.values()) {
    const id = row.dataset.id;
    const selected = state.selectionScope === "content" && state.selection.has(id);
    row.classList.toggle("selected", selected);
    row.classList.toggle("focused", state.focusId === id);
    row.setAttribute("aria-selected", String(selected));
  }
  const count = state.selectionScope === "content" ? state.selection.size : 0;
  const label = $("#selectionCount");
  label.hidden = count < 2;
  label.textContent = `${count} selected`;
}

export function scrollRowIntoView(id) {
  getRowElement(id)?.scrollIntoView({ block: "nearest" });
}

// Keyboard movement inside the list (arrows, Home/End, PageUp/PageDown).
export function moveFocus(delta, { extend = false, toggle = false } = {}) {
  const order = state.visibleItems.map(node => node.id);
  if (!order.length) return;
  const current = order.indexOf(state.focusId);
  let next;
  if (delta === "first") next = 0;
  else if (delta === "last") next = order.length - 1;
  else if (current === -1) next = delta > 0 ? 0 : order.length - 1;
  else next = Math.max(0, Math.min(order.length - 1, current + delta));
  const id = order[next];
  if (extend) selectRangeTo(id);
  else if (toggle) {
    state.focusId = id;
    updateSelectionClasses();
  } else selectOnly(id);
  scrollRowIntoView(id);
}

export function pageSize() {
  const rowHeight = listEl.firstElementChild?.offsetHeight || 26;
  return Math.max(1, Math.floor(listEl.clientHeight / rowHeight) - 1);
}

// Type-to-find: jump to the next item whose title starts with the typed text.
let typeBuffer = "";
let typeTimer = null;

export function typeAhead(char) {
  clearTimeout(typeTimer);
  typeBuffer += char.toLowerCase();
  typeTimer = setTimeout(() => {
    typeBuffer = "";
  }, 700);
  const order = state.visibleItems;
  if (!order.length) return;
  const start = Math.max(0, order.findIndex(node => node.id === state.focusId));
  const single = typeBuffer.length > 1 && [...typeBuffer].every(c => c === typeBuffer[0]);
  const needle = single ? typeBuffer[0] : typeBuffer;
  const offset = typeBuffer.length === 1 || single ? 1 : 0;
  for (let step = 0; step < order.length; step += 1) {
    const node = order[(start + offset + step) % order.length];
    if (getDisplayTitle(node).toLowerCase().startsWith(needle)) {
      selectOnly(node.id);
      scrollRowIntoView(node.id);
      return;
    }
  }
}

export function isToggleClick(event) {
  return isPrimaryModifier(event);
}
