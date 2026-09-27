import { $, h } from "./dom.js";
import { icon } from "./icons.js";
import { getAncestors, getDisplayTitle, getNode, isFolder, persist, ROOT_ID, state } from "./state.js";
import { renderContent, setSelection, getListElement, scrollRowIntoView } from "./list.js";
import { renderTree, revealFolder, scrollTreeRowIntoView, updateTreeClasses } from "./tree.js";
import { cancelInlineEdit } from "./inline-edit.js";
import { showPreviewPlaceholder } from "./preview.js";
import { clearSearch } from "./search.js";

// Folder navigation uses the tab's real history, so the browser's back/forward buttons,
// mouse side buttons and Alt+Left/Right all work without any special handling.
let historyIndex = 0;
let historyMax = 0;

export function initNav() {
  $("#backButton").addEventListener("click", () => goBack());
  $("#forwardButton").addEventListener("click", () => goForward());
  $("#upButton").addEventListener("click", () => goUp());
  window.addEventListener("popstate", event => {
    const folderId = event.state?.folderId;
    if (typeof event.state?.idx === "number") historyIndex = event.state.idx;
    if (folderId && isFolder(getNode(folderId))) {
      navigateTo(folderId, { push: false });
    }
    updateNavButtons();
  });
}

export function initHistoryEntry() {
  const existing = history.state;
  if (typeof existing?.idx === "number") {
    historyIndex = existing.idx;
    historyMax = existing.idx;
  }
  history.replaceState({ folderId: state.currentFolderId, idx: historyIndex }, "");
  updateNavButtons();
}

export function goBack() {
  if (historyIndex > 0) history.back();
}

export function goForward() {
  if (historyIndex < historyMax) history.forward();
}

export function goUp() {
  if (state.searchText) {
    clearSearch();
    return;
  }
  const folder = getNode(state.currentFolderId);
  const parent = getNode(folder?.parentId);
  if (!parent || parent.id === ROOT_ID) return;
  navigateTo(parent.id, { select: [folder.id] });
}

export function navigateTo(folderId, { push = true, select = [], focusList = false, keepSearch = false } = {}) {
  const folder = getNode(folderId);
  if (!isFolder(folder) || folder.id === ROOT_ID) return false;
  cancelInlineEdit();
  if (!keepSearch && state.searchText) clearSearch({ render: false });

  const changed = folder.id !== state.currentFolderId;
  state.currentFolderId = folder.id;
  persist({ selectedFolderId: folder.id });

  if (push && changed) {
    historyIndex += 1;
    historyMax = historyIndex;
    history.pushState({ folderId: folder.id, idx: historyIndex }, "");
  } else {
    history.replaceState({ folderId: folder.id, idx: historyIndex }, "");
  }

  const treeChanged = revealFolder(folder.id);
  if (treeChanged) renderTree();
  else updateTreeClasses();
  renderContent();
  if (changed) getListElement().scrollTop = 0;
  setSelection(select.filter(id => getNode(id)), { preview: false });
  if (select.length) scrollRowIntoView(select[select.length - 1]);
  if (changed) showPreviewPlaceholder();
  scrollTreeRowIntoView(folder.id);
  if (focusList) getListElement().focus({ preventScroll: true });
  updateNavButtons();
  return true;
}

export function updateNavButtons() {
  $("#backButton").disabled = historyIndex <= 0;
  $("#forwardButton").disabled = historyIndex >= historyMax;
  const folder = getNode(state.currentFolderId);
  $("#upButton").disabled = !state.searchText && (!folder?.parentId || folder.parentId === ROOT_ID);
}

export function renderBreadcrumbs() {
  const container = $("#breadcrumbs");
  container.replaceChildren();
  if (state.searchText) {
    container.append(icon("search", "crumb-sep"), h("span.crumb-search", {}, `Results for “${state.searchText}”`));
    updateNavButtons();
    return;
  }
  const chain = getAncestors(getNode(state.currentFolderId)).filter(node => node.id !== ROOT_ID);
  chain.forEach((node, index) => {
    if (index > 0) container.append(icon("chevron-right", "crumb-sep"));
    const current = index === chain.length - 1;
    const crumb = h("button.crumb", {
      type: "button",
      className: current ? "current" : "",
      title: getDisplayTitle(node),
      dataset: { id: node.id },
      "aria-current": current ? "location" : null,
      onclick: () => {
        if (!current) navigateTo(node.id, { select: [chain[index + 1]?.id].filter(Boolean) });
      }
    }, getDisplayTitle(node));
    container.append(crumb);
  });
  updateNavButtons();
}
