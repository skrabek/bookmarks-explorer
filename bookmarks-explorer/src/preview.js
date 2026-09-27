import { $, h } from "./dom.js";
import { icon } from "./icons.js";
import { clamp, getDisplayTitle, getNode, isFolder, isOpenableUrl, isWebUrl, persist, state } from "./state.js";
import { faviconUrl } from "./list.js";

const MIN_ZOOM = 0.3;
const MAX_ZOOM = 1.5;
const ZOOM_STEP = 0.1;
const DEBOUNCE_MS = 200;
const SLOW_LOAD_MS = 8000;
const FIT_BASE_WIDTH = 1280;
export const PREVIEW_MIN_WIDTH = 260;

const el = {};

export function initPreview() {
  for (const id of ["appShell", "previewPane", "previewResizer", "previewToggleButton", "previewTitle", "previewCard", "previewFavicon", "previewCardTitle", "previewCardUrl", "previewStatus", "previewViewport", "previewFrame", "previewLoading", "previewZoomLabel"]) {
    el[id] = $(`#${id}`);
  }
  // One-time notice that most sites refuse to be embedded; hidden for good once dismissed.
  const notice = $("#previewNotice");
  chrome.storage.local.get(["previewNoticeDismissed"]).then(saved => {
    notice.hidden = saved.previewNoticeDismissed === true;
  }).catch(() => {
    notice.hidden = false;
  });
  $("#previewNoticeDismiss").addEventListener("click", () => {
    notice.hidden = true;
    persist({ previewNoticeDismissed: true });
  });

  el.previewToggleButton.addEventListener("click", () => setPreviewOpen(!state.preview.open));
  $("#previewCollapseButton").addEventListener("click", () => setPreviewOpen(false));
  $("#previewZoomOutButton").addEventListener("click", () => setZoom(state.preview.zoom - ZOOM_STEP));
  $("#previewZoomInButton").addEventListener("click", () => setZoom(state.preview.zoom + ZOOM_STEP));
  el.previewZoomLabel.addEventListener("click", () => setZoom(1));
  $("#previewFitButton").addEventListener("click", fitToPanel);
  $("#previewReloadButton").addEventListener("click", () => {
    const node = getNode(state.preview.nodeId);
    if (node) load(node, { force: true });
  });
  $("#previewOpenButton").addEventListener("click", openCurrent);
  el.previewCardUrl.addEventListener("click", event => {
    event.preventDefault();
    openCurrent();
  });
  el.previewFavicon.addEventListener("error", () => {
    el.previewFavicon.hidden = true;
  });
  el.previewFrame.addEventListener("load", () => {
    if (!state.preview.url || !el.previewFrame.getAttribute("src")) return;
    clearTimeout(state.preview.iframeTimer);
    el.previewLoading.hidden = true;
    setStatus("");
  });
}

export function applyPreviewLayout() {
  const maxWidth = Math.max(PREVIEW_MIN_WIDTH, window.innerWidth - state.layout.folderPaneWidth - 320);
  state.preview.width = clamp(state.preview.width, PREVIEW_MIN_WIDTH, maxWidth, 380);
  el.appShell.style.setProperty("--preview-width", `${state.preview.width}px`);
  el.appShell.classList.toggle("preview-open", state.preview.open);
  el.previewPane.hidden = !state.preview.open;
  el.previewResizer.hidden = !state.preview.open;
  el.previewToggleButton.setAttribute("aria-pressed", String(state.preview.open));
  el.previewToggleButton.title = state.preview.open ? "Hide preview panel" : "Show preview panel";
  applyZoom();
}

export function setPreviewOpen(open) {
  state.preview.open = !!open;
  persist({ previewOpen: state.preview.open });
  applyPreviewLayout();
  if (state.preview.open) schedulePreviewForSelection({ immediate: true });
  else unload();
}

function selectedBookmark() {
  if (state.selectionScope !== "content" || state.selection.size !== 1) return null;
  const node = getNode([...state.selection][0]);
  return node && !isFolder(node) ? node : null;
}

export function schedulePreviewForSelection({ immediate = false } = {}) {
  if (!state.preview.open) return;
  clearTimeout(state.preview.debounceTimer);
  const node = selectedBookmark();
  if (!node) {
    if (state.selection.size > 1) showPreviewPlaceholder(`${state.selection.size} items selected.`);
    else if (!state.preview.nodeId || !getNode(state.preview.nodeId)) showPreviewPlaceholder();
    return;
  }
  if (node.id === state.preview.nodeId && node.url === state.preview.url) return;
  if (immediate) load(node);
  else state.preview.debounceTimer = setTimeout(() => load(node), DEBOUNCE_MS);
}

