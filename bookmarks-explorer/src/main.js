import { $ } from "./dom.js";
import { hydrateIcons } from "./icons.js";
import { APP_NAME, CREATOR_URL, DONATE_URL, clamp, getNode, isFolder, ROOT_ID, state } from "./state.js";
import { listenForExternalChanges, loadTree, setReloadHandler } from "./api.js";
import { initList, renderContent } from "./list.js";
import { initTree, renderTree, revealFolder } from "./tree.js";
import { initHistoryEntry, initNav, navigateTo, renderBreadcrumbs } from "./nav.js";
import { initSearch } from "./search.js";
import { initMenu } from "./menu.js";
import { initDialogs } from "./dialogs.js";
import { initToast } from "./toast.js";
import { undo } from "./undo.js";
import { applyPreviewLayout, initPreview, setZoom, syncPreviewWithTree, showPreviewPlaceholder } from "./preview.js";
import { applyFolderPaneWidth, initResizers } from "./resize.js";
import { initExternalDrops } from "./dnd.js";
import { initInteractions } from "./interactions.js";
import { initAi } from "./ai.js";
import { renderHelpShortcuts } from "./shortcuts.js";
import { initTipPrompt } from "./tip.js";
import { showErrorToast } from "./toast.js";

async function loadSettings() {
  try {
    return await chrome.storage.local.get(["selectedFolderId", "collapsedFolderIds", "previewOpen", "previewWidth", "previewZoom", "folderPaneWidth"]);
  } catch {
    return {};
  }
}

function defaultFolderId() {
  const root = getNode(ROOT_ID) || state.tree?.[0];
  return root?.children?.find(isFolder)?.id || null;
}

// Called after every tree reload (our own changes and changes made elsewhere).
function handleTreeReloaded() {
  if (!isFolder(getNode(state.currentFolderId)) || state.currentFolderId === ROOT_ID) {
    navigateTo(defaultFolderId(), { push: false });
    return;
  }
  if (state.clipboard?.mode === "cut") {
    state.clipboard.ids = state.clipboard.ids.filter(id => getNode(id));
    if (!state.clipboard.ids.length) state.clipboard = null;
  }
  if (state.inlineEdit && !getNode(state.inlineEdit.id)) state.inlineEdit = null;
  renderTree();
  renderContent();
  syncPreviewWithTree();
}

function applyBranding() {
  document.title = APP_NAME;
  $("#appTitle").textContent = APP_NAME;
  $("#helpTitle").textContent = `${APP_NAME} Help`;
  for (const link of [$("#creatorCreditLink"), $("#helpCreatorLink")]) {
    link.href = CREATOR_URL;
    link.addEventListener("click", event => {
      event.preventDefault();
      chrome.tabs.create({ url: CREATOR_URL }).catch(() => {});
    });
  }
  for (const link of [$("#supportLink"), $("#helpSupportLink")]) {
    link.href = DONATE_URL;
    link.addEventListener("click", event => {
      event.preventDefault();
      chrome.tabs.create({ url: DONATE_URL }).catch(() => {});
    });
  }
  $("#helpButton").addEventListener("click", () => $("#helpDialog").showModal());
}

async function init() {
  hydrateIcons();
  applyBranding();
  renderHelpShortcuts();

  initToast(() => undo());
  initMenu();
  initDialogs();
  initList();
  initTree();
  initNav();
  initSearch();
  initPreview();
  initResizers();
  initInteractions();
  initExternalDrops();
  initAi();

  const settings = await loadSettings();
  state.collapsed = new Set(Array.isArray(settings.collapsedFolderIds) ? settings.collapsedFolderIds : []);
  state.layout.folderPaneWidth = clamp(settings.folderPaneWidth, 160, 520, 255);
  state.preview.open = settings.previewOpen === true;
  state.preview.width = clamp(settings.previewWidth, 260, 2000, 380);
  applyFolderPaneWidth();
  setZoom(clamp(settings.previewZoom, 0.3, 1.5, 0.75), false);
  applyPreviewLayout();

  try {
    await loadTree();
  } catch {
    showErrorToast("Couldn't load your bookmarks.");
    return;
  }

  // Prefer the folder from this tab's history (after a reload), then the last-used folder.
  const candidates = [history.state?.folderId, settings.selectedFolderId, defaultFolderId()];
  state.currentFolderId = candidates.find(id => id && id !== ROOT_ID && isFolder(getNode(id))) || null;
  revealFolder(state.currentFolderId);
  renderTree();
  renderContent();
  renderBreadcrumbs();
  initHistoryEntry();
  showPreviewPlaceholder();

  setReloadHandler(handleTreeReloaded);
  listenForExternalChanges();
  initTipPrompt();
  $("#contentList").focus({ preventScroll: true });
}

init();