export function showPreviewPlaceholder(message = "Pick a bookmark to preview it.") {
  if (!state.preview.open) return;
  unload();
  setStatus(message);
}

function unload() {
  clearTimeout(state.preview.debounceTimer);
  clearTimeout(state.preview.iframeTimer);
  state.preview.loadToken += 1;
  state.preview.nodeId = null;
  state.preview.url = "";
  el.previewTitle.textContent = "Preview";
  el.previewFrame.removeAttribute("src");
  el.previewViewport.hidden = true;
  el.previewCard.hidden = true;
  setStatus(state.preview.open ? "Pick a bookmark to preview it." : "");
}

function setStatus(message, action = null) {
  el.previewStatus.replaceChildren();
  el.previewStatus.hidden = !message;
  if (!message) return;
  el.previewStatus.append(h("div", {}, message));
  if (action) el.previewStatus.append(action);
}

function load(node, { force = false } = {}) {
  if (!state.preview.open || !node || isFolder(node)) return;
  if (!force && node.id === state.preview.nodeId && node.url === state.preview.url) return;

  state.preview.loadToken += 1;
  const token = state.preview.loadToken;
  clearTimeout(state.preview.iframeTimer);
  state.preview.nodeId = node.id;
  state.preview.url = node.url;

  el.previewTitle.textContent = getDisplayTitle(node);
  el.previewCardTitle.textContent = getDisplayTitle(node);
  el.previewCardUrl.textContent = node.url;
  el.previewCardUrl.href = isOpenableUrl(node.url) ? node.url : "#";
  el.previewCardUrl.title = node.url;
  const favicon = faviconUrl(node.url, 32);
  el.previewFavicon.hidden = !favicon;
  if (favicon) el.previewFavicon.src = favicon;
  el.previewCard.hidden = false;

  if (!isWebUrl(node.url)) {
    el.previewFrame.removeAttribute("src");
    el.previewViewport.hidden = true;
    setStatus("Only web pages (http and https) can be previewed here.", openButton());
    return;
  }

  setStatus("");
  el.previewViewport.hidden = false;
  el.previewLoading.hidden = false;
  el.previewFrame.removeAttribute("src");
  // Let the old page unload before starting the new one so the frame never shows stale content.
  requestAnimationFrame(() => {
    if (token !== state.preview.loadToken) return;
    el.previewFrame.src = node.url;
    applyZoom();
  });
  state.preview.iframeTimer = setTimeout(() => {
    if (token !== state.preview.loadToken) return;
    el.previewLoading.hidden = true;
    setStatus("This page is taking a while, or the site doesn't allow previews.", openButton());
  }, SLOW_LOAD_MS);
}

function openButton() {
  return h("button.button", { type: "button", onclick: openCurrent }, icon("external-link"), h("span", {}, "Open in new tab"));
}

function openCurrent() {
  if (isOpenableUrl(state.preview.url)) chrome.tabs.create({ url: state.preview.url }).catch(() => {});
}

export function setZoom(zoom, save = true) {
  state.preview.zoom = Math.round(clamp(zoom, MIN_ZOOM, MAX_ZOOM, 0.75) * 100) / 100;
  applyZoom();
  if (save) persist({ previewZoom: state.preview.zoom });
}

function fitToPanel() {
  const width = el.previewViewport.clientWidth || el.previewPane.clientWidth;
  setZoom(Math.min(1, width / FIT_BASE_WIDTH));
}

function applyZoom() {
  const zoom = state.preview.zoom;
  el.previewZoomLabel.textContent = `${Math.round(zoom * 100)}%`;
  el.previewFrame.style.transform = `scale(${zoom})`;
  el.previewFrame.style.width = `${100 / zoom}%`;
  el.previewFrame.style.height = `${100 / zoom}%`;
}

// Refresh the preview card if the previewed bookmark was renamed or removed elsewhere.
export function syncPreviewWithTree() {
  if (!state.preview.open || !state.preview.nodeId) return;
  const node = getNode(state.preview.nodeId);
  if (!node) {
    showPreviewPlaceholder();
    return;
  }
  if (node.url !== state.preview.url) {
    load(node, { force: true });
    return;
  }
  el.previewTitle.textContent = getDisplayTitle(node);
  el.previewCardTitle.textContent = getDisplayTitle(node);
}
