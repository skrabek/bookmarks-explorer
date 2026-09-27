import {
  DragDropManager,
  Feedback,
  KeyboardSensor,
  PointerActivationConstraints,
  PointerSensor
} from "@dnd-kit/dom";
import { Sortable } from "@dnd-kit/dom/sortable";

const PREVIEW_MIN_WIDTH = 260;
const PREVIEW_MAX_WIDTH_MARGIN = 420;
const PREVIEW_DEFAULT_WIDTH = 380;
const PREVIEW_MIN_ZOOM = 0.35;
const PREVIEW_MAX_ZOOM = 1.5;
const PREVIEW_DEFAULT_ZOOM = 0.75;
const PREVIEW_RELOAD_DELAY_MS = 30;
const PREVIEW_SELECTION_DEBOUNCE_MS = 220;
const PREVIEW_IFRAME_TIMEOUT_MS = 4500;
const PREVIEW_FIT_BASE_WIDTH = 1280;
const MARQUEE_THRESHOLD_PX = 8;
const SUPPRESS_CLICK_DELAY_MS = 50;
const DROP_ZONE_TOP_RATIO = 0.28;
const DROP_ZONE_BOTTOM_RATIO = 0.72;
const FOLDER_DROP_ZONE_TOP_RATIO = 0.25;
const FOLDER_DROP_ZONE_BOTTOM_RATIO = 0.75;
const UNDO_TOAST_DURATION_MS = 8000;
const AUTO_EXPAND_DELAY_MS = 650;
const DND_ID_PREFIX = "bookmark-manager-row:";
const SORT_DEBUG = false;
const AI_ORGANIZE_DEBUG = false;
const APP_NAME = "Bookmarks Explorer";
// Bookmarks Explorer was designed by Skrabek.
const CREATOR_NAME = "Skrabek";
const CREATOR_URL = "https://Skrabek.com";

const state = {
  tree: [],
  folders: [],
  nodesById: new Map(),
  selectedFolderId: null,
  folderHistory: {
    entries: [],
    index: -1,
    lastMouseNavigationAt: 0,
    handledMouseButton: null,
    suppressPopStateUntil: 0
  },
  selectedRowIds: new Set(),
  anchorRowId: null,
  selectionScope: null,
  visibleItems: [],
  searchText: "",
  editing: null,
  inlineEdit: null,
  failedFavicons: new Set(),
  aiOrganize: null,
  undo: null,
  undoTimer: null,
  clipboard: null,
  pendingDelete: null,
  drag: null,
  dnd: {
    manager: null,
    registrations: [],
    latestCoordinates: null,
    autoExpandTimer: null,
    autoExpandFolderId: null
  },
  marquee: null,
  marqueeFrame: null,
  suppressNextClick: false,
  collapsedFolderIds: new Set(),
  preview: {
    open: false,
    width: 380,
    zoom: PREVIEW_DEFAULT_ZOOM,
    currentUrl: "",
    currentTitle: "",
    currentNodeId: null,
    loadToken: 0,
    debounceTimer: null,
    iframeTimer: null,
    resizing: null
  }
};

const elements = {
  appShell: document.getElementById("appShell"),
  folderTree: document.getElementById("folderTree"),
  contentList: document.getElementById("contentList"),
  emptyState: document.getElementById("emptyState"),
  searchInput: document.getElementById("searchInput"),
  appTitle: document.getElementById("appTitle"),
  helpButton: document.getElementById("helpButton"),
  helpDialog: document.getElementById("helpDialog"),
  helpTitle: document.getElementById("helpTitle"),
  helpCloseButton: document.getElementById("helpCloseButton"),
  helpShortcutList: document.getElementById("helpShortcutList"),
  creatorCreditLink: document.getElementById("creatorCreditLink"),
  helpCreatorLink: document.getElementById("helpCreatorLink"),
  currentFolderName: document.getElementById("currentFolderName"),
  selectionCount: document.getElementById("selectionCount"),
  organizeButton: document.getElementById("organizeButton"),
  sortButton: document.getElementById("sortButton"),
  aiOrganizeButton: document.getElementById("aiOrganizeButton"),
  foldersMenuButton: document.getElementById("foldersMenuButton"),
  dropdownMenu: document.getElementById("dropdownMenu"),
  contextMenu: document.getElementById("contextMenu"),
  toast: document.getElementById("toast"),
  toastMessage: document.getElementById("toastMessage"),
  undoButton: document.getElementById("undoButton"),
  editDialog: document.getElementById("editDialog"),
  editForm: document.getElementById("editForm"),
  dialogTitle: document.getElementById("dialogTitle"),
  titleField: document.getElementById("titleField"),
  urlLabel: document.getElementById("urlLabel"),
  urlField: document.getElementById("urlField"),
  moveLabel: document.getElementById("moveLabel"),
  folderSelect: document.getElementById("folderSelect"),
  cancelButton: document.getElementById("cancelButton"),
  aiOrganizeDialog: document.getElementById("aiOrganizeDialog"),
  aiExportField: document.getElementById("aiExportField"),
  aiPromptField: document.getElementById("aiPromptField"),
  aiCopyExportButton: document.getElementById("aiCopyExportButton"),
  aiCopyPromptButton: document.getElementById("aiCopyPromptButton"),
  aiImportField: document.getElementById("aiImportField"),
  aiValidateButton: document.getElementById("aiValidateButton"),
  aiPreviewButton: document.getElementById("aiPreviewButton"),
  aiApplyButton: document.getElementById("aiApplyButton"),
  aiCloseButton: document.getElementById("aiCloseButton"),
  aiValidationMessage: document.getElementById("aiValidationMessage"),
  aiPreviewOutput: document.getElementById("aiPreviewOutput"),
  deleteConfirm: null,
  previewToggleButton: document.getElementById("previewToggleButton"),
  previewPane: document.getElementById("previewPane"),
  previewResizer: document.getElementById("previewResizer"),
  previewCollapseButton: document.getElementById("previewCollapseButton"),
  previewTitle: document.getElementById("previewTitle"),
  previewStatus: document.getElementById("previewStatus"),
  previewFallback: document.getElementById("previewFallback"),
  previewFavicon: document.getElementById("previewFavicon"),
  previewFallbackTitle: document.getElementById("previewFallbackTitle"),
  previewFallbackDomain: document.getElementById("previewFallbackDomain"),
  previewFallbackUrl: document.getElementById("previewFallbackUrl"),
  previewFallbackOpenButton: document.getElementById("previewFallbackOpenButton"),
  previewViewport: document.getElementById("previewViewport"),
  previewFrame: document.getElementById("previewFrame"),
  previewZoomOutButton: document.getElementById("previewZoomOutButton"),
  previewZoomInButton: document.getElementById("previewZoomInButton"),
  previewFitButton: document.getElementById("previewFitButton"),
  previewZoomResetButton: document.getElementById("previewZoomResetButton"),
  previewZoomLabel: document.getElementById("previewZoomLabel"),
  previewReloadButton: document.getElementById("previewReloadButton"),
  previewOpenButton: document.getElementById("previewOpenButton")
};

init();

async function init() {
  applyBranding();
  setupDnd();
  bindEvents();
  await loadPreviewSettings();
  await loadCollapsedFolders();
  await loadBookmarks();
}

function applyBranding() {
  document.title = APP_NAME;
  if (elements.appTitle) elements.appTitle.textContent = APP_NAME;
  if (elements.helpTitle) elements.helpTitle.textContent = `${APP_NAME} Help`;
  const creditText = `Designed by ${CREATOR_NAME}`;
  for (const link of [elements.creatorCreditLink, elements.helpCreatorLink]) {
    if (!link) continue;
    link.href = CREATOR_URL;
    if (link === elements.creatorCreditLink) link.textContent = creditText;
  }
  renderHelpShortcutLabels();
}

function renderHelpShortcutLabels() {
  if (!elements.helpShortcutList) return;
  const shortcuts = [
    `${getShortcutLabel("copy")}: copy selected item or items.`,
    `${getShortcutLabel("paste")}: paste copied item or items.`,
    `${getShortcutLabel("cut")}: cut selected item or items.`,
    `${getShortcutLabel("selectAll")}: select all visible items.`,
    `${getShortcutLabel("undo")}: undo the last supported action.`,
    `${getShortcutLabel("search")}: focus search.`,
    `${getShortcutLabel("delete")}: delete selected bookmarks or folders.`,
    `${getShortcutLabel("save")}: save inline edit or open selected items outside editing.`,
    `${getShortcutLabel("cancel")}: cancel inline edit or dismiss warnings.`
  ];
  elements.helpShortcutList.innerHTML = "";
  for (const text of shortcuts) {
    const item = document.createElement("li");
    item.textContent = text;
    elements.helpShortcutList.append(item);
  }
  const mouseBack = document.createElement("li");
  mouseBack.textContent = "Mouse Back: go to previous folder.";
  const mouseForward = document.createElement("li");
  mouseForward.textContent = "Mouse Forward: go to next folder.";
  elements.helpShortcutList.append(mouseBack, mouseForward);
}

async function loadCollapsedFolders() {
  try {
    const saved = await chrome.storage.local.get(["collapsedFolderIds"]);
    state.collapsedFolderIds = new Set(Array.isArray(saved.collapsedFolderIds) ? saved.collapsedFolderIds : []);
  } catch {
    // Use empty set on failure
  }
}

function setupDnd() {
  state.dnd.manager = new DragDropManager({
    sensors: [
      PointerSensor.configure({
        activationConstraints: [new PointerActivationConstraints.Distance({ value: 6 })],
        preventActivation: event => !!event.target?.closest?.("button, input, select, textarea, dialog, .dropdown-menu, .context-menu, .twisty")
      }),
      KeyboardSensor
    ],
    plugins: defaults => [
      ...defaults,
      Feedback.configure({
        feedback: "clone",
        dropAnimation: { duration: 160, easing: "ease-out" }
      })
    ]
  });

  state.dnd.manager.monitor.addEventListener("beforedragstart", event => {
    const sourceData = event.operation.source?.data;
    const node = sourceData?.nodeId ? state.nodesById.get(sourceData.nodeId) : null;
    if (!node || !beginDndDrag(node.id, sourceData.source)) {
      event.preventDefault();
    }
  });

  state.dnd.manager.monitor.addEventListener("dragstart", event => {
    document.body.classList.add("is-dnd-dragging");
    const sourceData = event.operation.source?.data;
    if (sourceData?.nodeId) {
      getVisibleRow(sourceData.nodeId, sourceData.source)?.classList.add("dragging");
    }
  });

  state.dnd.manager.monitor.addEventListener("dragmove", event => {
    state.dnd.latestCoordinates = getDndCoordinates(event);
    updateDndDropTarget(event.operation);
  });

  state.dnd.manager.monitor.addEventListener("dragover", event => {
    updateDndDropTarget(event.operation);
  });

  state.dnd.manager.monitor.addEventListener("dragend", async event => {
    document.body.classList.remove("is-dnd-dragging");
    clearDndAutoExpand();

    const drag = state.drag;
    const target = getDndDropTarget(event.operation);
    clearDragIndicators();
    document.querySelectorAll(".dragging").forEach(row => row.classList.remove("dragging"));

    if (!event.canceled && drag && target && canDropOn(target.id, target.position)) {
      await moveDraggedItems(target.id, target.position);
    } else {
      state.drag = null;
    }
  });
}

function bindEvents() {
  elements.searchInput.addEventListener("input", () => {
    state.searchText = elements.searchInput.value.trim().toLowerCase();
    clearRowSelection();
    renderContent();
  });

  elements.helpButton.addEventListener("click", () => {
    elements.helpDialog.showModal();
  });
  elements.helpCloseButton.addEventListener("click", () => elements.helpDialog.close());
  for (const link of [elements.creatorCreditLink, elements.helpCreatorLink]) {
    link?.addEventListener("click", event => {
      event.preventDefault();
      chrome.tabs.create({ url: CREATOR_URL }).catch(() => {});
    });
  }

  elements.organizeButton.addEventListener("click", event => {
    event.stopPropagation();
    showDropdown(elements.organizeButton, getOrganizeItems());
  });
  elements.sortButton.addEventListener("click", event => {
    event.stopPropagation();
    sortDebug("sort menu opened", { currentFolderId: state.selectedFolderId, itemCount: state.nodesById.get(state.selectedFolderId)?.children?.length || 0 });
    showDropdown(elements.sortButton, getSortMenuItems());
  });

  elements.foldersMenuButton.addEventListener("click", event => {
    event.stopPropagation();
    showDropdown(elements.foldersMenuButton, getFolderMenuItems());
  });
  elements.aiOrganizeButton.addEventListener("click", () => openAiOrganizeDialog());
  elements.aiCopyExportButton.addEventListener("click", () => copyTextFromField(elements.aiExportField, "Export code copied", elements.aiCopyExportButton));
  elements.aiCopyPromptButton.addEventListener("click", () => copyText(getAiOrganizePrompt(state.aiOrganize?.exportData), "Prompt copied", elements.aiCopyPromptButton));
  elements.aiValidateButton.addEventListener("click", () => validateAiOrganizeImport());
  elements.aiPreviewButton.addEventListener("click", () => validateAiOrganizeImport());
  elements.aiApplyButton.addEventListener("click", () => applyAiOrganizeImport());
  elements.aiCloseButton.addEventListener("click", () => elements.aiOrganizeDialog.close());
  elements.aiImportField.addEventListener("input", () => {
    if (!state.aiOrganize) return;
    state.aiOrganize.validation = null;
    state.aiOrganize.previewReady = false;
    state.aiOrganize.previewTree = null;
    state.aiOrganize.applyPlan = null;
    elements.aiApplyButton.disabled = true;
    setAiValidationMessage("");
    renderAiPreviewEmpty();
  });

  elements.cancelButton.addEventListener("click", () => {
    elements.editDialog.close();
  });

  elements.editForm.addEventListener("submit", async event => {
    event.preventDefault();
    await saveDialog();
  });

  elements.undoButton.addEventListener("click", async event => {
    event.stopPropagation();
    await undoLastAction();
  });

  elements.previewToggleButton.addEventListener("click", () => setPreviewOpen(!state.preview.open));
  elements.previewCollapseButton.addEventListener("click", () => setPreviewOpen(false));
  elements.previewZoomOutButton.addEventListener("click", () => setPreviewZoom(state.preview.zoom - 0.1));
  elements.previewZoomInButton.addEventListener("click", () => setPreviewZoom(state.preview.zoom + 0.1));
  elements.previewFitButton.addEventListener("click", () => fitPreviewToPanel());
  elements.previewZoomResetButton.addEventListener("click", () => setPreviewZoom(1));
  elements.previewReloadButton.addEventListener("click", () => reloadPreview());
  elements.previewOpenButton.addEventListener("click", () => openPreviewInTab());
  elements.previewFallbackOpenButton.addEventListener("click", () => openPreviewInTab());
  elements.previewFavicon.addEventListener("error", () => {
    elements.previewFavicon.hidden = true;
  });
  elements.previewResizer.addEventListener("mousedown", startPreviewResize);
  elements.previewFrame.addEventListener("load", () => {
    handlePreviewFrameLoad();
  });

  elements.contentList.addEventListener("keydown", handleContentKeydown);
  elements.contentList.addEventListener("contextmenu", handleContentListContextMenu);
  elements.folderTree.tabIndex = 0;
  elements.folderTree.addEventListener("keydown", handleFolderTreeKeydown);
  elements.contentList.addEventListener("mousedown", event => startMarqueeSelection(event, "content"));
  elements.folderTree.addEventListener("mousedown", event => startMarqueeSelection(event, "folders"));
  document.addEventListener("mousedown", handleFolderHistoryMouseNavigation, true);
  document.addEventListener("mouseup", handleFolderHistoryMouseNavigation, true);
  document.addEventListener("auxclick", handleFolderHistoryMouseNavigation, true);

  document.addEventListener("click", event => {
    if (dismissDeleteConfirmOnOutsideClick(event)) return;
    if (state.inlineEdit && !event.target.closest(".inline-edit-control")) cancelInlineEdit();
    clearSelectionOnBlankClick(event);
    hideMenus();
  });

  window.addEventListener("popstate", event => {
    handleFolderHistoryPopState(event).catch(() => {});
  });

  document.addEventListener("keydown", event => {
    if (isTextEditingTarget(event.target)) return;

    if (isSearchShortcut(event)) {
      event.preventDefault();
      elements.searchInput.focus();
      elements.searchInput.select();
      return;
    }

    if (isPreviewShortcut(event)) {
      event.preventDefault();
      setPreviewOpen(!state.preview.open);
      return;
    }

    if (document.hasFocus() && event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      navigateFolderHistory(event.key === "ArrowLeft" ? -1 : 1).catch(() => {});
      return;
    }

    if (event.key === "Escape") {
      if (state.inlineEdit) {
        event.preventDefault();
        cancelInlineEdit();
        return;
      }
      if (state.pendingDelete) {
        event.preventDefault();
        dismissDeleteConfirm();
        return;
      }
      if (state.marquee) {
        cancelMarqueeSelection();
        return;
      }
      hideMenus();
      if (!elements.editDialog.open) {
        clearRowSelection();
        renderFolders();
        renderContent();
      }
    }
  });

  chrome.bookmarks.onCreated.addListener(loadBookmarks);
  chrome.bookmarks.onRemoved.addListener(loadBookmarks);
  chrome.bookmarks.onChanged.addListener(loadBookmarks);
  chrome.bookmarks.onMoved.addListener(loadBookmarks);
  chrome.bookmarks.onChildrenReordered.addListener(loadBookmarks);

  window.addEventListener("resize", () => {
    if (state.preview.open) applyPreviewLayout();
  });
}

async function loadPreviewSettings() {
  try {
    const saved = await chrome.storage.local.get(["previewOpen", "previewWidth", "previewZoom"]);
    state.preview.open = saved.previewOpen === true;
    const maxWidth = Math.max(PREVIEW_MIN_WIDTH, window.innerWidth - PREVIEW_MAX_WIDTH_MARGIN);
    state.preview.width = clampNumber(saved.previewWidth, PREVIEW_MIN_WIDTH, maxWidth, PREVIEW_DEFAULT_WIDTH);
    state.preview.zoom = clampNumber(saved.previewZoom, PREVIEW_MIN_ZOOM, PREVIEW_MAX_ZOOM, PREVIEW_DEFAULT_ZOOM);
  } catch {
    // Use defaults on storage failure
  }
  applyPreviewLayout();
  setPreviewZoom(state.preview.zoom, false);
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(min, Math.min(max, number));
}

async function loadBookmarks() {
  let tree;
  try {
    tree = await chrome.bookmarks.getTree();
  } catch (err) {
    showMessageToast("Failed to load bookmarks.");
    return;
  }

  state.tree = tree;
  state.nodesById = new Map();
  state.folders = [];
  walk(tree, null, 0);

  let saved = {};
  try {
    saved = await chrome.storage.local.get(["selectedFolderId"]);
  } catch {
    // Proceed with no saved selection
  }

  const firstFolder = state.folders.find(folder => folder.id !== "0") || state.folders[0];
  const savedIsValid = saved.selectedFolderId && state.nodesById.has(saved.selectedFolderId) && isFolder(state.nodesById.get(saved.selectedFolderId));
  const currentIsValid = state.selectedFolderId && state.nodesById.has(state.selectedFolderId) && isFolder(state.nodesById.get(state.selectedFolderId));
  state.selectedFolderId = currentIsValid ? state.selectedFolderId : savedIsValid ? saved.selectedFolderId : firstFolder?.id || "0";
  syncFolderHistoryAfterLoad();

  removeMissingSelections();
  removeMissingClipboardItems();
  renderFolders();
  renderContent();
}

function walk(nodes, parentId, depth) {
  for (const node of nodes) {
    node.parentId = node.parentId || parentId;
    node.depth = depth;
    state.nodesById.set(node.id, node);

    if (isFolder(node)) {
      state.folders.push(node);
      if (node.children) {
        walk(node.children, node.id, depth + 1);
      }
    }
  }
}

function isFolder(node) {
  return !!node && !node.url;
}

function parseBookmarkUrl(url) {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

function isWebBookmarkUrl(url) {
  const parsed = parseBookmarkUrl(url);
  return parsed?.protocol === "http:" || parsed?.protocol === "https:";
}

function isOpenableBookmarkUrl(url) {
  const parsed = parseBookmarkUrl(url);
  return !!parsed && ["http:", "https:", "file:", "ftp:"].includes(parsed.protocol);
}

function isMacPlatform() {
  return /Mac|iPhone|iPad|iPod/.test(navigator.platform || "");
}

function isPrimaryModifier(event) {
  return isMacPlatform() ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
}

function shortcutKey(event) {
  return String(event.key || "").toLowerCase();
}

function isCopyShortcut(event) {
  return isPrimaryModifier(event) && !event.shiftKey && !event.altKey && shortcutKey(event) === "c";
}

function isPasteShortcut(event) {
  return isPrimaryModifier(event) && !event.shiftKey && !event.altKey && shortcutKey(event) === "v";
}

function isCutShortcut(event) {
  return isPrimaryModifier(event) && !event.shiftKey && !event.altKey && shortcutKey(event) === "x";
}

function isSelectAllShortcut(event) {
  return isPrimaryModifier(event) && !event.shiftKey && !event.altKey && shortcutKey(event) === "a";
}

function isUndoShortcut(event) {
  return isPrimaryModifier(event) && !event.shiftKey && !event.altKey && shortcutKey(event) === "z";
}

function isRedoShortcut(event) {
  const key = shortcutKey(event);
  if (isMacPlatform()) return event.metaKey && event.shiftKey && !event.ctrlKey && !event.altKey && key === "z";
  return event.ctrlKey && !event.metaKey && !event.altKey && ((!event.shiftKey && key === "y") || (event.shiftKey && key === "z"));
}

function isSearchShortcut(event) {
  return isPrimaryModifier(event) && !event.shiftKey && !event.altKey && shortcutKey(event) === "f";
}

function isPreviewShortcut(event) {
  return isPrimaryModifier(event) && event.shiftKey && !event.altKey && shortcutKey(event) === "p";
}

function isDeleteShortcut(event) {
  return event.key === "Delete" || (isMacPlatform() && event.key === "Backspace");
}

function getShortcutLabel(action) {
  const mac = isMacPlatform();
  const labels = {
    copy: mac ? "⌘C" : "Ctrl+C",
    paste: mac ? "⌘V" : "Ctrl+V",
    cut: mac ? "⌘X" : "Ctrl+X",
    selectAll: mac ? "⌘A" : "Ctrl+A",
    undo: mac ? "⌘Z" : "Ctrl+Z",
    redo: mac ? "⇧⌘Z" : "Ctrl+Y",
    search: mac ? "⌘F" : "Ctrl+F",
    delete: mac ? "Delete / ⌫" : "Delete",
    save: "Enter",
    cancel: "Escape"
  };
  return labels[action] || "";
}

function sortDebug(step, data = {}, level = "log") {
  if (!SORT_DEBUG) return;
  const payload = { step, ...data };
  if (level === "error") {
    console.error("[SORT]", payload);
    return;
  }
  if (level === "warn") {
    console.warn("[SORT]", payload);
    return;
  }
  console.log("[SORT]", payload);
}

function canModifyNode(node) {
  return node && node.id !== "0" && !node.unmodifiable;
}

function getModifiableSelections() {
  return [...state.selectedRowIds]
    .map(id => state.nodesById.get(id))
    .filter(canModifyNode);
}

function getDeleteShortcutSelections() {
  const selections = getModifiableSelections();
  if (selections.length > 0) return selections;

  if (state.selectionScope === "folders" || document.activeElement === elements.folderTree || elements.folderTree.contains(document.activeElement)) {
    const folder = state.nodesById.get(state.selectedFolderId);
    return canModifyNode(folder) ? [folder] : [];
  }

  return [];
}

function getFolderHistoryState(folderId = state.selectedFolderId) {
  return {
    bookmarkManagerFolderHistory: true,
    folderId
  };
}

function replaceBrowserFolderHistoryState(folderId = state.selectedFolderId) {
  try {
    window.history.replaceState(getFolderHistoryState(folderId), "");
  } catch {
    // Browser history integration is best-effort.
  }
}

function pushBrowserFolderHistoryState(folderId) {
  try {
    window.history.pushState(getFolderHistoryState(folderId), "");
  } catch {
    // Browser history integration is best-effort.
  }
}

function syncFolderHistoryAfterLoad() {
  state.folderHistory.entries = state.folderHistory.entries.filter(id => state.nodesById.has(id) && isFolder(state.nodesById.get(id)));
  const selectedIndex = state.folderHistory.entries.indexOf(state.selectedFolderId);

  if (selectedIndex !== -1) {
    state.folderHistory.index = selectedIndex;
    replaceBrowserFolderHistoryState();
    return;
  }

  if (state.selectedFolderId) {
    state.folderHistory.entries.push(state.selectedFolderId);
    state.folderHistory.index = state.folderHistory.entries.length - 1;
    replaceBrowserFolderHistoryState();
    return;
  }

  state.folderHistory.index = state.folderHistory.entries.length - 1;
}

function pushFolderHistory(folderId) {
  if (!folderId) return;
  const currentId = state.folderHistory.entries[state.folderHistory.index];
  if (currentId === folderId) {
    replaceBrowserFolderHistoryState(folderId);
    return;
  }

  if (state.folderHistory.index < state.folderHistory.entries.length - 1) {
    state.folderHistory.entries = state.folderHistory.entries.slice(0, state.folderHistory.index + 1);
  }

  state.folderHistory.entries.push(folderId);
  state.folderHistory.index = state.folderHistory.entries.length - 1;
  pushBrowserFolderHistoryState(folderId);
}

function replaceCurrentFolderHistory(folderId) {
  if (!folderId) return;
  if (state.folderHistory.index === -1) {
    state.folderHistory.entries = [folderId];
    state.folderHistory.index = 0;
  } else {
    state.folderHistory.entries[state.folderHistory.index] = folderId;
  }
  replaceBrowserFolderHistoryState(folderId);
}

async function activateFolder(folderId, options = {}) {
  const folder = state.nodesById.get(folderId);
  if (!folder || !isFolder(folder)) return false;

  const {
    pushHistory = true,
    clearSearch = false,
    clearSelection = true,
    focusContent = false,
    showPreviewPlaceholder = true
  } = options;

  state.selectedFolderId = folder.id;
  if (clearSelection) clearRowSelection();
  state.selectionScope = "folders";
  if (clearSearch) {
    elements.searchInput.value = "";
    state.searchText = "";
  }
  await chrome.storage.local.set({ selectedFolderId: folder.id });
  if (pushHistory) pushFolderHistory(folder.id);
  renderFolders();
  renderContent();
  if (state.preview.open && showPreviewPlaceholder) showPreviewMessage("Pick a bookmark to preview it.");
  if (focusContent) elements.contentList.focus();
  return true;
}

async function navigateFolderHistory(direction) {
  if (!document.hasFocus()) return false;
  const nextIndex = state.folderHistory.index + direction;
  if (nextIndex < 0 || nextIndex >= state.folderHistory.entries.length) return false;

  const folderId = state.folderHistory.entries[nextIndex];
  if (!state.nodesById.has(folderId)) {
    syncFolderHistoryAfterLoad();
    return navigateFolderHistory(direction);
  }

  state.folderHistory.index = nextIndex;
  await activateFolder(folderId, {
    pushHistory: false,
    clearSelection: true,
    focusContent: false
  });
  replaceBrowserFolderHistoryState(folderId);
  return true;
}

async function handleFolderHistoryPopState(event) {
  if (!document.hasFocus()) return;
  if (Date.now() < state.folderHistory.suppressPopStateUntil) {
    replaceBrowserFolderHistoryState();
    return;
  }
  const folderId = event.state?.bookmarkManagerFolderHistory ? event.state.folderId : null;
  if (!folderId || !state.nodesById.has(folderId)) {
    replaceBrowserFolderHistoryState();
    return;
  }

  const index = state.folderHistory.entries.indexOf(folderId);
  if (index !== -1) state.folderHistory.index = index;
  await activateFolder(folderId, {
    pushHistory: false,
    clearSelection: true,
    focusContent: false
  });
}

function shouldHandleFolderHistoryMouseEvent(event) {
  return document.hasFocus() && (event.button === 3 || event.button === 4);
}

function handleFolderHistoryMouseNavigation(event) {
  if (!shouldHandleFolderHistoryMouseEvent(event)) return;
  event.preventDefault();
  event.stopPropagation();

  if (event.type === "mouseup") {
    state.folderHistory.handledMouseButton = null;
    return;
  }

  if (event.type === "auxclick" && state.folderHistory.handledMouseButton === event.button) return;
  if (event.type === "auxclick" && Date.now() - state.folderHistory.lastMouseNavigationAt < 500) return;

  state.folderHistory.handledMouseButton = event.button;
  state.folderHistory.lastMouseNavigationAt = Date.now();
  state.folderHistory.suppressPopStateUntil = Date.now() + 700;
  navigateFolderHistory(event.button === 3 ? -1 : 1).catch(() => {});
}

function clearRowSelection() {
  state.selectedRowIds.clear();
  state.anchorRowId = null;
  state.selectionScope = null;
}

function removeMissingSelections() {
  for (const id of [...state.selectedRowIds]) {
    if (!state.nodesById.has(id)) state.selectedRowIds.delete(id);
  }
  if (state.anchorRowId && !state.nodesById.has(state.anchorRowId)) state.anchorRowId = null;
}

function removeMissingClipboardItems() {
  if (!state.clipboard) return;
  if (state.clipboard.mode === "copy") return;
  state.clipboard.ids = state.clipboard.ids.filter(id => state.nodesById.has(id) && canModifyNode(state.nodesById.get(id)));
  if (state.clipboard.ids.length === 0) state.clipboard = null;
}

async function toggleFolderCollapsed(folderId) {
  const isCurrentlyCollapsed = state.collapsedFolderIds.has(folderId);

  if (isCurrentlyCollapsed) {
    state.collapsedFolderIds.delete(folderId);
  } else {
    state.collapsedFolderIds.add(folderId);
    if (state.selectedFolderId !== folderId && isDescendant(state.selectedFolderId, folderId)) {
      state.selectedFolderId = folderId;
      clearRowSelection();
      state.selectionScope = "folders";
      if (state.preview.open) showPreviewMessage("Pick a bookmark to preview it.");
      replaceCurrentFolderHistory(folderId);
      await chrome.storage.local.set({ selectedFolderId: folderId });
    }
  }
  chrome.storage.local.set({ collapsedFolderIds: [...state.collapsedFolderIds] }).catch(() => {});
  renderFolders();
  renderContent();
}

function ensureSelectedFolderVisible() {
  const node = state.nodesById.get(state.selectedFolderId);
  if (!node) return;
  if (state.collapsedFolderIds.has(node.id)) return;
  let parentId = node.parentId;
  let changed = false;
  while (parentId && parentId !== "0") {
    if (state.collapsedFolderIds.has(parentId)) {
      state.collapsedFolderIds.delete(parentId);
      changed = true;
    }
    parentId = state.nodesById.get(parentId)?.parentId;
  }
  if (changed) {
    chrome.storage.local.set({ collapsedFolderIds: [...state.collapsedFolderIds] }).catch(() => {});
  }
}

function renderFolders() {
  ensureSelectedFolderVisible();
  clearDndRegistrations("folders");
  elements.folderTree.innerHTML = "";
  const root = state.tree[0];
  if (!root || !root.children) return;

  for (const child of root.children) {
    renderFolderRow(child, 0);
  }
}

function renderFolderRow(folder, depth) {
  const row = document.createElement("div");
  row.className = "folder-row" + (folder.id === state.selectedFolderId ? " active-folder" : "") + (state.selectedRowIds.has(folder.id) ? " selected" : "");
  row.style.setProperty("--depth", depth);
  row.dataset.id = folder.id;
  row.dataset.dndSource = "folders";

  if (state.inlineEdit?.id === folder.id && state.inlineEdit.field === "title") {
    renderInlineEditFolderRow(row, folder, depth);
    elements.folderTree.append(row);
    if (!state.collapsedFolderIds.has(folder.id)) {
      for (const child of folder.children || []) {
        if (isFolder(child)) renderFolderRow(child, depth + 1);
      }
    }
    return;
  }

  const hasFolders = (folder.children || []).some(isFolder);
  const isCollapsed = state.collapsedFolderIds.has(folder.id);

  const twisty = document.createElement("span");
  twisty.className = "twisty" + (hasFolders ? " twisty-expandable" : "");
  twisty.classList.toggle("twisty-open", hasFolders && !isCollapsed);
  twisty.setAttribute("aria-hidden", "true");
  twisty.textContent = hasFolders ? "▶" : "";
  if (hasFolders) {
    twisty.addEventListener("click", async event => {
      event.stopPropagation();
      await toggleFolderCollapsed(folder.id);
    });
  }

  const icon = document.createElement("span");
  icon.className = "icon";
  icon.textContent = "📁";

  const title = document.createElement("span");
  title.className = "folder-title";
  title.textContent = folder.title || getDefaultFolderName(folder);
  title.dataset.inlineField = "title";
  title.title = "Double-click to edit";
  title.addEventListener("mousedown", event => {
    if (event.detail < 2) return;
    event.preventDefault();
    event.stopPropagation();
    startInlineEdit(folder.id, "title", "folders");
  });

  row.append(twisty, icon, title);
  row.addEventListener("click", async event => {
    if (event.target.closest(".inline-edit-control")) return;
    if (state.suppressNextClick) {
      event.preventDefault();
      state.suppressNextClick = false;
      return;
    }
    await activateFolder(folder.id, { focusContent: true });
  });

  row.addEventListener("dblclick", event => {
    const editable = event.target.closest("[data-inline-field]");
    if (!editable) return;
    event.preventDefault();
    event.stopPropagation();
    startInlineEdit(folder.id, "title", "folders");
  });

  row.addEventListener("contextmenu", async event => {
    if (event.target.closest(".inline-edit-control")) return;
    event.preventDefault();
    if (!state.selectedRowIds.has(folder.id)) {
      clearRowSelection();
      state.selectedRowIds.add(folder.id);
      state.anchorRowId = folder.id;
    }
    await activateFolder(folder.id, { pushHistory: false, clearSelection: false, showPreviewPlaceholder: false });
    showContextMenu(event.clientX, event.clientY, getFolderContextItems(folder));
  });

  elements.folderTree.append(row);
  registerDndRow(row, folder, "folders", getFolderSiblingIndex(folder));

  if (!isCollapsed) {
    for (const child of folder.children || []) {
      if (isFolder(child)) {
        renderFolderRow(child, depth + 1);
      }
    }
  }
}

function getDefaultFolderName(folder) {
  if (folder.id === "0") return "Bookmarks";
  if (folder.id === "1") return "Bookmarks bar";
  if (folder.id === "2") return "Other bookmarks";
  if (folder.id === "3") return "Mobile bookmarks";
  return "Untitled folder";
}


function applyPreviewLayout() {
  const maxWidth = Math.max(PREVIEW_MIN_WIDTH, window.innerWidth - PREVIEW_MAX_WIDTH_MARGIN);
  state.preview.width = clampNumber(state.preview.width, PREVIEW_MIN_WIDTH, maxWidth, PREVIEW_DEFAULT_WIDTH);
  elements.appShell.style.setProperty("--preview-width", `${state.preview.width}px`);
  elements.appShell.classList.toggle("preview-open", state.preview.open);
  elements.previewPane.hidden = !state.preview.open;
  elements.previewResizer.hidden = !state.preview.open;
  elements.previewToggleButton.classList.toggle("active", state.preview.open);
  elements.previewToggleButton.textContent = state.preview.open ? "Hide preview" : "Preview";
  elements.previewToggleButton.title = state.preview.open ? "Hide preview panel" : "Show preview panel";
  applyPreviewZoom();
}

async function setPreviewOpen(open) {
  state.preview.open = !!open;
  if (!state.preview.open) {
    unloadPreview();
  } else {
    const node = getFocusedSelectionNode();
    if (node && !isFolder(node) && isWebBookmarkUrl(node.url)) {
      schedulePreview(node, { immediate: true });
    } else {
      showPreviewMessage("Pick a bookmark to preview it.");
    }
  }
  applyPreviewLayout();
  chrome.storage.local.set({ previewOpen: state.preview.open }).catch(() => {});
}

async function previewBookmarkNode(node) {
  if (!node || isFolder(node)) return;
  if (!isWebBookmarkUrl(node.url)) {
    if (state.preview.open) showFallbackPreview(node, null, "This bookmark type cannot be embedded in the preview panel.");
    return;
  }
  if (!state.preview.open) {
    state.preview.open = true;
    applyPreviewLayout();
    chrome.storage.local.set({ previewOpen: true }).catch(() => {});
  }
  schedulePreview(node, { immediate: true });
}

function schedulePreview(node, options = {}) {
  clearTimeout(state.preview.debounceTimer);
  state.preview.debounceTimer = null;
  if (!state.preview.open || isFolder(node) || !isWebBookmarkUrl(node.url)) return;

  if (options.immediate) {
    loadPreview(node, options);
    return;
  }

  state.preview.debounceTimer = window.setTimeout(() => {
    state.preview.debounceTimer = null;
    loadPreview(node, options);
  }, PREVIEW_SELECTION_DEBOUNCE_MS);
}

function loadPreview(node, options = {}) {
  if (!state.preview.open || isFolder(node) || !isWebBookmarkUrl(node.url)) return;
  if (!options.force && state.preview.currentNodeId === node.id && state.preview.currentUrl === node.url && (elements.previewFrame.src || !elements.previewViewport.hidden)) return;

  let parsedUrl;
  try {
    parsedUrl = new URL(node.url);
  } catch {
    state.preview.loadToken += 1;
    state.preview.currentNodeId = node.id;
    state.preview.currentUrl = node.url;
    state.preview.currentTitle = getDisplayTitle(node);
    elements.previewTitle.textContent = state.preview.currentTitle;
    elements.previewFrame.removeAttribute("src");
    showFallbackPreview(node, null, "Cannot embed this bookmark because the URL is invalid.");
    return;
  }

  state.preview.loadToken += 1;
  const token = state.preview.loadToken;
  clearTimeout(state.preview.iframeTimer);

  state.preview.currentNodeId = node.id;
  state.preview.currentUrl = node.url;
  state.preview.currentTitle = getDisplayTitle(node);
  elements.previewTitle.textContent = state.preview.currentTitle;
  showFallbackPreview(node, parsedUrl, "Preview summary is ready. Trying embedded preview…");

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    setPreviewStatus(`Embedded preview is not available for "${parsedUrl.protocol}" URLs.`);
    return;
  }

  elements.previewViewport.hidden = true;
  elements.previewFrame.removeAttribute("src");
  state.preview.iframeTimer = window.setTimeout(() => {
    if (token !== state.preview.loadToken || !state.preview.open) return;
    elements.previewViewport.hidden = true;
    setPreviewStatus("Embedded preview is blocked or unavailable. Use Open to view this bookmark in a normal tab.");
  }, PREVIEW_IFRAME_TIMEOUT_MS);

  elements.previewFrame.src = node.url;
  applyPreviewZoom();
}

function unloadPreview() {
  clearTimeout(state.preview.debounceTimer);
  clearTimeout(state.preview.iframeTimer);
  state.preview.debounceTimer = null;
  state.preview.iframeTimer = null;
  state.preview.loadToken += 1;
  state.preview.currentUrl = "";
  state.preview.currentTitle = "";
  state.preview.currentNodeId = null;
  elements.previewTitle.textContent = "Preview";
  elements.previewFrame.removeAttribute("src");
  elements.previewViewport.hidden = true;
  elements.previewFallback.hidden = true;
  showPreviewMessage("Preview is hidden. Pages will not load while this panel is closed.");
}

function showPreviewMessage(message) {
  clearTimeout(state.preview.debounceTimer);
  clearTimeout(state.preview.iframeTimer);
  state.preview.debounceTimer = null;
  state.preview.iframeTimer = null;
  state.preview.loadToken += 1;
  state.preview.currentUrl = "";
  state.preview.currentTitle = "";
  state.preview.currentNodeId = null;
  elements.previewFrame.removeAttribute("src");
  elements.previewViewport.hidden = true;
  elements.previewFallback.hidden = true;
  elements.previewTitle.textContent = "Preview";
  setPreviewStatus(message);
}

function setPreviewStatus(message) {
  elements.previewStatus.hidden = !message;
  elements.previewStatus.textContent = message || "";
}

function showFallbackPreview(node, parsedUrl, statusMessage) {
  const title = getDisplayTitle(node);
  const domain = parsedUrl?.hostname || "Unknown domain";
  elements.previewFallbackTitle.textContent = title;
  elements.previewFallbackDomain.textContent = domain;
  elements.previewFallbackUrl.textContent = node.url || "";
  const faviconUrl = getFaviconUrl(node.url);
  elements.previewFavicon.hidden = !faviconUrl;
  if (faviconUrl) elements.previewFavicon.src = faviconUrl;
  else elements.previewFavicon.removeAttribute("src");
  elements.previewFallback.hidden = false;
  elements.previewViewport.hidden = true;
  setPreviewStatus(statusMessage);
}

function getFaviconUrl(url) {
  if (!isWebBookmarkUrl(url)) return "";
  return `${chrome.runtime.getURL("/_favicon/")}?pageUrl=${encodeURIComponent(url)}&size=16`;
}

function createBookmarkFavicon(bookmark) {
  const icon = document.createElement("span");
  icon.className = "icon bookmark-favicon";
  const fallback = document.createElement("span");
  fallback.className = "bookmark-favicon-fallback";
  fallback.textContent = "▣";
  icon.append(fallback);
  if (isOpenableBookmarkUrl(bookmark.url)) {
    icon.addEventListener("mousedown", event => {
      if (event.detail < 2) return;
      event.preventDefault();
      event.stopPropagation();
      if (isOpenableBookmarkUrl(bookmark.url)) chrome.tabs.create({ url: bookmark.url }).catch(() => {});
    });
  }
  const faviconUrl = getFaviconUrl(bookmark.url);
  if (!faviconUrl || state.failedFavicons.has(bookmark.url)) return icon;

  const image = document.createElement("img");
  image.src = faviconUrl;
  image.alt = "";
  image.className = "bookmark-favicon-image loading";
  image.loading = "eager";
  image.decoding = "async";
  icon.append(image);
  image.addEventListener("load", () => {
    fallback.hidden = true;
    image.classList.remove("loading");
  }, { once: true });
  image.addEventListener("error", () => {
    state.failedFavicons.add(bookmark.url);
    fallback.hidden = false;
    image.classList.add("loading");
  }, { once: true });
  return icon;
}

function handlePreviewFrameLoad() {
  if (!state.preview.open || !state.preview.currentUrl) return;
  clearTimeout(state.preview.iframeTimer);
  state.preview.iframeTimer = null;
  elements.previewViewport.hidden = false;
  setPreviewStatus("");
}

function setPreviewZoom(zoom, persist = true) {
  state.preview.zoom = clampNumber(zoom, PREVIEW_MIN_ZOOM, PREVIEW_MAX_ZOOM, PREVIEW_DEFAULT_ZOOM);
  applyPreviewZoom();
  if (persist) chrome.storage.local.set({ previewZoom: state.preview.zoom }).catch(() => {});
}

function fitPreviewToPanel() {
  if (!state.preview.open) return;
  const width = Math.max(1, elements.previewViewport.clientWidth || elements.previewPane.clientWidth);
  setPreviewZoom(Math.min(1, width / PREVIEW_FIT_BASE_WIDTH));
}

function applyPreviewZoom() {
  const zoom = state.preview.zoom;
  elements.previewZoomLabel.textContent = `${Math.round(zoom * 100)}%`;
  elements.previewFrame.style.transform = `scale(${zoom})`;
  elements.previewFrame.style.width = `${100 / zoom}%`;
  elements.previewFrame.style.height = `${100 / zoom}%`;
}

function reloadPreview() {
  if (!state.preview.open || !state.preview.currentUrl) return;
  const node = state.preview.currentNodeId ? state.nodesById.get(state.preview.currentNodeId) : null;
  if (node && !isFolder(node)) {
    loadPreview(node, { force: true });
    return;
  }
  const url = state.preview.currentUrl;
  elements.previewFrame.removeAttribute("src");
  window.setTimeout(() => {
    elements.previewFrame.src = url;
  }, PREVIEW_RELOAD_DELAY_MS);
}

function openPreviewInTab() {
  if (isOpenableBookmarkUrl(state.preview.currentUrl)) chrome.tabs.create({ url: state.preview.currentUrl }).catch(() => {});
}

function startPreviewResize(event) {
  event.preventDefault();
  state.preview.resizing = {
    startX: event.clientX,
    startWidth: state.preview.width
  };
  document.body.classList.add("is-resizing-preview");
  document.addEventListener("mousemove", handlePreviewResize);
  document.addEventListener("mouseup", endPreviewResize, { once: true });
}

function handlePreviewResize(event) {
  if (!state.preview.resizing) return;
  const delta = state.preview.resizing.startX - event.clientX;
  const maxWidth = Math.max(PREVIEW_MIN_WIDTH, window.innerWidth - PREVIEW_MAX_WIDTH_MARGIN);
  state.preview.width = clampNumber(state.preview.resizing.startWidth + delta, PREVIEW_MIN_WIDTH, maxWidth, PREVIEW_DEFAULT_WIDTH);
  applyPreviewLayout();
}

function endPreviewResize() {
  if (!state.preview.resizing) return;
  state.preview.resizing = null;
  document.body.classList.remove("is-resizing-preview");
  document.removeEventListener("mousemove", handlePreviewResize);
  chrome.storage.local.set({ previewWidth: state.preview.width }).catch(() => {});
}

function renderContent() {
  clearDndRegistrations("content");
  elements.contentList.innerHTML = "";
  const folder = state.nodesById.get(state.selectedFolderId);
  elements.currentFolderName.textContent = folder ? getDisplayTitle(folder) : "";
  elements.sortButton.disabled = !!state.inlineEdit || !!state.drag || !!state.aiOrganize?.applying || !!state.searchText || !folder || (folder.children || []).length < 2;

  if (!folder) return;

  const sorted = state.searchText ? searchAllBookmarks() : folder.children || [];

  state.visibleItems = sorted;
  elements.emptyState.hidden = sorted.length > 0;
  renderSelectionCount();

  for (const item of sorted) {
    renderContentRow(item);
  }
}

function renderSelectionCount() {
  const count = state.selectedRowIds.size;
  elements.selectionCount.hidden = count === 0;
  elements.selectionCount.textContent = count === 1 ? "1 selected" : `${count} selected`;
}

function selectAllVisibleItems() {
  state.selectedRowIds = new Set(state.visibleItems.map(item => item.id));
  state.anchorRowId = state.visibleItems[0]?.id || null;
  state.selectionScope = "content";
  renderContent();
}

function searchAllBookmarks() {
  const results = [];
  const term = state.searchText;
  for (const node of state.nodesById.values()) {
    if (node.id === "0") continue;
    const title = (node.title || "").toLowerCase();
    const url = (node.url || "").toLowerCase();
    if (title.includes(term) || url.includes(term)) {
      results.push(node);
    }
  }
  return results;
}

function renderContentRow(item) {
  const row = document.createElement("div");
  row.className = "content-row" + (isFolder(item) ? " folder-item" : "") + (state.selectedRowIds.has(item.id) ? " selected" : "") + (isCutNode(item.id) ? " cut" : "");
  row.dataset.id = item.id;
  row.dataset.dndSource = "content";
  row.tabIndex = -1;

  if (state.inlineEdit?.id === item.id) {
    renderInlineEditRow(row, item, state.inlineEdit.field);
    elements.contentList.append(row);
    return;
  }

  const icon = isFolder(item) ? document.createElement("span") : createBookmarkFavicon(item);
  if (isFolder(item)) {
    icon.className = "icon";
    icon.textContent = "📁";
    icon.title = "Double-click to open folder";
    icon.addEventListener("mousedown", event => {
      if (event.detail < 2) return;
      event.preventDefault();
      event.stopPropagation();
    });
    icon.addEventListener("dblclick", async event => {
      event.preventDefault();
      event.stopPropagation();
      selectRow(item.id);
      await activateFolder(item.id, { clearSearch: true, clearSelection: false, focusContent: true });
    });
  }

  const title = document.createElement("span");
  title.className = isFolder(item) ? "folder-title" : "bookmark-title";
  title.textContent = getDisplayTitle(item);
  title.dataset.inlineField = "title";
  title.title = "Double-click to edit";
  title.addEventListener("mousedown", event => {
    if (event.detail < 2) return;
    event.preventDefault();
    event.stopPropagation();
    startInlineEdit(item.id, "title", "content");
  });

  row.append(icon, title);

  if (!isFolder(item)) {
    const url = document.createElement("span");
    url.className = "bookmark-url";
    url.textContent = item.url;
    url.dataset.inlineField = "url";
    url.title = "Double-click to edit";
    url.addEventListener("mousedown", event => {
      if (event.detail < 2) return;
      event.preventDefault();
      event.stopPropagation();
      startInlineEdit(item.id, "url", "content");
    });
    row.append(url);
  }

  row.addEventListener("click", event => {
    if (event.target.closest(".inline-edit-control")) return;
    if (state.suppressNextClick) {
      event.preventDefault();
      state.suppressNextClick = false;
      return;
    }
    selectRow(item.id, {
      shiftKey: event.shiftKey,
      toggleKey: event.ctrlKey || event.metaKey
    });
    renderContent();
    if (!isFolder(item)) schedulePreview(item);
    else if (state.preview.open) showPreviewMessage("Pick a bookmark to preview it.");
    elements.contentList.focus();
  });

  row.addEventListener("dblclick", async event => {
    event.preventDefault();
    event.stopPropagation();
    const favicon = event.target.closest(".bookmark-favicon");
    if (favicon && !isFolder(item)) {
      if (isOpenableBookmarkUrl(item.url)) chrome.tabs.create({ url: item.url }).catch(() => {});
      return;
    }
    const editable = event.target.closest("[data-inline-field]");
    if (editable) {
      startInlineEdit(item.id, editable.dataset.inlineField, "content");
      return;
    }
  });

  row.addEventListener("contextmenu", event => {
    if (event.target.closest(".inline-edit-control")) return;
    event.preventDefault();
    if (!state.selectedRowIds.has(item.id)) {
      clearRowSelection();
      state.selectedRowIds.add(item.id);
      state.anchorRowId = item.id;
      state.selectionScope = "content";
      renderContent();
    }

    showContextMenu(event.clientX, event.clientY, isFolder(item) ? getFolderContextItems(item) : getBookmarkContextItems(item));
  });

  elements.contentList.append(row);
  registerDndRow(row, item, "content", state.visibleItems.findIndex(visibleItem => visibleItem.id === item.id));
}

function renderInlineEditFolderRow(row, folder, depth) {
  row.classList.add("inline-editing");
  row.style.setProperty("--depth", depth);
  const spacer = document.createElement("span");
  spacer.className = "twisty";
  const icon = document.createElement("span");
  icon.className = "icon";
  icon.textContent = "📁";
  const editor = createInlineEditControl(folder, "title");
  row.append(spacer, icon, editor);
  requestInlineEditFocus(editor);
}

function renderInlineEditRow(row, item, field) {
  row.classList.add("inline-editing");
  const icon = isFolder(item) ? document.createElement("span") : createBookmarkFavicon(item);
  if (isFolder(item)) {
    icon.className = "icon";
    icon.textContent = "📁";
  }
  const title = field === "title"
    ? createInlineEditControl(item, "title")
    : createInlineDisplayText("bookmark-title", getDisplayTitle(item));
  row.append(icon, title);
  if (!isFolder(item)) {
    const url = field === "url"
      ? createInlineEditControl(item, "url")
      : createInlineDisplayText("bookmark-url", item.url || "");
    row.append(url);
  }
  requestInlineEditFocus(row);
}

function createInlineDisplayText(className, text) {
  const span = document.createElement("span");
  span.className = className;
  span.textContent = text;
  return span;
}

function createInlineEditControl(node, field) {
  const wrapper = document.createElement("span");
  wrapper.className = `inline-edit-control inline-edit-${field}`;
  const input = document.createElement("input");
  input.className = "inline-edit-input";
  input.type = field === "url" ? "url" : "text";
  input.value = field === "url" ? node.url || "" : getDisplayTitle(node);
  input.addEventListener("keydown", event => {
    event.stopPropagation();
    if (event.key === "Enter") {
      event.preventDefault();
      saveInlineEdit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancelInlineEdit();
    }
  });
  input.addEventListener("click", event => event.stopPropagation());
  input.addEventListener("dblclick", event => event.stopPropagation());
  input.addEventListener("mousedown", event => event.stopPropagation());

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.className = "inline-edit-save";
  saveButton.textContent = "✓";
  saveButton.title = "Save";
  saveButton.addEventListener("mousedown", event => event.preventDefault());
  saveButton.addEventListener("click", event => {
    event.stopPropagation();
    saveInlineEdit();
  });
  wrapper.append(input, saveButton);
  return wrapper;
}

function requestInlineEditFocus(container) {
  requestAnimationFrame(() => {
    const input = container.querySelector?.(".inline-edit-input") || document.querySelector(".inline-edit-input");
    if (!input) return;
    input.focus();
    input.select();
  });
}

function startInlineEdit(id, field, source = "content") {
  const node = state.nodesById.get(id);
  if (!canModifyNode(node)) return;
  state.inlineEdit = { id, field, source, originalValue: field === "url" ? node.url || "" : getDisplayTitle(node) };
  state.selectedRowIds.clear();
  state.selectedRowIds.add(id);
  state.anchorRowId = id;
  state.selectionScope = source;
  if (source === "folders") renderFolders();
  else renderContent();
}

function cancelInlineEdit() {
  if (!state.inlineEdit) return;
  const source = state.inlineEdit.source;
  state.inlineEdit = null;
  if (source === "folders") renderFolders();
  else renderContent();
}

function normalizeEditedUrl(value) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z\d+.-]*:/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

async function saveInlineEdit() {
  if (!state.inlineEdit) return;
  const edit = state.inlineEdit;
  const node = state.nodesById.get(edit.id);
  const input = document.querySelector(".inline-edit-input");
  if (!node || !input) {
    cancelInlineEdit();
    return;
  }

  const rawValue = input.value;
  const updates = {};
  if (edit.field === "url") {
    const url = normalizeEditedUrl(rawValue);
    if (!url) {
      showMessageToast("URL cannot be blank.");
      input.focus();
      return;
    }
    try {
      new URL(url);
    } catch {
      showMessageToast("Enter a valid URL.");
      input.focus();
      return;
    }
    updates.url = url;
  } else {
    updates.title = rawValue.trim() || getDefaultFolderName(node) || "Untitled";
  }

  try {
    await chrome.bookmarks.update(node.id, updates);
    if (updates.url) state.failedFavicons.delete(edit.originalValue);
    const source = edit.source;
    state.inlineEdit = null;
    await loadBookmarks();
    if (source === "folders") renderFolders();
    else renderContent();
  } catch {
    showMessageToast("Edit failed. Changes were not saved.");
    cancelInlineEdit();
  }
}

function isCutNode(id) {
  return !!state.clipboard && state.clipboard.mode === "cut" && state.clipboard.ids.includes(id);
}

function toDndId(id) {
  return `${DND_ID_PREFIX}${id}`;
}

function fromDndId(id) {
  const value = String(id || "");
  return value.startsWith(DND_ID_PREFIX) ? value.slice(DND_ID_PREFIX.length) : null;
}

function clearDndRegistrations(source = null) {
  const remaining = [];
  for (const registration of state.dnd.registrations) {
    if (!source || registration.source === source) {
      registration.sortable.destroy();
    } else {
      remaining.push(registration);
    }
  }
  state.dnd.registrations = remaining;
}

function registerDndRow(row, node, source, index) {
  if (!state.dnd.manager || !canModifyNode(node)) return;

  const sortable = new Sortable({
    id: toDndId(node.id),
    index: Math.max(index, 0),
    group: "bookmark-manager",
    element: row,
    type: isFolder(node) ? "folder" : "bookmark",
    data: {
      nodeId: node.id,
      itemType: isFolder(node) ? "folder" : "bookmark",
      source,
      parentId: node.parentId || null
    }
  }, state.dnd.manager);

  row.setAttribute("aria-roledescription", "draggable bookmark manager item");
  state.dnd.registrations.push({ source, sortable });
}

function getFolderSiblingIndex(folder) {
  const parent = state.nodesById.get(folder.parentId);
  return (parent?.children || []).filter(isFolder).findIndex(child => child.id === folder.id);
}

function getVisibleRow(id, source = null) {
  const sourceSelector = source ? `[data-dnd-source="${source}"]` : "";
  return document.querySelector(`.folder-row[data-id="${CSS.escape(id)}"]${sourceSelector}, .content-row[data-id="${CSS.escape(id)}"]${sourceSelector}`);
}

function beginDndDrag(triggerId, source) {
  const dragSource = source === "folders" ? "folderTree" : "content";
  let nodes;

  if (dragSource === "content") {
    if (!state.selectedRowIds.has(triggerId)) {
      clearRowSelection();
      state.selectedRowIds.add(triggerId);
      state.anchorRowId = triggerId;
      setSelectedClassesForVisibleRows();
    }
    const visibleOrder = state.visibleItems.map(item => item.id);
    const selectedNodes = [...state.selectedRowIds]
      .map(id => state.nodesById.get(id))
      .filter(canModifyNode)
      .sort((a, b) => visibleOrder.indexOf(a.id) - visibleOrder.indexOf(b.id));
    nodes = getTopLevelMoveNodes(selectedNodes);
  } else {
    const node = state.nodesById.get(triggerId);
    nodes = canModifyNode(node) ? [node] : [];
  }

  if (nodes.length === 0) return false;

  state.drag = {
    ids: nodes.map(node => node.id),
    source: dragSource,
    overId: null,
    position: null,
    label: nodes.length === 1 ? getDisplayTitle(nodes[0]) : `${nodes.length} items`
  };

  hideMenus();
  return true;
}

function getDndCoordinates(event) {
  const nativeEvent = event.nativeEvent;
  if (nativeEvent && typeof nativeEvent.clientX === "number" && typeof nativeEvent.clientY === "number") {
    return { x: nativeEvent.clientX, y: nativeEvent.clientY };
  }
  const rect = event.operation?.shape?.current?.boundingRectangle;
  if (rect) return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  return state.dnd.latestCoordinates;
}

function getDndDropTarget(operation) {
  if (!state.drag) return null;

  const hovered = getHoveredContentListTarget();
  if (hovered) return hovered;

  const targetNodeId = fromDndId(operation.target?.id);
  if (targetNodeId) {
    const row = operation.target?.element || getVisibleRow(targetNodeId);
    const node = state.nodesById.get(targetNodeId);
    if (!row || !node) return null;
    const sourceData = operation.source?.data;
    const position = getDndDropPosition(row, node, sourceData?.source);
    return { id: targetNodeId, position, row, node };
  }

  return null;
}

function getDndDropPosition(row, target, source) {
  const coordinates = state.dnd.latestCoordinates;
  if (!coordinates) return isFolder(target) ? "inside" : "after";

  if (row.classList.contains("folder-row")) {
    let position = getRowDropPosition(coordinates.y, row, FOLDER_DROP_ZONE_TOP_RATIO, FOLDER_DROP_ZONE_BOTTOM_RATIO, "inside");
    const dragNodes = getDragNodes();
    const isOnlyBookmarks = dragNodes.length > 0 && dragNodes.every(node => !isFolder(node));
    if (isOnlyBookmarks) position = "inside";
    return position;
  }

  return getRowDropPosition(coordinates.y, row, DROP_ZONE_TOP_RATIO, DROP_ZONE_BOTTOM_RATIO, isFolder(target) ? "inside" : "after");
}

function getRowDropPosition(clientY, row, topRatio, bottomRatio, middlePosition) {
  const rect = row.getBoundingClientRect();
  const offset = clientY - rect.top;
  if (offset < rect.height * topRatio) return "before";
  if (offset > rect.height * bottomRatio) return "after";
  return middlePosition;
}

function getHoveredContentListTarget() {
  const coordinates = state.dnd.latestCoordinates;
  if (!coordinates) return null;

  const rect = elements.contentList.getBoundingClientRect();
  const isInsideContentList = coordinates.x >= rect.left && coordinates.x <= rect.right && coordinates.y >= rect.top && coordinates.y <= rect.bottom;
  if (!isInsideContentList) return null;

  const hoveredRow = document.elementFromPoint(coordinates.x, coordinates.y)?.closest?.(".content-row");
  if (hoveredRow) return null;

  const folder = state.nodesById.get(state.selectedFolderId);
  if (!folder) return null;
  return { id: folder.id, position: "inside", row: elements.contentList, node: folder };
}

function updateDndDropTarget(operation) {
  const target = getDndDropTarget(operation);
  clearDragIndicators(target?.row || null);

  if (!target) {
    clearDndAutoExpand();
    return;
  }

  const isValid = canDropOn(target.id, target.position);
  state.drag.overId = target.id;
  state.drag.position = target.position;

  if (target.row === elements.contentList) {
    elements.contentList.classList.toggle("drag-over-inside", isValid);
    elements.contentList.classList.toggle("drag-over-invalid", !isValid);
  } else {
    markDropTarget(target.row, target.position, isValid);
  }

  if (isValid && target.position === "inside" && isFolder(target.node)) {
    scheduleDndAutoExpand(target.node.id);
  } else {
    clearDndAutoExpand();
  }
}

function scheduleDndAutoExpand(folderId) {
  const folder = state.nodesById.get(folderId);
  const hasFolderChildren = (folder?.children || []).some(isFolder);
  if (!hasFolderChildren || !state.collapsedFolderIds.has(folderId)) {
    clearDndAutoExpand();
    return;
  }
  if (state.dnd.autoExpandFolderId === folderId) return;

  clearDndAutoExpand();
  state.dnd.autoExpandFolderId = folderId;
  state.dnd.autoExpandTimer = window.setTimeout(() => {
    state.collapsedFolderIds.delete(folderId);
    chrome.storage.local.set({ collapsedFolderIds: [...state.collapsedFolderIds] }).catch(() => {});
    renderFolders();
    state.dnd.autoExpandTimer = null;
    state.dnd.autoExpandFolderId = null;
  }, AUTO_EXPAND_DELAY_MS);
}

function clearDndAutoExpand() {
  if (state.dnd.autoExpandTimer) {
    clearTimeout(state.dnd.autoExpandTimer);
  }
  state.dnd.autoExpandTimer = null;
  state.dnd.autoExpandFolderId = null;
}

function getMarqueeRows(source) {
  const container = source === "folders" ? elements.folderTree : elements.contentList;
  const selector = source === "folders" ? ".folder-row" : ".content-row";
  return [...container.querySelectorAll(selector)];
}

function getMarqueeContainer(source) {
  return source === "folders" ? elements.folderTree : elements.contentList;
}

function setSelectedClassesForVisibleRows() {
  for (const row of document.querySelectorAll(".folder-row, .content-row")) {
    row.classList.toggle("selected", state.selectedRowIds.has(row.dataset.id));
  }
  renderSelectionCount();
}

function clearVisibleSelection() {
  if (state.selectedRowIds.size === 0 && !state.anchorRowId) return;
  dismissDeleteConfirm();
  clearRowSelection();
  setSelectedClassesForVisibleRows();
}

function isBlankSelectionClick(event) {
  if (event.button !== 0 && event.button !== undefined) return false;
  if (event.altKey || event.ctrlKey || event.metaKey) return false;
  if (state.suppressNextClick) return false;
  if (state.marquee || state.drag || document.body.classList.contains("is-dnd-dragging")) return false;
  if (event.target.closest("button, input, select, textarea, iframe, dialog, .dropdown-menu, .context-menu, .preview-pane, .preview-resizer")) return false;
  if (event.target.closest(".folder-row, .content-row, .drag-over-before, .drag-over-after, .drag-over-inside, .drop-folder-target, .drag-over-invalid")) return false;
  return !!event.target.closest(".folder-tree, .content-list, .empty-state");
}

function clearSelectionOnBlankClick(event) {
  if (!isBlankSelectionClick(event)) return;
  clearVisibleSelection();
}

function cancelMarqueeSelection() {
  if (!state.marquee) return;
  const marquee = state.marquee;
  document.removeEventListener("mousemove", updateMarqueeSelection, true);
  document.removeEventListener("mouseup", finishMarqueeSelection, true);
  document.removeEventListener("keydown", handleMarqueeCancelKey, true);
  window.removeEventListener("blur", cancelMarqueeSelection, true);
  if (state.marqueeFrame) {
    cancelAnimationFrame(state.marqueeFrame);
    state.marqueeFrame = null;
  }
  if (marquee.box) marquee.box.remove();
  document.body.classList.remove("is-marquee-selecting");
  state.selectedRowIds = marquee.originalSelection;
  state.anchorRowId = marquee.originalAnchorId;
  state.selectionScope = marquee.originalSelectionScope;
  state.marquee = null;
  setSelectedClassesForVisibleRows();
}

function handleMarqueeCancelKey(event) {
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    cancelMarqueeSelection();
  }
}

function startMarqueeSelection(event, source) {
  if (event.button !== 0) return;
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.target.closest("button, input, select, textarea, dialog, .dropdown-menu, .context-menu")) return;
  if (event.target.closest(".folder-row, .content-row")) return;

  const container = getMarqueeContainer(source);
  if (!container.contains(event.target)) return;

  hideMenus();
  container.focus();

  state.marquee = {
    source,
    startX: event.clientX,
    startY: event.clientY,
    currentX: event.clientX,
    currentY: event.clientY,
    hasMoved: false,
    keepExisting: event.shiftKey,
    originalSelection: event.shiftKey ? new Set(state.selectedRowIds) : new Set(),
    originalAnchorId: state.anchorRowId,
    originalSelectionScope: state.selectionScope,
    box: null
  };

  document.addEventListener("mousemove", updateMarqueeSelection, true);
  document.addEventListener("mouseup", finishMarqueeSelection, true);
  document.addEventListener("keydown", handleMarqueeCancelKey, true);
  window.addEventListener("blur", cancelMarqueeSelection, true);
}

function updateMarqueeSelection(event) {
  if (!state.marquee) return;

  const dx = Math.abs(event.clientX - state.marquee.startX);
  const dy = Math.abs(event.clientY - state.marquee.startY);
  if (!state.marquee.hasMoved && dx < MARQUEE_THRESHOLD_PX && dy < MARQUEE_THRESHOLD_PX) return;

  event.preventDefault();
  event.stopPropagation();

  state.marquee.currentX = event.clientX;
  state.marquee.currentY = event.clientY;

  if (!state.marquee.hasMoved) {
    state.marquee.hasMoved = true;
    document.body.classList.add("is-marquee-selecting");
    const box = document.createElement("div");
    box.className = "selection-box";
    document.body.append(box);
    state.marquee.box = box;
  }

  if (state.marqueeFrame) return;
  state.marqueeFrame = requestAnimationFrame(applyMarqueeSelection);
}

function applyMarqueeSelection() {
  state.marqueeFrame = null;
  if (!state.marquee || !state.marquee.hasMoved) return;

  const marquee = state.marquee;
  const left = Math.min(marquee.startX, marquee.currentX);
  const top = Math.min(marquee.startY, marquee.currentY);
  const right = Math.max(marquee.startX, marquee.currentX);
  const bottom = Math.max(marquee.startY, marquee.currentY);

  const box = marquee.box;
  box.style.left = `${left}px`;
  box.style.top = `${top}px`;
  box.style.width = `${right - left}px`;
  box.style.height = `${bottom - top}px`;

  const selectionRect = { left, top, right, bottom };
  const nextSelection = new Set(marquee.originalSelection);
  const intersectingIds = [];

  for (const row of getMarqueeRows(marquee.source)) {
    const id = row.dataset.id;
    const node = state.nodesById.get(id);
    if (!canModifyNode(node)) continue;

    const rect = row.getBoundingClientRect();
    const intersects = rect.left < selectionRect.right && rect.right > selectionRect.left && rect.top < selectionRect.bottom && rect.bottom > selectionRect.top;
    if (intersects) {
      nextSelection.add(id);
      intersectingIds.push(id);
    }
  }

  state.selectedRowIds = nextSelection;
  state.selectionScope = marquee.source;
  if (intersectingIds.length > 0) state.anchorRowId = intersectingIds[intersectingIds.length - 1];
  setSelectedClassesForVisibleRows();
}

function finishMarqueeSelection(event) {
  if (!state.marquee) return;
  const marquee = state.marquee;

  document.removeEventListener("mousemove", updateMarqueeSelection, true);
  document.removeEventListener("mouseup", finishMarqueeSelection, true);
  document.removeEventListener("keydown", handleMarqueeCancelKey, true);
  window.removeEventListener("blur", cancelMarqueeSelection, true);

  if (state.marqueeFrame) {
    cancelAnimationFrame(state.marqueeFrame);
    state.marqueeFrame = null;
    applyMarqueeSelection();
  }

  if (marquee.box) marquee.box.remove();
  document.body.classList.remove("is-marquee-selecting");
  state.marquee = null;

  if (marquee.hasMoved) {
    event.preventDefault();
    event.stopPropagation();
    state.suppressNextClick = true;
    setTimeout(() => {
      state.suppressNextClick = false;
    }, SUPPRESS_CLICK_DELAY_MS);
  } else {
    clearVisibleSelection();
  }
}


function getDragSelection(triggerId, source) {
  if (source === "content") {
    if (!state.selectedRowIds.has(triggerId)) {
      clearRowSelection();
      state.selectedRowIds.add(triggerId);
      state.anchorRowId = triggerId;
      renderContent();
    }
    const visibleOrder = state.visibleItems.map(item => item.id);
    const selectedNodes = [...state.selectedRowIds]
      .map(id => state.nodesById.get(id))
      .filter(canModifyNode)
      .sort((a, b) => visibleOrder.indexOf(a.id) - visibleOrder.indexOf(b.id));
    return getTopLevelMoveNodes(selectedNodes);
  }

  const node = state.nodesById.get(triggerId);
  return canModifyNode(node) ? [node] : [];
}

function clearDragIndicators(except = null) {
  document.querySelectorAll(".drag-over-before, .drag-over-after, .drag-over-inside, .drop-folder-target, .drag-over-invalid").forEach(row => {
    if (except && row === except) return;
    row.classList.remove("drag-over-before", "drag-over-after", "drag-over-inside", "drop-folder-target", "drag-over-invalid");
  });
}

function markDropTarget(row, position, isValid = true) {
  clearDragIndicators(row);
  row.classList.remove("drag-over-before", "drag-over-after", "drag-over-inside", "drop-folder-target", "drag-over-invalid");
  if (!isValid) {
    row.classList.add("drag-over-invalid");
    return;
  }
  row.classList.add(`drag-over-${position}`);
  if (position === "inside") row.classList.add("drop-folder-target");
}

function getDragNodes() {
  if (!state.drag) return [];
  return state.drag.ids.map(id => state.nodesById.get(id)).filter(canModifyNode);
}

function getDropParentAndIndex(targetId, position) {
  const target = state.nodesById.get(targetId);
  if (!target) return null;

  if (position === "inside") {
    if (!isFolder(target)) return null;
    return { parentId: target.id, index: null };
  }

  const parent = state.nodesById.get(target.parentId);
  if (!parent || !isFolder(parent)) return null;

  const draggedIds = new Set(getDragNodes().map(node => node.id));
  const siblings = (parent.children || []).filter(child => !draggedIds.has(child.id));
  const targetIndex = siblings.findIndex(child => child.id === target.id);
  if (targetIndex === -1) return null;

  return {
    parentId: parent.id,
    index: targetIndex + (position === "after" ? 1 : 0)
  };
}

function canDropOn(targetId, position) {
  const dragNodes = getDragNodes();
  if (dragNodes.length === 0) return false;

  const dropData = getDropParentAndIndex(targetId, position);
  if (!dropData) return false;
  if (position !== "inside" && dropData.parentId === "0") return false;

  for (const node of dragNodes) {
    if (node.id === targetId) return false;
    if (isFolder(node) && (dropData.parentId === node.id || isDescendant(dropData.parentId, node.id))) return false;
  }

  return true;
}

function canDropIntoFolder(folderId) {
  const folder = state.nodesById.get(folderId);
  if (!folder || !isFolder(folder)) return false;
  const dragNodes = getDragNodes();
  if (dragNodes.length === 0) return false;

  for (const node of dragNodes) {
    if (node.id === folderId) return false;
    if (isFolder(node) && isDescendant(folderId, node.id)) return false;
  }

  return dragNodes.some(node => node.parentId !== folderId);
}

async function moveDraggedItems(targetId, position) {
  const nodes = getTopLevelMoveNodes(getDragNodes());
  if (nodes.length === 0) return;

  const dropData = getDropParentAndIndex(targetId, position);
  if (!dropData) return;
  if (position !== "inside" && dropData.parentId === "0") return;

  const validNodes = nodes.filter(node => {
    if (!canModifyNode(node)) return false;
    if (node.id === targetId) return false;
    if (isFolder(node) && (dropData.parentId === node.id || isDescendant(dropData.parentId, node.id))) return false;
    return true;
  });

  if (validNodes.length === 0) return;

  const moves = validNodes.map(node => ({ id: node.id, parentId: node.parentId, index: node.index }));
  let insertIndex = dropData.index;

  try {
    for (const node of validNodes) {
      const moveData = { parentId: dropData.parentId };
      if (typeof insertIndex === "number") {
        moveData.index = insertIndex;
        insertIndex += 1;
      }
      await chrome.bookmarks.move(node.id, moveData);
    }
  } catch {
    showMessageToast("Move failed. Please try again.");
    await loadBookmarks();
    return;
  }

  state.undo = {
    type: "move",
    label: validNodes.length === 1 ? getDisplayTitle(validNodes[0]) : `${validNodes.length} items`,
    moves,
    selectedFolderId: state.selectedFolderId
  };

  state.drag = null;
  await loadBookmarks();
  showUndoToast(validNodes.length, "Moved");
}

function getPasteTargetFolder() {
  const selectedNodes = [...state.selectedRowIds].map(id => state.nodesById.get(id)).filter(Boolean);
  if (selectedNodes.length === 1 && isFolder(selectedNodes[0])) return selectedNodes[0];
  return state.nodesById.get(state.selectedFolderId);
}

function canPasteInto(folder) {
  if (!folder || !isFolder(folder) || !state.clipboard) return false;
  if (state.clipboard.mode === "copy") {
    return state.clipboard.snapshots.some(snapshot => {
      if (!snapshot || snapshot.id === folder.id) return false;
      if (!snapshot.url && isDescendant(folder.id, snapshot.id)) return false;
      return true;
    });
  }
  if (state.clipboard.mode !== "cut") return false;
  return state.clipboard.ids.some(id => {
    const node = state.nodesById.get(id);
    if (!canModifyNode(node)) return false;
    if (node.parentId === folder.id) return false;
    if (isFolder(node) && (node.id === folder.id || isDescendant(folder.id, node.id))) return false;
    return true;
  });
}

function selectRow(id, options = {}) {
  state.selectionScope = "content";
  const visibleIds = state.visibleItems.map(item => item.id);

  if (options.shiftKey && state.anchorRowId && visibleIds.includes(state.anchorRowId)) {
    const start = visibleIds.indexOf(state.anchorRowId);
    const end = visibleIds.indexOf(id);
    if (start !== -1 && end !== -1) {
      state.selectedRowIds.clear();
      const [from, to] = start < end ? [start, end] : [end, start];
      for (let index = from; index <= to; index += 1) {
        state.selectedRowIds.add(visibleIds[index]);
      }
      return;
    }
  }

  if (options.toggleKey) {
    if (state.selectedRowIds.has(id)) {
      state.selectedRowIds.delete(id);
    } else {
      state.selectedRowIds.add(id);
    }
    state.anchorRowId = id;
    return;
  }

  state.selectedRowIds.clear();
  state.selectedRowIds.add(id);
  state.anchorRowId = id;
}

async function openNode(node) {
  if (isFolder(node)) {
    await activateFolder(node.id, { clearSearch: true });
  } else if (isOpenableBookmarkUrl(node.url)) {
    chrome.tabs.create({ url: node.url }).catch(() => {});
  } else {
    showMessageToast("This bookmark URL cannot be opened from the extension.");
  }
}

function collectBookmarkUrls(nodes, urls = []) {
  for (const node of nodes || []) {
    if (!node) continue;
    if (!isFolder(node) && isOpenableBookmarkUrl(node.url)) {
      urls.push(node.url);
      continue;
    }
    for (const child of node.children || []) collectBookmarkUrls([child], urls);
  }
  return urls;
}

async function openUrls(urls, mode = "tab") {
  const uniqueUrls = urls.filter(isOpenableBookmarkUrl);
  if (uniqueUrls.length === 0) return;
  if (mode === "current") {
    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.id) await chrome.tabs.update(tab.id, { url: uniqueUrls[0] });
      else await chrome.tabs.create({ url: uniqueUrls[0] });
      for (const url of uniqueUrls.slice(1)) await chrome.tabs.create({ url });
    } catch {
      chrome.tabs.create({ url: uniqueUrls[0] }).catch(() => {});
    }
    return;
  }
  if (mode === "window") {
    chrome.windows.create({ url: uniqueUrls }).catch(() => {});
    return;
  }
  for (const url of uniqueUrls) chrome.tabs.create({ url }).catch(() => {});
}

function getOpenMenuLabels(urls) {
  const multiple = urls.length > 1;
  return {
    current: multiple ? "Open all links" : "Open",
    tab: multiple ? "Open all links in new tabs" : "Open in new tab",
    window: multiple ? "Open all links in new window" : "Open in new window"
  };
}

function getDisplayTitle(node) {
  return node.title || getDefaultFolderName(node) || node.url || "Untitled";
}

function getFocusedSelectionNode() {
  const id = state.anchorRowId || [...state.selectedRowIds][state.selectedRowIds.size - 1];
  return state.nodesById.get(id);
}

function getSelectedBookmarks(nodes = getModifiableSelections()) {
  const visibleOrder = new Map(state.visibleItems.map((item, index) => [item.id, index]));
  return nodes
    .filter(node => canModifyNode(node) && !isFolder(node))
    .sort((a, b) => {
      if (a.parentId === b.parentId) return (a.index || 0) - (b.index || 0);
      const aVisibleIndex = visibleOrder.has(a.id) ? visibleOrder.get(a.id) : Number.MAX_SAFE_INTEGER;
      const bVisibleIndex = visibleOrder.has(b.id) ? visibleOrder.get(b.id) : Number.MAX_SAFE_INTEGER;
      return aVisibleIndex - bVisibleIndex;
    });
}

function getContextActionNodes(clickedNode) {
  if (clickedNode && state.selectedRowIds.has(clickedNode.id)) {
    const selections = getModifiableSelections();
    return selections.length ? selections : [clickedNode];
  }
  return clickedNode ? [clickedNode] : [];
}

function buildContextMenuGroups(groups, context = {}) {
  return groups
    .map(group => group
      .filter(item => item.visible ? item.visible(context) : true)
      .map(item => ({
        id: item.id,
        label: typeof item.label === "function" ? item.label(context) : item.label,
        shortcut: typeof item.shortcut === "function" ? item.shortcut(context) : item.shortcut,
        disabled: item.enabled ? !item.enabled(context) : !!item.disabled,
        danger: typeof item.danger === "function" ? item.danger(context) : !!item.danger,
        action: () => item.action?.(context)
      }))
    )
    .filter(group => group.length > 0);
}

function getOrganizeItems() {
  const selections = getModifiableSelections();
  const selectedBookmarks = getSelectedBookmarks(selections);
  const selectedNode = getFocusedSelectionNode();
  const target = selections.length === 1 ? selectedNode : state.nodesById.get(state.selectedFolderId);
  const pasteTarget = getPasteTargetFolder();
  return [
    { label: "Add bookmark", action: () => openAddBookmarkDialog() },
    { label: "Add folder", action: () => openAddFolderDialog() },
    { separator: true },
    { label: "Edit selected", disabled: selections.length !== 1 || !target || !canModifyNode(target), action: () => openEditDialog(target) },
    { label: "Copy", shortcut: "copy", disabled: selections.length === 0, action: () => copyNodes(selections) },
    { label: "Cut selected", shortcut: "cut", disabled: selections.length === 0, action: () => cutNodes(selections) },
    { label: "Paste", shortcut: "paste", disabled: !canPasteInto(pasteTarget), action: () => pasteClipboard(pasteTarget.id) },
    { label: "Move selected", disabled: selections.length === 0, action: () => openMoveDialog(selections.length === 1 ? selections[0] : selections) },
    { label: "Create folder with selection", disabled: selectedBookmarks.length === 0, action: () => createFolderWithSelection(selectedBookmarks) },
    { label: "AI organize selection", disabled: selections.length === 0, action: () => openAiOrganizeDialog(selections) },
    { separator: true },
    { label: selections.length > 1 ? "Delete selected items" : "Delete selected", shortcut: "delete", danger: true, disabled: selections.length === 0, action: () => deleteNodes(selections) }
  ];
}

const SORT_OPTIONS = [
  { id: "name-asc", label: "Name A-Z" },
  { id: "name-desc", label: "Name Z-A" },
  { id: "url-asc", label: "URL A-Z" },
  { id: "url-desc", label: "URL Z-A" },
  { id: "domain-asc", label: "Domain A-Z" },
  { id: "domain-desc", label: "Domain Z-A" },
  { id: "folders-first", label: "Folders first" },
  { id: "bookmarks-first", label: "Bookmarks first" },
  { id: "date-newest", label: "Date added newest" },
  { id: "date-oldest", label: "Date added oldest" }
];

function isSortDisabled() {
  const folder = state.nodesById.get(state.selectedFolderId);
  return !!state.inlineEdit || !!state.drag || !!state.aiOrganize?.applying || !!state.searchText || !folder || (folder.children || []).length < 2;
}

function getSortMenuItems() {
  const disabled = isSortDisabled();
  return SORT_OPTIONS.map(option => ({
    label: option.label,
    disabled,
    action: () => sortCurrentFolder(option.id)
  }));
}

function getFolderMenuItems() {
  const folder = state.nodesById.get(state.selectedFolderId);
  return [
    { label: "Add folder", action: () => openAddFolderDialog() },
    { label: "Add bookmark", action: () => openAddBookmarkDialog() },
    { separator: true },
    { label: "Paste", shortcut: "paste", disabled: !canPasteInto(folder), action: () => pasteClipboard(folder.id) },
    { separator: true },
    { label: "Rename folder", disabled: !canModifyNode(folder), action: () => openEditDialog(folder) },
    { label: "Copy", shortcut: "copy", disabled: !canModifyNode(folder), action: () => copyNodes([folder]) },
    { label: "Cut folder", shortcut: "cut", disabled: !canModifyNode(folder), action: () => cutNodes([folder]) },
    { label: "Move folder", disabled: !canModifyNode(folder), action: () => openMoveDialog(folder) },
    { label: "Delete folder", shortcut: "delete", danger: true, disabled: !canModifyNode(folder), action: () => deleteNodes([folder]) }
  ];
}

function getBookmarkContextItems(bookmark) {
  const nodes = getContextActionNodes(bookmark);
  const urls = collectBookmarkUrls(nodes);
  const selectedBookmarks = getSelectedBookmarks(nodes);
  const labels = getOpenMenuLabels(urls);
  const pasteTarget = getPasteTargetFolder();
  return buildContextMenuGroups([
    [
      { id: "open", label: labels.current, enabled: () => urls.length > 0, action: () => openUrls(urls, "current") },
      { id: "open-tab", label: labels.tab, enabled: () => urls.length > 0, action: () => openUrls(urls, "tab") },
      { id: "open-window", label: labels.window, enabled: () => urls.length > 0, action: () => openUrls(urls, "window") }
    ],
    [
      { id: "copy", label: "Copy", shortcut: "copy", enabled: () => nodes.some(canModifyNode), action: () => copyNodes(nodes) },
      { id: "cut", label: "Cut", shortcut: "cut", enabled: () => nodes.some(canModifyNode), action: () => cutNodes(nodes) },
      { id: "paste", label: "Paste", shortcut: "paste", enabled: () => canPasteInto(pasteTarget), action: () => pasteClipboard(pasteTarget.id) },
      { id: "duplicate", label: "Duplicate", enabled: () => nodes.some(canModifyNode), action: () => duplicateNodes(nodes) }
    ],
    [
      { id: "edit", label: "Edit", visible: () => nodes.length === 1 && !isFolder(nodes[0]), enabled: () => canModifyNode(nodes[0]), action: () => startInlineEdit(nodes[0].id, "title", "content") }
    ],
    [
      { id: "create-folder-selection", label: "Create folder with selection", visible: () => selectedBookmarks.length > 0, action: () => createFolderWithSelection(selectedBookmarks) },
      { id: "ai-organize-selection", label: "AI organize selection", visible: () => selectedBookmarks.length > 0, action: () => openAiOrganizeDialog(nodes) }
    ],
    [
      { id: "delete", label: "Delete", shortcut: "delete", danger: true, enabled: () => nodes.some(canModifyNode), action: () => deleteNodes(nodes) }
    ]
  ]);
}

function getFolderContextItems(folder) {
  const nodes = getContextActionNodes(folder);
  const folderUrls = collectBookmarkUrls([folder]);
  const openUrlsForSelection = nodes.length > 1 ? collectBookmarkUrls(nodes) : folderUrls;
  const targetFolder = folder;
  return buildContextMenuGroups([
    [
      { id: "open-folder", label: "Open folder", visible: () => nodes.length === 1 && isFolder(folder), action: async () => openNode(folder) },
      { id: "open-folder-tabs", label: "Open all links in new tab", visible: () => openUrlsForSelection.length > 0, action: () => openUrls(openUrlsForSelection, "tab") },
      { id: "open-folder-window", label: "Open all links in new window", visible: () => openUrlsForSelection.length > 0, action: () => openUrls(openUrlsForSelection, "window") }
    ],
    [
      { id: "add-folder-inside", label: "Add new folder inside", enabled: () => canModifyNode(targetFolder), action: () => createFolderInsideFolderAtTop(targetFolder) }
    ],
    [
      { id: "copy", label: "Copy", shortcut: "copy", enabled: () => nodes.some(canModifyNode), action: () => copyNodes(nodes) },
      { id: "cut", label: "Cut", shortcut: "cut", enabled: () => nodes.some(canModifyNode), action: () => cutNodes(nodes) },
      { id: "paste", label: "Paste", shortcut: "paste", enabled: () => canPasteInto(targetFolder), action: () => pasteClipboard(targetFolder.id) },
      { id: "duplicate", label: "Duplicate", enabled: () => nodes.some(canModifyNode), action: () => duplicateNodes(nodes) },
      { id: "rename", label: "Rename", visible: () => nodes.length === 1 && isFolder(folder), enabled: () => canModifyNode(folder), action: () => startInlineEdit(folder.id, "title", state.selectionScope === "folders" ? "folders" : "content") }
    ],
    [
      { id: "ai-organize-folder", label: nodes.length > 1 ? "AI organize selection" : "AI organize folder", enabled: () => nodes.some(canModifyNode), action: () => openAiOrganizeDialog(nodes) }
    ],
    [
      { id: "delete", label: "Delete", shortcut: "delete", danger: true, enabled: () => nodes.some(canModifyNode), action: () => deleteNodes(nodes) }
    ]
  ], { nodes, urls: openUrlsForSelection });
}

function getTopLevelMoveNodes(nodes) {
  const ids = new Set(nodes.map(node => node.id));
  return nodes
    .filter(canModifyNode)
    .filter(node => !hasSelectedAncestor(node, ids))
    .sort((a, b) => {
      if (a.parentId === b.parentId) return (a.index || 0) - (b.index || 0);
      return 0;
    });
}

function cutNodes(nodes) {
  const targets = getTopLevelMoveNodes(nodes);
  if (targets.length === 0) return;
  state.clipboard = {
    mode: "cut",
    ids: targets.map(node => node.id),
    label: targets.length === 1 ? getDisplayTitle(targets[0]) : `${targets.length} items`
  };
  renderContent();
  showStatusToast(targets.length === 1 ? `Cut ${getDisplayTitle(targets[0])}` : `Cut ${targets.length} items`);
}

function copyNodes(nodes) {
  const targets = getTopLevelMoveNodes(nodes);
  if (targets.length === 0) return;
  state.clipboard = {
    mode: "copy",
    snapshots: targets.map(snapshotNode),
    label: targets.length === 1 ? getDisplayTitle(targets[0]) : `${targets.length} items`
  };
  showStatusToast(targets.length === 1 ? `Copied ${getDisplayTitle(targets[0])}` : `Copied ${targets.length} items`);
}

function getSortableTitle(item) {
  return getDisplayTitle(item).trim().toLocaleLowerCase();
}

function getSortableUrl(item) {
  return (item.url || "").trim().toLocaleLowerCase();
}

function getSortableDomain(item) {
  if (!item.url) return "";
  const parsed = parseBookmarkUrl(item.url);
  if (!parsed?.hostname) return "";
  return parsed.hostname.replace(/^www\./i, "").trim().toLocaleLowerCase();
}

function compareText(a, b, direction = "asc") {
  const result = a.localeCompare(b, undefined, { sensitivity: "base", numeric: true });
  return direction === "desc" ? -result : result;
}

function stableSortItems(items, comparator) {
  return items
    .map((item, originalIndex) => ({ item, originalIndex }))
    .sort((a, b) => comparator(a.item, b.item, a.originalIndex, b.originalIndex) || a.originalIndex - b.originalIndex)
    .map(entry => entry.item);
}

function compareDateAdded(a, b, direction) {
  const aHasDate = typeof a.dateAdded === "number";
  const bHasDate = typeof b.dateAdded === "number";
  if (aHasDate && !bHasDate) return -1;
  if (!aHasDate && bHasDate) return 1;
  if (!aHasDate && !bHasDate) return 0;
  return direction === "desc" ? b.dateAdded - a.dateAdded : a.dateAdded - b.dateAdded;
}

function getSortComparator(sortType) {
  if (sortType === "name-asc") return (a, b) => compareText(getSortableTitle(a), getSortableTitle(b), "asc");
  if (sortType === "name-desc") return (a, b) => compareText(getSortableTitle(a), getSortableTitle(b), "desc");
  if (sortType === "url-asc" || sortType === "url-desc") {
    const direction = sortType.endsWith("desc") ? "desc" : "asc";
    return (a, b) => {
      if (isFolder(a) && !isFolder(b)) return -1;
      if (!isFolder(a) && isFolder(b)) return 1;
      if (isFolder(a) && isFolder(b)) return compareText(getSortableTitle(a), getSortableTitle(b), "asc");
      return compareText(getSortableUrl(a), getSortableUrl(b), direction);
    };
  }
  if (sortType === "domain-asc" || sortType === "domain-desc") {
    const direction = sortType.endsWith("desc") ? "desc" : "asc";
    return (a, b) => {
      if (isFolder(a) && !isFolder(b)) return -1;
      if (!isFolder(a) && isFolder(b)) return 1;
      if (isFolder(a) && isFolder(b)) return compareText(getSortableTitle(a), getSortableTitle(b), "asc");
      const aDomain = getSortableDomain(a);
      const bDomain = getSortableDomain(b);
      if (aDomain && !bDomain) return -1;
      if (!aDomain && bDomain) return 1;
      return compareText(aDomain, bDomain, direction) || compareText(getSortableTitle(a), getSortableTitle(b), "asc");
    };
  }
  if (sortType === "folders-first" || sortType === "bookmarks-first") {
    const foldersFirst = sortType === "folders-first";
    return (a, b) => {
      if (isFolder(a) !== isFolder(b)) return isFolder(a) === foldersFirst ? -1 : 1;
      return compareText(getSortableTitle(a), getSortableTitle(b), "asc");
    };
  }
  if (sortType === "date-newest") return (a, b) => compareDateAdded(a, b, "desc");
  if (sortType === "date-oldest") return (a, b) => compareDateAdded(a, b, "asc");
  return () => 0;
}

function snapshotCurrentOrder(folderId) {
  const folder = state.nodesById.get(folderId);
  return (folder?.children || []).map((item, index) => ({ id: item.id, parentId: folderId, index }));
}

async function applyBookmarkOrder(folderId, orderedIds) {
  for (let index = 0; index < orderedIds.length; index += 1) {
    const id = orderedIds[index];
    sortDebug("browser bookmark move call", { id, parentId: folderId, index });
    await chrome.bookmarks.move(id, { parentId: folderId, index });
    await loadBookmarks();
  }
}

function pushSortUndoAction(folderId, previousOrder, newOrder, sortType) {
  state.undo = {
    type: "sort",
    folderId,
    previousOrder,
    newOrder,
    sortType,
    selectedFolderId: state.selectedFolderId
  };
  sortDebug("undo snapshot created", { folderId, previousOrder, newOrder, sortType });
}

async function sortCurrentFolder(sortType) {
  const folderId = state.selectedFolderId;
  const folder = state.nodesById.get(folderId);
  const items = folder?.children || [];
  sortDebug("selected sort type", { sortType, currentFolderId: folderId, itemCount: items.length });

  if (isSortDisabled()) {
    showMessageToast(state.searchText ? "Clear search before sorting." : "Sorting is not available right now.");
    return;
  }

  const previousOrder = snapshotCurrentOrder(folderId);
  const sortedItems = stableSortItems(items, getSortComparator(sortType));
  const sortedIds = sortedItems.map(item => item.id);
  const currentIds = items.map(item => item.id);
  const changed = sortedIds.some((id, index) => id !== currentIds[index]);
  sortDebug("sorted order", { currentFolderId: folderId, previousOrder, sortedOrder: sortedIds });
  if (!changed) {
    showStatusToast("Already sorted.");
    return;
  }

  try {
    await applyBookmarkOrder(folderId, sortedIds);
  } catch (error) {
    sortDebug("sort failed", { sortType, currentFolderId: folderId, error, previousOrder, sortedOrder: sortedIds }, "error");
    showMessageToast("Sort failed. Refreshing bookmark order.");
    await loadBookmarks();
    return;
  }

  const newOrder = snapshotCurrentOrder(folderId);
  pushSortUndoAction(folderId, previousOrder, newOrder, sortType);
  clearRowSelection();
  await loadBookmarks();
  if (state.nodesById.has(folderId)) await activateFolder(folderId, { pushHistory: false, clearSelection: true, showPreviewPlaceholder: false });
  sortDebug("sort completed", { sortType, currentFolderId: folderId, previousOrder, sortedOrder: newOrder });
  showUndoToast(items.length, "Sorted");
}

async function pasteClipboard(targetFolderId = null) {
  if (!state.clipboard) return;
  const targetFolder = state.nodesById.get(targetFolderId || getPasteTargetFolder()?.id || state.selectedFolderId);
  if (!canPasteInto(targetFolder)) return;
  if (state.clipboard.mode === "copy") {
    await pasteCopiedItems(targetFolder);
    return;
  }
  if (state.clipboard.mode !== "cut") return;

  const ids = [...state.clipboard.ids];
  const nodes = getTopLevelMoveNodes(ids.map(id => state.nodesById.get(id)).filter(Boolean));
  const moveSnapshots = [];

  try {
    for (const node of nodes) {
      if (!canModifyNode(node)) continue;
      if (node.parentId === targetFolder.id) continue;
      if (isFolder(node) && (node.id === targetFolder.id || isDescendant(targetFolder.id, node.id))) continue;

      moveSnapshots.push({ id: node.id, parentId: node.parentId, index: node.index });
      await chrome.bookmarks.move(node.id, { parentId: targetFolder.id });
    }
  } catch {
    showMessageToast("Paste failed. Please try again.");
    await loadBookmarks();
    return;
  }

  if (moveSnapshots.length === 0) return;

  state.undo = {
    type: "move",
    label: moveSnapshots.length === 1 ? getDisplayTitle(nodes[0]) : `${moveSnapshots.length} items`,
    moves: moveSnapshots,
    selectedFolderId: state.selectedFolderId
  };
  state.clipboard = null;
  clearRowSelection();
  await loadBookmarks();
  showUndoToast(moveSnapshots.length, "Moved");
}

function getSiblingTitleSet(parentId) {
  const parent = state.nodesById.get(parentId);
  return new Set((parent?.children || []).map(child => getDisplayTitle(child)));
}

function getUniqueDuplicateTitle(parentId, title) {
  const names = getSiblingTitleSet(parentId);
  const cleanTitle = title || "Untitled";
  let index = 1;
  let candidate = `(${index}) ${cleanTitle}`;
  while (names.has(candidate)) {
    index += 1;
    candidate = `(${index}) ${cleanTitle}`;
  }
  return candidate;
}

function getUniqueChildCopyTitle(parentId, title) {
  const names = getSiblingTitleSet(parentId);
  if (!names.has(title)) return title;
  return getUniqueDuplicateTitle(parentId, title);
}

async function createSnapshotCopy(snapshot, parentId, options = {}, createdIds = []) {
  const title = options.isTopLevel ? getUniqueDuplicateTitle(parentId, snapshot.title) : getUniqueChildCopyTitle(parentId, snapshot.title);
  const createData = { parentId, title };
  if (typeof options.index === "number") createData.index = options.index;
  if (snapshot.url) createData.url = snapshot.url;
  const created = await chrome.bookmarks.create(createData);
  createdIds.push(created.id);
  await loadBookmarks();

  if (!snapshot.url) {
    for (const child of snapshot.children || []) {
      await createSnapshotCopy(child, created.id, { isTopLevel: false }, createdIds);
    }
  }
  return created;
}

async function removeCreatedCopies(ids) {
  for (const id of [...ids].reverse()) {
    try {
      const node = state.nodesById.get(id);
      if (!node) continue;
      if (isFolder(node)) await chrome.bookmarks.removeTree(id);
      else await chrome.bookmarks.remove(id);
      await loadBookmarks();
    } catch {
      // Continue cleaning up the rest.
    }
  }
}

async function pasteCopiedItems(targetFolder) {
  const snapshots = state.clipboard.snapshots || [];
  if (snapshots.length === 0) return;

  const createdTopLevelIds = [];
  const createdIds = [];
  try {
    let index = 0;
    for (const snapshot of snapshots) {
      if (!snapshot.url && (snapshot.id === targetFolder.id || isDescendant(targetFolder.id, snapshot.id))) continue;
      const created = await createSnapshotCopy(snapshot, targetFolder.id, { isTopLevel: true, index }, createdIds);
      createdTopLevelIds.push(created.id);
      index += 1;
    }
  } catch {
    await loadBookmarks();
    await removeCreatedCopies(createdIds);
    showMessageToast("Paste failed. Copied folder could not be fully created.");
    await loadBookmarks();
    return;
  }

  if (createdTopLevelIds.length === 0) return;

  state.undo = {
    type: "paste-copy",
    createdIds: createdTopLevelIds,
    selectedFolderId: state.selectedFolderId
  };

  await activateFolder(targetFolder.id, { pushHistory: targetFolder.id !== state.selectedFolderId });
  clearRowSelection();
  for (const id of createdTopLevelIds) {
    state.selectedRowIds.add(id);
  }
  state.anchorRowId = createdTopLevelIds[createdTopLevelIds.length - 1];
  state.selectionScope = "content";
  renderContent();
  showUndoToast(createdTopLevelIds.length, "Pasted");
}

async function duplicateNodes(nodes) {
  const targets = getTopLevelMoveNodes(nodes);
  if (targets.length === 0) return;

  const createdTopLevelIds = [];
  const createdIds = [];
  try {
    for (const node of targets) {
      const parentId = node.parentId || state.selectedFolderId;
      const created = await createSnapshotCopy(snapshotNode(node), parentId, { isTopLevel: true, index: (node.index || 0) + 1 }, createdIds);
      createdTopLevelIds.push(created.id);
    }
  } catch {
    await loadBookmarks();
    await removeCreatedCopies(createdIds);
    showMessageToast("Duplicate failed. Please try again.");
    await loadBookmarks();
    return;
  }

  state.undo = {
    type: "paste-copy",
    createdIds: createdTopLevelIds,
    selectedFolderId: state.selectedFolderId
  };
  await loadBookmarks();
  clearRowSelection();
  for (const id of createdTopLevelIds) state.selectedRowIds.add(id);
  state.anchorRowId = createdTopLevelIds[createdTopLevelIds.length - 1];
  state.selectionScope = "content";
  renderContent();
  showUndoToast(createdTopLevelIds.length, "Duplicated");
}

function openSelectedBookmarks(nodes) {
  nodes
    .filter(node => !isFolder(node) && isOpenableBookmarkUrl(node.url))
    .forEach(node => chrome.tabs.create({ url: node.url }).catch(() => {}));
}

function aiOrganizeDebug(step, data = {}, level = "log") {
  if (!AI_ORGANIZE_DEBUG) return;
  const payload = {
    timestamp: new Date().toISOString(),
    step,
    ...data
  };
  const prefix = "[AI_ORGANIZE]";
  if (level === "error") {
    console.error(prefix, payload);
    return;
  }
  if (level === "warn") {
    console.warn(prefix, payload);
    return;
  }
  console.log(prefix, payload);
}

function aiOrganizeDebugGroup(title, data = {}) {
  if (!AI_ORGANIZE_DEBUG) return;
  console.groupCollapsed(`[AI_ORGANIZE] ${title}`);
  console.log({
    timestamp: new Date().toISOString(),
    ...data
  });
}

function aiOrganizeDebugGroupEnd() {
  if (!AI_ORGANIZE_DEBUG) return;
  console.groupEnd();
}

function aiOrganizeDebugTable(label, rows) {
  if (!AI_ORGANIZE_DEBUG) return;
  console.log(`[AI_ORGANIZE] ${label}`);
  console.table(rows);
}

function getAiDebugState() {
  return {
    activeFolderId: state.selectedFolderId,
    selectedItemIds: [...state.selectedRowIds],
    selectedItemCount: state.selectedRowIds.size
  };
}

function flattenAiExportItems(items, rows = []) {
  for (const item of items || []) {
    rows.push({
      id: item.id,
      type: item.type,
      title: item.title,
      parentId: item.parentId,
      url: item.url || ""
    });
    if (item.children) flattenAiExportItems(item.children, rows);
  }
  return rows;
}

function getAffectedTreeSnapshot(folderId = state.selectedFolderId) {
  const folder = state.nodesById.get(folderId);
  return folder ? snapshotNode(folder) : null;
}

function getCreateFolderParentId(bookmarks) {
  const parentIds = new Set(bookmarks.map(bookmark => bookmark.parentId).filter(Boolean));
  if (parentIds.size === 1) return [...parentIds][0];
  const activeFolder = state.nodesById.get(state.selectedFolderId);
  return isFolder(activeFolder) ? activeFolder.id : "1";
}

function getUniqueFolderName(parentId, baseName = "New folder") {
  const parent = state.nodesById.get(parentId);
  const existingNames = new Set((parent?.children || []).filter(isFolder).map(folder => (folder.title || getDefaultFolderName(folder)).trim()));
  if (!existingNames.has(baseName)) return baseName;

  let counter = 2;
  while (existingNames.has(`${baseName} ${counter}`)) {
    counter += 1;
  }
  return `${baseName} ${counter}`;
}

async function createFolderInCurrentFolderAtTop() {
  const parent = state.nodesById.get(state.selectedFolderId);
  if (!parent || !isFolder(parent)) return;

  const title = getUniqueFolderName(parent.id);
  let createdFolder = null;

  try {
    createdFolder = await chrome.bookmarks.create({ parentId: parent.id, title, index: 0 });
  } catch {
    showMessageToast("Create folder failed. Please try again.");
    await loadBookmarks();
    return;
  }

  clearRowSelection();
  await loadBookmarks();
  state.selectedRowIds.add(createdFolder.id);
  state.anchorRowId = createdFolder.id;
  state.selectionScope = "content";
  renderContent();

  const freshFolder = state.nodesById.get(createdFolder.id);
  if (freshFolder) openRenameFolderDialog(freshFolder);
}

async function createFolderInsideFolderAtTop(parentFolder) {
  if (!parentFolder || !isFolder(parentFolder) || !canModifyNode(parentFolder)) return;
  let createdFolder = null;
  try {
    const title = getUniqueFolderName(parentFolder.id);
    createdFolder = await chrome.bookmarks.create({ parentId: parentFolder.id, title, index: 0 });
  } catch {
    showMessageToast("Add folder failed.");
    return;
  }

  await activateFolder(parentFolder.id, { clearSearch: true });
  await loadBookmarks();
  clearRowSelection();
  state.selectedRowIds.add(createdFolder.id);
  state.anchorRowId = createdFolder.id;
  state.selectionScope = "content";
  renderContent();

  const freshFolder = state.nodesById.get(createdFolder.id);
  if (freshFolder) openRenameFolderDialog(freshFolder);
}

function getBlankContentMenuItems() {
  const folder = state.nodesById.get(state.selectedFolderId);
  return buildContextMenuGroups([
    [
      { id: "add-folder", label: "Add folder", action: () => createFolderInCurrentFolderAtTop() }
    ],
    [
      { id: "paste", label: "Paste", shortcut: "paste", enabled: () => canPasteInto(folder), action: () => pasteClipboard(folder.id) }
    ],
    [
      { id: "select-all", label: "Select all", shortcut: "selectAll", enabled: () => state.visibleItems.length > 0 && !state.searchText, action: () => selectAllVisibleItems() }
    ],
    getSortMenuItems().map(item => ({
      ...item,
      label: `Sort by ${item.label}`
    })),
    [
      { id: "ai-organize-current", label: "AI organize current folder", enabled: () => !!folder, action: () => openAiOrganizeDialog(folder?.children || []) }
    ]
  ]);
}

function handleContentListContextMenu(event) {
  if (event.target.closest(".content-row, button, input, select, textarea, dialog, .dropdown-menu, .context-menu, .preview-pane, .preview-resizer")) return;
  event.preventDefault();
  showContextMenu(event.clientX, event.clientY, getBlankContentMenuItems());
}

async function createFolderWithSelection(selectedBookmarks = getSelectedBookmarks()) {
  const bookmarks = getSelectedBookmarks(selectedBookmarks);
  if (bookmarks.length === 0) return;

  const parentId = getCreateFolderParentId(bookmarks);
  const parent = state.nodesById.get(parentId);
  if (!parent || !isFolder(parent)) return;

  const title = getUniqueFolderName(parentId);
  const moves = bookmarks.map(bookmark => ({ id: bookmark.id, parentId: bookmark.parentId, index: bookmark.index }));
  let createdFolder = null;

  try {
    createdFolder = await chrome.bookmarks.create({ parentId, title });
    for (const bookmark of bookmarks) {
      await chrome.bookmarks.move(bookmark.id, { parentId: createdFolder.id });
    }
  } catch {
    showMessageToast("Create folder failed. Please try again.");
    await loadBookmarks();
    return;
  }

  state.undo = {
    type: "create-folder-with-selection",
    label: title,
    folderId: createdFolder.id,
    folderParentId: parentId,
    moves,
    selectedFolderId: state.selectedFolderId
  };

  elements.searchInput.value = "";
  state.searchText = "";
  await activateFolder(createdFolder.id, { clearSearch: true });
  state.selectedRowIds.add(createdFolder.id);
  state.anchorRowId = createdFolder.id;
  state.selectionScope = "content";
  await loadBookmarks();

  const freshFolder = state.nodesById.get(createdFolder.id);
  if (freshFolder) openRenameFolderDialog(freshFolder);
  showUndoToast(0, "Created folder with selection");
}

function getNodePath(node) {
  const parts = [];
  let current = node;
  while (current) {
    if (current.id !== "0") parts.unshift(getDisplayTitle(current));
    current = current.parentId ? state.nodesById.get(current.parentId) : null;
  }
  return parts.join(" / ") || "Bookmarks";
}

function exportAiNode(node) {
  const exported = {
    id: node.id,
    type: isFolder(node) ? "folder" : "bookmark",
    title: getDisplayTitle(node),
    parentId: node.parentId || null,
    currentPath: getNodePath(node)
  };
  if (isFolder(node)) {
    exported.children = (node.children || []).map(exportAiNode);
  } else {
    exported.url = node.url || "";
  }
  return exported;
}

function collectAiExportIds(nodes, ids = new Set()) {
  for (const node of nodes) {
    ids.add(node.id);
    if (isFolder(node)) collectAiExportIds(node.children || [], ids);
  }
  return ids;
}

function getAiExportNodes(inputNodes = null) {
  const explicit = Array.isArray(inputNodes) ? inputNodes.filter(canModifyNode) : getModifiableSelections();
  if (explicit.length > 0) return getTopLevelMoveNodes(explicit);
  const folder = state.nodesById.get(state.selectedFolderId);
  return (folder?.children || []).filter(canModifyNode);
}

function buildAiOrganizeExport(inputNodes = null) {
  aiOrganizeDebugGroup("Export started", getAiDebugState());
  try {
    const nodes = getAiExportNodes(inputNodes);
    const currentFolder = state.nodesById.get(state.selectedFolderId);
    const data = {
      version: 1,
      currentFolderId: state.selectedFolderId,
      currentFolderTitle: currentFolder ? getDisplayTitle(currentFolder) : "",
      currentFolderPath: currentFolder ? getNodePath(currentFolder) : "",
      items: nodes.map(exportAiNode)
    };
    const flattened = flattenAiExportItems(data.items);
    aiOrganizeDebug("Export completed", {
      ...getAiDebugState(),
      exportedItemCount: flattened.length,
      exportedBookmarkCount: flattened.filter(item => item.type === "bookmark").length,
      exportedFolderCount: flattened.filter(item => item.type === "folder").length,
      originalParentIds: [...new Set(flattened.map(item => item.parentId).filter(Boolean))]
    });
    aiOrganizeDebugTable("Exported items", flattened);
    return data;
  } catch (error) {
    aiOrganizeDebug("Export failed", { error, ...getAiDebugState() }, "error");
    throw error;
  } finally {
    aiOrganizeDebugGroupEnd();
  }
}

function getAiOrganizePrompt(exportData = null) {
  const lines = [
    "You are helping organize browser bookmarks.",
    "Return strict JSON only. Do not wrap it in markdown.",
    "Use this exact shape:",
    "{\"version\":1,\"summary\":\"Short summary\",\"foldersToCreate\":[{\"tempId\":\"folder-tech\",\"title\":\"Tech\",\"parentId\":\"CURRENT_FOLDER_ID_OR_EXISTING_FOLDER_ID_OR_TEMP_FOLDER_ID\",\"index\":0}],\"moves\":[{\"id\":\"bookmark-or-folder-id-from-export\",\"targetParentId\":\"existing-folder-id-or-temp-folder-id\",\"index\":0}],\"unchanged\":[\"bookmark-or-folder-id-from-export\"]}",
    "Rules: use only original bookmark/folder IDs from the export for moves and unchanged. Do not invent bookmarks or URLs. Do not delete or rename bookmarks. Create folders only through foldersToCreate. Use CURRENT_FOLDER_ID for the current folder if needed. Preserve useful order with index values."
  ];
  if (exportData) {
    lines.push("", "Bookmark export to organize:", JSON.stringify(exportData, null, 2));
  }
  return lines.join("\n");
}

function openAiOrganizeDialog(inputNodes = null) {
  aiOrganizeDebugGroup("Modal opened", getAiDebugState());
  try {
    const exportData = buildAiOrganizeExport(inputNodes);
    const exportIds = collectAiExportIds(exportData.items);
    state.aiOrganize = {
      exportData,
      exportIds,
      validation: null,
      previewReady: false,
      previewTree: null,
      applyPlan: null
    };
    elements.aiExportField.value = JSON.stringify(exportData, null, 2);
    elements.aiPromptField.value = getAiOrganizePrompt(exportData);
    elements.aiImportField.value = "";
    setAiValidationMessage("");
    renderAiPreviewEmpty();
    elements.aiApplyButton.disabled = true;
    elements.aiOrganizeDialog.showModal();
    aiOrganizeDebug("Modal opened", {
      ...getAiDebugState(),
      exportedItemCount: flattenAiExportItems(exportData.items).length
    });
  } catch (error) {
    aiOrganizeDebug("Modal open failed", { error, ...getAiDebugState() }, "error");
    showMessageToast("AI organize failed to open.");
  } finally {
    aiOrganizeDebugGroupEnd();
  }
}

function showCopiedState(button) {
  if (!button) return;
  const originalText = button.textContent;
  button.textContent = "Copied";
  window.setTimeout(() => {
    button.textContent = originalText;
  }, 1400);
}

async function copyText(text, step = "Prompt copied", button = null) {
  try {
    await navigator.clipboard.writeText(text);
    aiOrganizeDebug(step, { textLength: text.length });
    showCopiedState(button);
    showMessageToast("Copied.");
  } catch (error) {
    aiOrganizeDebug(`${step} failed`, { error, textLength: text?.length || 0 }, "error");
    showMessageToast("Copy failed.");
  }
}

function copyTextFromField(field, step = "Prompt copied", button = null) {
  field.focus();
  field.select();
  copyText(field.value, step, button);
}

function extractJsonObjectText(input) {
  const trimmed = String(input || "").trim();
  if (!trimmed) return "";
  const fencedMatch = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fencedMatch ? fencedMatch[1].trim() : trimmed;
  if (candidate.startsWith("{") && candidate.endsWith("}")) return candidate;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  if (start >= 0 && end > start) return candidate.slice(start, end + 1);
  return candidate;
}

function unwrapAiOrganizeResult(parsed) {
  const candidates = [
    parsed,
    parsed?.result,
    parsed?.organization,
    parsed?.organizeResult,
    parsed?.proposal,
    parsed?.data
  ];
  return candidates.find(candidate =>
    candidate &&
    typeof candidate === "object" &&
    !Array.isArray(candidate) &&
    (
      candidate.version === 1 ||
      Array.isArray(candidate.foldersToCreate) ||
      Array.isArray(candidate.moves) ||
      Array.isArray(candidate.unchanged)
    )
  ) || parsed;
}

function parseAiOrganizeInput(input) {
  const jsonText = extractJsonObjectText(input);
  const parsed = JSON.parse(jsonText);
  return {
    parsed: unwrapAiOrganizeResult(parsed),
    rawParsed: parsed,
    extractedJsonText: jsonText
  };
}

function setAiValidationMessage(message, type = "") {
  elements.aiValidationMessage.textContent = message;
  elements.aiValidationMessage.classList.toggle("is-error", type === "error");
  elements.aiValidationMessage.classList.toggle("is-success", type === "success");
}

function renderAiPreviewEmpty() {
  elements.aiPreviewOutput.innerHTML = "";
  const empty = document.createElement("div");
  empty.className = "ai-preview-empty";
  empty.textContent = "Paste a ChatGPT result and click Preview changes.";
  elements.aiPreviewOutput.append(empty);
  if (state.aiOrganize) {
    state.aiOrganize.previewTree = null;
    state.aiOrganize.applyPlan = null;
  }
}

function normalizeAiParentId(parentId) {
  if (parentId === "CURRENT_FOLDER_ID" || parentId === "CURRENT_FOLDER_ID_OR_EXISTING_FOLDER_ID_OR_TEMP_FOLDER_ID") {
    return state.aiOrganize?.exportData.currentFolderId;
  }
  return parentId;
}

function getAiFolderParentId(folderSpec, tempIds) {
  const parentId = normalizeAiParentId(folderSpec.parentId || state.aiOrganize.exportData.currentFolderId);
  if (state.nodesById.has(parentId) && isFolder(state.nodesById.get(parentId))) return parentId;
  if (tempIds.has(parentId)) return parentId;
  return null;
}

function validateAiOrganizeImport() {
  if (!state.aiOrganize) openAiOrganizeDialog();
  if (state.aiOrganize) state.aiOrganize.previewReady = false;
  aiOrganizeDebugGroup("Validation started", {
    ...getAiDebugState(),
    inputLength: elements.aiImportField.value.length
  });
  let parsed;
  let rawParsed;
  let extractedJsonText;
  const errors = [];
  const warnings = [];

  try {
    aiOrganizeDebug("JSON parse started", { inputLength: elements.aiImportField.value.length });
    const parseResult = parseAiOrganizeInput(elements.aiImportField.value);
    parsed = parseResult.parsed;
    rawParsed = parseResult.rawParsed;
    extractedJsonText = parseResult.extractedJsonText;
    aiOrganizeDebug("JSON parse passed", {
      parsedInput: parsed,
      rawParsedInput: rawParsed,
      extractedLength: extractedJsonText.length,
      unwrapped: parsed !== rawParsed
    });
  } catch (error) {
    aiOrganizeDebug("JSON parse failed", { error, input: elements.aiImportField.value }, "error");
    renderAiValidation(null, ["Result is not valid JSON."], []);
    aiOrganizeDebugGroupEnd();
    return null;
  }

  aiOrganizeDebug("AI result pasted", {
    parsedInput: parsed,
    rawParsedInput: rawParsed,
    foldersToCreate: parsed?.foldersToCreate,
    moves: parsed?.moves,
    unchanged: parsed?.unchanged
  });

  if (parsed?.items && parsed?.currentFolderId && !parsed?.foldersToCreate && !parsed?.moves && !parsed?.unchanged) {
    warnings.push("This looks like the export code, not ChatGPT's returned organization JSON.");
    aiOrganizeDebug("AI result appears to be export input", {
      parsedInput: parsed,
      exportedItemCount: Array.isArray(parsed.items) ? parsed.items.length : undefined
    }, "warn");
  }

  if (!parsed || parsed.version !== 1) {
    errors.push("Result must include version: 1.");
    aiOrganizeDebug("Missing required field", { field: "version", value: parsed?.version }, "warn");
  }
  if (!Array.isArray(parsed.foldersToCreate)) {
    errors.push("foldersToCreate must be an array.");
    aiOrganizeDebug("Missing required field", { field: "foldersToCreate", value: parsed?.foldersToCreate }, "warn");
  }
  if (!Array.isArray(parsed.moves)) {
    errors.push("moves must be an array.");
    aiOrganizeDebug("Missing required field", { field: "moves", value: parsed?.moves }, "warn");
  }
  if (!Array.isArray(parsed.unchanged)) {
    errors.push("unchanged must be an array.");
    aiOrganizeDebug("Missing required field", { field: "unchanged", value: parsed?.unchanged }, "warn");
  }
  if (errors.length) {
    renderAiValidation(parsed, errors, warnings);
    aiOrganizeDebug("Validation failed", { validationErrors: errors, validationWarnings: warnings, parsedInput: parsed }, "error");
    aiOrganizeDebugGroupEnd();
    return null;
  }

  const tempIds = new Set();
  for (const folder of parsed.foldersToCreate) {
    if (!folder.tempId || typeof folder.tempId !== "string") errors.push("Every folder to create needs a string tempId.");
    if (folder.tempId && tempIds.has(folder.tempId)) {
      errors.push(`Duplicate temp folder ID: ${folder.tempId}`);
      aiOrganizeDebug("Duplicate tempId", { tempId: folder.tempId, folder }, "warn");
    }
    if (folder.tempId) tempIds.add(folder.tempId);
    if (!folder.title || typeof folder.title !== "string") errors.push(`Folder ${folder.tempId || ""} needs a title.`);
  }

  const folderParentMap = new Map();
  for (const folder of parsed.foldersToCreate) {
    const parentId = getAiFolderParentId(folder, tempIds);
    if (!parentId) {
      errors.push(`Folder ${folder.tempId} has an invalid parentId.`);
      aiOrganizeDebug("Invalid folder parent", { folder, tempIds: [...tempIds] }, "warn");
    }
    folderParentMap.set(folder.tempId, parentId);
  }
  for (const [tempId, parentId] of folderParentMap) {
    let cursor = parentId;
    const seen = new Set([tempId]);
    while (tempIds.has(cursor)) {
      if (seen.has(cursor)) {
        errors.push(`Folder creation cycle detected at ${tempId}.`);
        aiOrganizeDebug("Invalid folder nesting attempt", { tempId, parentId, seen: [...seen] }, "warn");
        break;
      }
      seen.add(cursor);
      cursor = folderParentMap.get(cursor);
    }
  }

  function tempFolderExistingAncestor(tempId) {
    let cursor = folderParentMap.get(tempId);
    const seen = new Set();
    while (tempIds.has(cursor) && !seen.has(cursor)) {
      seen.add(cursor);
      cursor = folderParentMap.get(cursor);
    }
    return cursor;
  }

  const exportIds = state.aiOrganize.exportIds;
  const moveIds = new Set();
  for (const move of parsed.moves) {
    if (!move.id || !exportIds.has(move.id)) {
      errors.push(`Move references an unknown exported item ID: ${move.id || "(blank)"}`);
      aiOrganizeDebug("Invalid item ID", { move, exportIds: [...exportIds] }, "warn");
    }
    if (move.id && moveIds.has(move.id)) {
      errors.push(`Duplicate move for item ID: ${move.id}`);
      aiOrganizeDebug("Duplicate move ID", { id: move.id, move }, "warn");
    }
    if (move.id) moveIds.add(move.id);
    const targetParentId = normalizeAiParentId(move.targetParentId);
    if (!targetParentId || (!tempIds.has(targetParentId) && !(state.nodesById.has(targetParentId) && isFolder(state.nodesById.get(targetParentId))))) {
      errors.push(`Move for ${move.id || "(blank)"} has an invalid targetParentId.`);
      aiOrganizeDebug("Invalid targetParentId", { move, tempIds: [...tempIds] }, "warn");
    }
    const node = state.nodesById.get(move.id);
    if (node && isFolder(node) && targetParentId === node.id) {
      errors.push(`Folder ${getDisplayTitle(node)} cannot be moved into itself.`);
      aiOrganizeDebug("Folder moved into itself", { move, node: snapshotNode(node) }, "warn");
    }
    if (node && isFolder(node) && state.nodesById.has(targetParentId) && isDescendant(targetParentId, node.id)) {
      errors.push(`Folder ${getDisplayTitle(node)} cannot be moved into one of its child folders.`);
      aiOrganizeDebug("Folder moved into descendant", { move, node: snapshotNode(node), targetParentId }, "warn");
    }
    if (node && isFolder(node) && tempIds.has(targetParentId)) {
      const existingParent = tempFolderExistingAncestor(targetParentId);
      if (existingParent === node.id || (state.nodesById.has(existingParent) && isDescendant(existingParent, node.id))) {
        errors.push(`Folder ${getDisplayTitle(node)} cannot be moved into a new folder inside itself.`);
        aiOrganizeDebug("Folder moved into descendant via temp folder", { move, node: snapshotNode(node), existingParent }, "warn");
      }
    }
  }

  const unchangedIds = new Set();
  for (const id of parsed.unchanged) {
    if (!exportIds.has(id)) {
      errors.push(`unchanged references an unknown exported item ID: ${id}`);
      aiOrganizeDebug("Invalid unchanged ID", { id, exportIds: [...exportIds] }, "warn");
    }
    if (unchangedIds.has(id)) {
      warnings.push(`Duplicate unchanged ID: ${id}`);
      aiOrganizeDebug("Duplicate unchanged ID", { id }, "warn");
    }
    unchangedIds.add(id);
    if (moveIds.has(id)) {
      warnings.push(`Item appears in both moves and unchanged: ${id}`);
      aiOrganizeDebug("Item in moves and unchanged", { id }, "warn");
    }
  }

  const validation = errors.length ? null : {
    parsed,
    foldersToCreate: parsed.foldersToCreate.map(folder => ({
      ...folder,
      parentId: getAiFolderParentId(folder, tempIds),
      index: Number.isInteger(folder.index) ? folder.index : undefined
    })),
    moves: parsed.moves.map(move => ({
      ...move,
      targetParentId: normalizeAiParentId(move.targetParentId),
      index: Number.isInteger(move.index) ? move.index : undefined
    })),
    unchanged: parsed.unchanged
  };

  state.aiOrganize.validation = validation;
  elements.aiApplyButton.disabled = true;
  renderAiValidation(parsed, errors, warnings, validation);
  if (validation) {
    aiOrganizeDebug("Validation passed", {
      foldersToCreate: validation.foldersToCreate,
      moves: validation.moves,
      unchanged: validation.unchanged,
      validationWarnings: warnings
    });
    aiOrganizeDebugTable("Validation moves", validation.moves);
  } else {
    aiOrganizeDebug("Validation failed", { validationErrors: errors, validationWarnings: warnings, parsedInput: parsed }, "error");
  }
  aiOrganizeDebugGroupEnd();
  return validation;
}

function createAiPreviewNode(source, parentId = null) {
  return {
    id: source.id,
    originalId: source.id,
    tempId: null,
    type: source.type,
    title: source.title || "Untitled",
    url: source.url || "",
    parentId,
    parentPreviewId: parentId,
    targetParentId: null,
    children: (source.children || []).map(child => createAiPreviewNode(child, source.id)),
    status: "unchanged",
    badges: new Set(["Unchanged"]),
    checked: false,
    directChecked: false,
    indeterminate: false,
    disabled: source.type !== "folder"
  };
}

function indexAiPreviewNode(node, nodeMap) {
  nodeMap.set(node.id, node);
  for (const child of node.children || []) indexAiPreviewNode(child, nodeMap);
}

function insertAiPreviewChild(parent, child, index) {
  child.parentId = parent.id;
  child.parentPreviewId = parent.id;
  const children = parent.children || (parent.children = []);
  const targetIndex = Number.isInteger(index) ? Math.max(0, Math.min(index, children.length)) : children.length;
  children.splice(targetIndex, 0, child);
}

function removeAiPreviewChild(nodeMap, node) {
  const parent = nodeMap.get(node.parentId);
  if (!parent?.children) return;
  parent.children = parent.children.filter(child => child.id !== node.id);
}

function getAiPreviewParentNode(root, nodeMap, targetParentId) {
  if (targetParentId === root.id) return root;
  if (nodeMap.has(targetParentId)) return nodeMap.get(targetParentId);
  const existing = state.nodesById.get(targetParentId);
  const placeholderId = `external:${targetParentId}`;
  if (nodeMap.has(placeholderId)) return nodeMap.get(placeholderId);
  const placeholder = {
    id: placeholderId,
    type: "folder",
    title: existing ? getDisplayTitle(existing) : targetParentId,
    parentId: root.id,
    parentPreviewId: root.id,
    originalId: targetParentId,
    tempId: null,
    children: [],
    status: "unchanged",
    badges: new Set(["Target"]),
    checked: false,
    directChecked: false,
    indeterminate: false,
    disabled: false
  };
  nodeMap.set(placeholderId, placeholder);
  root.children.push(placeholder);
  return placeholder;
}

function isAiPreviewActionable(node) {
  return node.status === "new-folder" || node.status === "moved";
}

function recalculateAiPreviewNodeState(node) {
  for (const child of node.children || []) recalculateAiPreviewNodeState(child);

  if (node.type !== "folder") {
    node.disabled = !isAiPreviewActionable(node);
    node.indeterminate = false;
    if (node.disabled) node.checked = false;
    return node;
  }

  const selectableChildren = (node.children || []).filter(child => !child.disabled || child.indeterminate || child.checked);
  const hasSelectedChild = selectableChildren.some(child => child.checked || child.indeterminate);
  const allSelectedChildren = selectableChildren.length > 0 && selectableChildren.every(child => child.checked && !child.indeterminate);
  const actionableSelf = isAiPreviewActionable(node);
  node.disabled = !actionableSelf && selectableChildren.length === 0;
  node.indeterminate = hasSelectedChild && !allSelectedChildren && !node.directChecked;
  node.checked = node.directChecked || allSelectedChildren;
  if (node.disabled) {
    node.checked = false;
    node.indeterminate = false;
  }
  return node;
}

function setAiPreviewSubtreeChecked(node, checked) {
  if (!node.disabled) {
    node.checked = checked;
    node.directChecked = isAiPreviewActionable(node) ? checked : node.directChecked;
    node.indeterminate = false;
  }
  for (const child of node.children || []) setAiPreviewSubtreeChecked(child, checked);
}

function findAiPreviewNode(node, id) {
  if (node.id === id) return node;
  for (const child of node.children || []) {
    const found = findAiPreviewNode(child, id);
    if (found) return found;
  }
  return null;
}

function collectAiPreviewNodes(node, output = []) {
  output.push(node);
  for (const child of node.children || []) collectAiPreviewNodes(child, output);
  return output;
}

function createAiApprovalSummary(plan) {
  const changeCount = plan.foldersToCreate.length + plan.moves.length;
  return `${changeCount} of ${plan.totalChangeCount} changes selected`;
}

function buildAiDerivedApplyPlan(previewTree, validation) {
  const nodes = collectAiPreviewNodes(previewTree, []);
  const selectedMoveIds = new Set();
  const includedTempIds = new Set();
  const requiredTempIds = new Set();
  const skippedItemIds = [];
  const unchanged = [];
  const tempFolderMap = new Map(validation.foldersToCreate.map(folder => [folder.tempId, folder]));
  const totalChangeCount = validation.foldersToCreate.length + validation.moves.length;
  for (const node of nodes) {
    node.badges.delete("Required");
    node.badges.delete("Skipped");
  }

  function includeTempAncestors(parentId) {
    let cursor = parentId;
    while (tempFolderMap.has(cursor)) {
      includedTempIds.add(cursor);
      requiredTempIds.add(cursor);
      const parentFolder = tempFolderMap.get(cursor);
      cursor = parentFolder?.parentId;
    }
  }

  for (const node of nodes) {
    if (node.status === "moved") {
      if (node.checked && !node.indeterminate) {
        selectedMoveIds.add(node.originalId);
        includeTempAncestors(node.moveSpec?.targetParentId);
      } else {
        skippedItemIds.push(node.originalId);
        node.badges.add("Skipped");
      }
    }
    if (node.status === "new-folder") {
      if (node.directChecked || node.checked) includedTempIds.add(node.tempId);
      else {
        skippedItemIds.push(node.tempId);
        node.badges.add("Skipped");
      }
    }
    if (node.status === "unchanged") unchanged.push(node.originalId || node.id);
  }

  for (const tempId of [...includedTempIds]) includeTempAncestors(tempFolderMap.get(tempId)?.parentId);

  const foldersToCreate = validation.foldersToCreate
    .filter(folder => includedTempIds.has(folder.tempId))
    .map(folder => ({
      ...folder,
      required: requiredTempIds.has(folder.tempId) && !findAiPreviewNode(previewTree, folder.tempId)?.directChecked
    }));
  for (const folder of foldersToCreate) {
    if (folder.required) findAiPreviewNode(previewTree, folder.tempId)?.badges.add("Required");
  }
  const moves = validation.moves.filter(move => selectedMoveIds.has(move.id));
  const plan = {
    foldersToCreate,
    moves,
    unchanged,
    skippedItemIds,
    requiredTempIds: [...requiredTempIds],
    totalChangeCount,
    selectedChangeCount: foldersToCreate.length + moves.length,
    createdFolderCount: foldersToCreate.length,
    movedBookmarkCount: moves.filter(move => !isFolder(state.nodesById.get(move.id))).length,
    movedFolderCount: moves.filter(move => isFolder(state.nodesById.get(move.id))).length
  };
  aiOrganizeDebug("Derived apply plan", { derivedApplyPlan: plan });
  if (skippedItemIds.length) aiOrganizeDebug("Skipped unchecked items", { skippedItemIds }, "warn");
  if (requiredTempIds.size) aiOrganizeDebug("Required parent folders included due to checked children", { requiredTempIds: [...requiredTempIds] });
  return plan;
}

function refreshAiApprovalState() {
  if (!state.aiOrganize?.previewTree || !state.aiOrganize?.validation) return;
  recalculateAiPreviewNodeState(state.aiOrganize.previewTree);
  const plan = buildAiDerivedApplyPlan(state.aiOrganize.previewTree, state.aiOrganize.validation);
  state.aiOrganize.applyPlan = plan;
  elements.aiApplyButton.disabled = !state.aiOrganize.previewReady;
  const count = elements.aiPreviewOutput.querySelector(".ai-preview-counts");
  if (count) {
    count.textContent = `${createAiApprovalSummary(plan)} · ${plan.createdFolderCount} folders will be created · ${plan.movedBookmarkCount} bookmarks will be moved`;
  }
  aiOrganizeDebug("Selected change count", {
    selectedChangeCount: plan.selectedChangeCount,
    totalChangeCount: plan.totalChangeCount,
    createdFolderCount: plan.createdFolderCount,
    movedBookmarkCount: plan.movedBookmarkCount,
    movedFolderCount: plan.movedFolderCount
  });
}

function handleAiPreviewCheckboxChange(nodeId, checked) {
  const root = state.aiOrganize?.previewTree;
  if (!root) return;
  const node = findAiPreviewNode(root, nodeId);
  if (!node || node.disabled) return;
  aiOrganizeDebug("Preview checkbox state changed", { nodeId, checked, nodeStatus: node.status });
  if (node.type === "folder") setAiPreviewSubtreeChecked(node, checked);
  else {
    node.checked = checked;
    node.directChecked = isAiPreviewActionable(node) ? checked : node.directChecked;
    node.indeterminate = false;
  }
  recalculateAiPreviewNodeState(root);
  aiOrganizeDebug("Parent checkbox state recalculated", { nodeId, rootState: root });
  renderAiPreviewFromState();
}

function buildAiPreviewTree(validation) {
  const exportData = state.aiOrganize.exportData;
  const rootTitle = exportData.currentPath?.[exportData.currentPath.length - 1] || elements.currentFolderName.textContent || "Current folder";
  const root = {
    id: exportData.currentFolderId,
    originalId: exportData.currentFolderId,
    tempId: null,
    type: "folder",
    title: rootTitle,
    parentId: null,
    parentPreviewId: null,
    targetParentId: null,
    children: exportData.items.map(item => createAiPreviewNode(item, exportData.currentFolderId)),
    status: "unchanged",
    badges: new Set(),
    checked: false,
    directChecked: false,
    indeterminate: false,
    disabled: false
  };
  const nodeMap = new Map();
  indexAiPreviewNode(root, nodeMap);

  for (const folder of validation.foldersToCreate) {
    const node = {
      id: folder.tempId,
      originalId: null,
      tempId: folder.tempId,
      type: "folder",
      title: folder.title || "New folder",
      parentId: folder.parentId,
      parentPreviewId: folder.parentId,
      targetParentId: folder.parentId,
      children: [],
      status: "new-folder",
      badges: new Set(["New folder"]),
      checked: true,
      directChecked: true,
      indeterminate: false,
      disabled: false,
      folderSpec: folder
    };
    nodeMap.set(node.id, node);
  }

  for (const folder of validation.foldersToCreate) {
    const node = nodeMap.get(folder.tempId);
    const parent = getAiPreviewParentNode(root, nodeMap, folder.parentId);
    insertAiPreviewChild(parent, node, folder.index);
  }

  for (const move of validation.moves) {
    const node = nodeMap.get(move.id);
    if (!node) continue;
    removeAiPreviewChild(nodeMap, node);
    node.status = "moved";
    node.targetParentId = move.targetParentId;
    node.moveSpec = move;
    node.badges.delete("Unchanged");
    node.badges.add("Move");
    node.checked = true;
    node.directChecked = true;
    node.disabled = false;
    const parent = getAiPreviewParentNode(root, nodeMap, move.targetParentId);
    insertAiPreviewChild(parent, node, move.index);
  }

  for (const id of validation.unchanged) {
    const node = nodeMap.get(id);
    if (node && node.status !== "moved") node.badges.add("Unchanged");
  }

  recalculateAiPreviewNodeState(root);
  return root;
}

function renderAiPreviewNode(node, depth = 0) {
  const wrapper = document.createElement("div");
  wrapper.className = "ai-preview-node";
  const row = document.createElement("div");
  row.className = "ai-preview-row";
  row.style.paddingLeft = `${6 + depth * 18}px`;

  const hasChildren = node.type === "folder" && node.children?.length > 0;
  const toggle = document.createElement(hasChildren ? "button" : "span");
  if (hasChildren) {
    toggle.type = "button";
    toggle.className = "ai-preview-toggle";
    toggle.textContent = "▶";
    toggle.setAttribute("aria-expanded", "true");
  } else {
    toggle.className = "ai-preview-toggle-spacer";
  }

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "ai-preview-checkbox";
  checkbox.checked = !!node.checked;
  checkbox.disabled = !!node.disabled;
  checkbox.indeterminate = !!node.indeterminate;
  checkbox.setAttribute("aria-label", `Approve ${node.title}`);
  checkbox.addEventListener("click", event => event.stopPropagation());
  checkbox.addEventListener("change", event => {
    event.stopPropagation();
    handleAiPreviewCheckboxChange(node.id, checkbox.checked);
  });

  const icon = document.createElement("span");
  icon.className = "ai-preview-icon";
  if (node.type === "folder") {
    icon.textContent = "📁";
  } else if (getFaviconUrl(node.url)) {
    const image = document.createElement("img");
    image.src = getFaviconUrl(node.url);
    image.alt = "";
    icon.append(image);
  } else {
    icon.textContent = "🔖";
  }

  const title = document.createElement("span");
  title.className = "ai-preview-title";
  title.textContent = node.title;

  const badges = document.createElement("span");
  for (const badge of node.badges || []) {
    const label = document.createElement("span");
    label.className = `ai-preview-badge ai-preview-badge-${badge.toLowerCase().replace(/\s+/g, "-")}`;
    label.textContent = badge;
    badges.append(label);
  }

  row.append(toggle, checkbox, icon, title, badges);
  wrapper.append(row);

  if (hasChildren) {
    const children = document.createElement("div");
    children.className = "ai-preview-children";
    for (const child of node.children) children.append(renderAiPreviewNode(child, depth + 1));
    toggle.addEventListener("click", event => {
      event.preventDefault();
      const expanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!expanded));
      children.hidden = expanded;
    });
    wrapper.append(children);
  }

  return wrapper;
}

function renderAiPreviewFromState() {
  const previewTree = state.aiOrganize?.previewTree;
  const validation = state.aiOrganize?.validation;
  if (!previewTree || !validation) {
    renderAiPreviewEmpty();
    return;
  }
  const plan = buildAiDerivedApplyPlan(previewTree, validation);
  state.aiOrganize.applyPlan = plan;
  elements.aiApplyButton.disabled = !state.aiOrganize.previewReady;
  elements.aiPreviewOutput.innerHTML = "";
  const summary = document.createElement("p");
  summary.className = "ai-preview-summary";
  summary.textContent = validation.parsed.summary || "Proposed organization is valid.";
  const counts = document.createElement("div");
  counts.className = "ai-preview-counts";
  counts.textContent = `${createAiApprovalSummary(plan)} · ${plan.createdFolderCount} folders will be created · ${plan.movedBookmarkCount} bookmarks will be moved`;
  const tree = document.createElement("div");
  tree.className = "ai-preview-tree";
  tree.append(renderAiPreviewNode(previewTree));
  elements.aiPreviewOutput.append(summary, counts, tree);
}

function renderAiValidation(parsed, errors, warnings, validation = null) {
  aiOrganizeDebugGroup("Preview generated", {
    hasErrors: errors.length > 0,
    validationErrors: errors,
    validationWarnings: warnings
  });
  elements.aiPreviewOutput.innerHTML = "";
  if (errors.length) {
    setAiValidationMessage(errors[0], "error");
    const list = document.createElement("ul");
    for (const error of errors) {
      const item = document.createElement("li");
      item.textContent = error;
      list.append(item);
    }
    const errorState = document.createElement("div");
    errorState.className = "ai-preview-error";
    errorState.append("The AI result is invalid:", list);
    elements.aiPreviewOutput.append(errorState);
    state.aiOrganize.previewReady = false;
    elements.aiApplyButton.disabled = true;
    aiOrganizeDebugGroupEnd();
    return;
  }

  if (!validation) {
    setAiValidationMessage("Validation passed.", "success");
    renderAiPreviewEmpty();
    state.aiOrganize.previewReady = false;
    elements.aiApplyButton.disabled = true;
    aiOrganizeDebugGroupEnd();
    return;
  }

  setAiValidationMessage(warnings.length ? `Validation passed with ${warnings.length} warning${warnings.length === 1 ? "" : "s"}.` : "Validation passed. Preview is ready.", "success");
  const previewTree = buildAiPreviewTree(validation);
  state.aiOrganize.previewTree = previewTree;
  state.aiOrganize.previewReady = true;
  renderAiPreviewFromState();
  aiOrganizeDebug("Preview generated", {
    foldersToCreate: validation.foldersToCreate,
    moves: validation.moves,
    unchanged: validation.unchanged,
    previewTree
  });
  aiOrganizeDebugTable("Preview folders", validation.foldersToCreate);
  aiOrganizeDebugTable("Preview moves", validation.moves);
  aiOrganizeDebugGroupEnd();
}

async function applyAiOrganizeImport() {
  const validation = state.aiOrganize?.validation || validateAiOrganizeImport();
  if (!validation) return;
  if (!state.aiOrganize.previewReady) {
    renderAiValidation(validation.parsed, [], [], validation);
  }
  if (!state.aiOrganize.previewReady) return;
  const applyPlan = state.aiOrganize.applyPlan || buildAiDerivedApplyPlan(state.aiOrganize.previewTree, validation);
  if (!applyPlan.selectedChangeCount) {
    setAiValidationMessage("Select at least one AI-proposed change before applying.", "error");
    aiOrganizeDebug("Apply failed", { reason: "zero checked changes", derivedApplyPlan: applyPlan }, "warn");
    return;
  }
  aiOrganizeDebugGroup("Apply started", {
    ...getAiDebugState(),
    foldersToCreate: applyPlan.foldersToCreate,
    moves: applyPlan.moves,
    unchanged: applyPlan.unchanged,
    derivedApplyPlan: applyPlan
  });
  const tempToReal = new Map();
  state.aiOrganize.applying = true;
  const createdFolderIds = [];
  const movedItemIds = [];
  const failedMoveIds = [];
  const beforeTreeSnapshot = getAffectedTreeSnapshot();
  const moveSnapshots = applyPlan.moves
    .map(move => state.nodesById.get(move.id))
    .filter(Boolean)
    .map(node => ({ id: node.id, parentId: node.parentId, index: node.index }));
  aiOrganizeDebug("Undo snapshot created", { undoSnapshot: moveSnapshots });
  aiOrganizeDebug("Apply started", { beforeTreeSnapshot });

  try {
    const pending = [...applyPlan.foldersToCreate];
    while (pending.length) {
      const index = pending.findIndex(folder => !applyPlan.foldersToCreate.some(candidate => candidate.tempId === folder.parentId) || tempToReal.has(folder.parentId));
      if (index === -1) throw new Error("Cannot resolve folder creation order.");
      const [folder] = pending.splice(index, 1);
      const parentId = tempToReal.get(folder.parentId) || folder.parentId;
      const createData = { parentId, title: folder.title };
      if (typeof folder.index === "number") createData.index = folder.index;
      aiOrganizeDebug("Folder creation started", { folder, createData });
      const created = await chrome.bookmarks.create(createData);
      aiOrganizeDebug("Folder creation completed", { folder, browserApiResponse: created });
      tempToReal.set(folder.tempId, created.id);
      aiOrganizeDebug("Temp folder ID mapping created", { tempIdToRealIdMap: Object.fromEntries(tempToReal) });
      createdFolderIds.push(created.id);
      aiOrganizeDebug("Bookmark tree refresh started", { reason: "folder-created", folderId: created.id });
      await loadBookmarks();
      aiOrganizeDebug("Bookmark tree refresh completed", { reason: "folder-created", folderId: created.id });
    }

    aiOrganizeDebug("Bookmark/folder moves started", { moves: applyPlan.moves, tempIdToRealIdMap: Object.fromEntries(tempToReal) });
    for (const move of applyPlan.moves) {
      const targetParentId = tempToReal.get(move.targetParentId) || move.targetParentId;
      const moveData = { parentId: targetParentId };
      if (typeof move.index === "number") moveData.index = move.index;
      const beforeNode = state.nodesById.get(move.id);
      aiOrganizeDebug("Individual move started", {
        itemId: move.id,
        oldParentId: beforeNode?.parentId,
        newParentId: targetParentId,
        oldIndex: beforeNode?.index,
        newIndex: move.index,
        moveData
      });
      try {
        const moved = await chrome.bookmarks.move(move.id, moveData);
        movedItemIds.push(move.id);
        aiOrganizeDebug("Individual move completed", {
          itemId: move.id,
          oldParentId: beforeNode?.parentId,
          newParentId: targetParentId,
          oldIndex: beforeNode?.index,
          newIndex: move.index,
          browserApiResponse: moved
        });
        aiOrganizeDebug("Bookmark tree refresh started", { reason: "item-moved", itemId: move.id });
        await loadBookmarks();
        aiOrganizeDebug("Bookmark tree refresh completed", { reason: "item-moved", itemId: move.id });
      } catch (error) {
        failedMoveIds.push(move.id);
        aiOrganizeDebug("Individual move failed", {
          item: move,
          targetParentId,
          error,
          tempIdToRealIdMap: Object.fromEntries(tempToReal)
        }, "error");
        throw error;
      }
    }
  } catch (error) {
    state.aiOrganize.applying = false;
    aiOrganizeDebug("Apply failed", {
      error,
      createdFolderIds,
      movedItemIds,
      failedMoveIds,
      tempIdToRealIdMap: Object.fromEntries(tempToReal),
      beforeTreeSnapshot,
      currentTreeSnapshot: getAffectedTreeSnapshot()
    }, "error");
    showMessageToast("AI organize failed. Some changes may not have applied.");
    aiOrganizeDebug("Bookmark tree refresh started", { reason: "apply-failed" });
    await loadBookmarks();
    aiOrganizeDebug("Bookmark tree refresh completed", { reason: "apply-failed" });
    aiOrganizeDebugGroupEnd();
    return;
  }

  state.undo = {
    type: "ai-organize",
    moves: moveSnapshots,
    createdFolderIds,
    selectedFolderId: state.selectedFolderId
  };
  const undoSnapshot = state.undo;
  aiOrganizeDebug("Undo snapshot created", { undoSnapshot });

  const selectFolderId = createdFolderIds[0] || state.selectedFolderId;
  elements.aiOrganizeDialog.close();
  aiOrganizeDebug("Bookmark tree refresh started", { reason: "apply-completed" });
  await loadBookmarks();
  aiOrganizeDebug("Bookmark tree refresh completed", { reason: "apply-completed" });
  if (state.nodesById.has(selectFolderId)) await activateFolder(selectFolderId, { pushHistory: true });
  aiOrganizeDebug("Apply completed", {
    createdFolderIds,
    movedItemIds,
    failedMoveIds,
    tempIdToRealIdMap: Object.fromEntries(tempToReal),
    beforeTreeSnapshot,
    afterTreeSnapshot: getAffectedTreeSnapshot(selectFolderId)
  });
  showUndoToast(0, "Applied AI organization");
  aiOrganizeDebugGroupEnd();
  if (state.aiOrganize) state.aiOrganize.applying = false;
}

function showDropdown(anchor, items) {
  hideMenus();
  renderMenu(elements.dropdownMenu, items);
  const rect = anchor.getBoundingClientRect();
  elements.dropdownMenu.style.left = `${rect.left}px`;
  elements.dropdownMenu.style.top = `${rect.bottom + 2}px`;
  elements.dropdownMenu.hidden = false;
}

function showContextMenu(x, y, items) {
  hideMenus();
  renderMenu(elements.contextMenu, items);
  elements.contextMenu.style.left = `${x}px`;
  elements.contextMenu.style.top = `${y}px`;
  elements.contextMenu.hidden = false;
}

function renderMenu(menu, items) {
  menu.innerHTML = "";
  const groups = items.every(Array.isArray)
    ? items
    : items.reduce((acc, item) => {
        if (item.separator) {
          if (acc[acc.length - 1]?.length) acc.push([]);
          return acc;
        }
        if (!acc.length) acc.push([]);
        acc[acc.length - 1].push(item);
        return acc;
      }, []);
  const visibleGroups = groups.map(group => group.filter(Boolean)).filter(group => group.length > 0);
  visibleGroups.forEach((group, groupIndex) => {
    if (groupIndex > 0) {
      const separator = document.createElement("div");
      separator.className = "menu-separator";
      menu.append(separator);
    }

    for (const item of group) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "menu-item" + (item.danger ? " danger" : "");
      const label = document.createElement("span");
      label.textContent = item.label;
      button.append(label);
      const shortcut = item.shortcut ? getShortcutLabel(item.shortcut) : "";
      if (shortcut) {
        const shortcutLabel = document.createElement("span");
        shortcutLabel.className = "menu-shortcut";
        shortcutLabel.textContent = shortcut;
        button.append(shortcutLabel);
      }
      button.disabled = !!item.disabled;
      button.addEventListener("click", event => {
        event.stopPropagation();
        hideMenus();
        if (!item.disabled) item.action();
      });
      menu.append(button);
    }
  });
}

function hideMenus() {
  elements.dropdownMenu.hidden = true;
  elements.contextMenu.hidden = true;
}

function fillFolderSelect(excludeId = null) {
  elements.folderSelect.innerHTML = "";
  for (const folder of state.folders) {
    if (folder.id === "0") continue;
    if (excludeId && (folder.id === excludeId || isDescendant(folder.id, excludeId))) continue;

    const option = document.createElement("option");
    option.value = folder.id;
    option.textContent = `${"  ".repeat(Math.max(folder.depth - 1, 0))}${getDisplayTitle(folder)}`;
    elements.folderSelect.append(option);
  }
}

function isDescendant(possibleChildId, parentId) {
  let node = state.nodesById.get(possibleChildId);
  while (node && node.parentId) {
    if (node.parentId === parentId) return true;
    node = state.nodesById.get(node.parentId);
  }
  return false;
}

function openAddBookmarkDialog() {
  state.editing = { mode: "addBookmark" };
  elements.dialogTitle.textContent = "Add bookmark";
  elements.titleField.disabled = false;
  elements.titleField.value = "";
  elements.urlField.value = "";
  elements.urlLabel.hidden = false;
  elements.urlField.required = true;
  elements.moveLabel.hidden = true;
  elements.editDialog.showModal();
  elements.titleField.focus();
}

function openAddFolderDialog() {
  state.editing = { mode: "addFolder" };
  elements.dialogTitle.textContent = "Add folder";
  elements.titleField.disabled = false;
  elements.titleField.value = "";
  elements.urlField.value = "";
  elements.urlLabel.hidden = true;
  elements.urlField.required = false;
  elements.moveLabel.hidden = true;
  elements.editDialog.showModal();
  elements.titleField.focus();
}

function openEditDialog(node) {
  state.editing = { mode: "edit", id: node.id };
  elements.dialogTitle.textContent = isFolder(node) ? "Rename folder" : "Edit bookmark";
  elements.titleField.disabled = false;
  elements.titleField.value = node.title || "";
  elements.urlField.value = node.url || "";
  elements.urlLabel.hidden = isFolder(node);
  elements.urlField.required = !isFolder(node);
  elements.moveLabel.hidden = true;
  elements.editDialog.showModal();
  elements.titleField.focus();
  elements.titleField.select();
}

function openRenameFolderDialog(folder) {
  openEditDialog(folder);
}

function openMoveDialog(target) {
  const nodes = Array.isArray(target) ? target : [target];
  if (nodes.length === 0) return;

  const folderIds = nodes.filter(isFolder).map(node => node.id);
  state.editing = { mode: "move", ids: nodes.map(node => node.id) };
  elements.dialogTitle.textContent = nodes.length > 1 ? `Move ${nodes.length} items` : isFolder(nodes[0]) ? "Move folder" : "Move bookmark";
  elements.titleField.value = nodes.length > 1 ? `${nodes.length} selected items` : nodes[0].title || "";
  elements.titleField.disabled = true;
  elements.urlLabel.hidden = true;
  elements.urlField.required = false;
  elements.moveLabel.hidden = false;
  fillFolderSelect(folderIds[0] || null);
  elements.folderSelect.value = nodes[0].parentId || state.selectedFolderId;
  elements.editDialog.showModal();
  elements.folderSelect.focus();
}

async function saveDialog() {
  const title = elements.titleField.value.trim();
  const url = elements.urlField.value.trim();

  if (!state.editing) return;

  if (state.editing.mode === "addBookmark" || (state.editing.mode === "edit" && url)) {
    try {
      new URL(url);
    } catch {
      elements.urlField.setCustomValidity("Please enter a valid URL.");
      elements.urlField.reportValidity();
      return;
    }
    elements.urlField.setCustomValidity("");
  }

  try {
    if (state.editing.mode === "addBookmark") {
      await chrome.bookmarks.create({ parentId: state.selectedFolderId, title, url });
    }

    if (state.editing.mode === "addFolder") {
      await chrome.bookmarks.create({ parentId: state.selectedFolderId, title });
    }

    if (state.editing.mode === "edit") {
      const node = state.nodesById.get(state.editing.id);
      if (isFolder(node)) {
        await chrome.bookmarks.update(node.id, { title });
      } else {
        await chrome.bookmarks.update(node.id, { title, url });
      }
    }

    if (state.editing.mode === "move") {
      for (const id of state.editing.ids) {
        const node = state.nodesById.get(id);
        if (canModifyNode(node)) {
          await chrome.bookmarks.move(id, { parentId: elements.folderSelect.value });
        }
      }
    }
  } catch {
    showMessageToast("Save failed. Please try again.");
    return;
  }

  elements.titleField.disabled = false;
  elements.editDialog.close();
  state.editing = null;
  await loadBookmarks();
}

function folderHasChildren(folder) {
  return isFolder(folder) && (folder.children || []).length > 0;
}

function getDeleteConfirmAnchor(node) {
  return getVisibleRow(node.id) || (node.id === state.selectedFolderId ? elements.folderTree.querySelector(`[data-id="${CSS.escape(node.id)}"]`) : null);
}

function showDeleteConfirm(nodes) {
  const targets = getTopLevelDeleteNodes(nodes);
  const folder = targets.find(folderHasChildren);
  if (!folder) return false;

  dismissDeleteConfirm();

  const anchor = getDeleteConfirmAnchor(folder);
  const overlay = document.createElement("div");
  overlay.className = "delete-confirm-popover";
  overlay.setAttribute("role", "alertdialog");
  overlay.setAttribute("aria-label", "Confirm folder delete");

  const message = document.createElement("div");
  message.className = "delete-confirm-message";
  message.textContent = "Delete this folder and everything inside it?";

  const actions = document.createElement("div");
  actions.className = "delete-confirm-actions";

  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-confirm-delete";
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", async event => {
    event.preventDefault();
    event.stopPropagation();
    const pending = state.pendingDelete;
    dismissDeleteConfirm();
    if (pending) await performDeleteNodes(pending.nodes);
  });

  const cancelButton = document.createElement("button");
  cancelButton.type = "button";
  cancelButton.textContent = "Cancel";
  cancelButton.addEventListener("click", event => {
    event.preventDefault();
    event.stopPropagation();
    dismissDeleteConfirm();
  });

  actions.append(deleteButton, cancelButton);
  overlay.append(message, actions);
  document.body.append(overlay);

  const rect = anchor?.getBoundingClientRect() || elements.folderTree.getBoundingClientRect();
  const left = Math.min(window.innerWidth - overlay.offsetWidth - 12, Math.max(12, rect.left + 24));
  const top = Math.min(window.innerHeight - overlay.offsetHeight - 12, Math.max(12, rect.bottom + 4));
  overlay.style.left = `${left}px`;
  overlay.style.top = `${top}px`;

  state.pendingDelete = {
    nodes: targets,
    folderId: folder.id,
    overlay
  };

  deleteButton.focus();
  return true;
}

function dismissDeleteConfirm() {
  if (!state.pendingDelete) return;
  state.pendingDelete.overlay?.remove();
  state.pendingDelete = null;
}

function dismissDeleteConfirmOnOutsideClick(event) {
  if (!state.pendingDelete) return false;
  if (state.pendingDelete.overlay?.contains(event.target)) return false;
  dismissDeleteConfirm();
  return true;
}

function snapshotNode(node) {
  return {
    id: node.id,
    parentId: node.parentId,
    index: node.index,
    title: node.title || "",
    url: node.url || null,
    children: (node.children || []).map(snapshotNode)
  };
}

function hasSelectedAncestor(node, ids) {
  let parentId = node.parentId;
  while (parentId) {
    if (ids.has(parentId)) return true;
    const parent = state.nodesById.get(parentId);
    parentId = parent?.parentId;
  }
  return false;
}

function getTopLevelDeleteNodes(nodes) {
  const ids = new Set(nodes.map(node => node.id));
  return nodes
    .filter(node => canModifyNode(node))
    .filter(node => !hasSelectedAncestor(node, ids))
    .sort((a, b) => {
      if (a.parentId === b.parentId) return (b.index || 0) - (a.index || 0);
      return 0;
    });
}

async function deleteNodes(nodes) {
  const targets = getTopLevelDeleteNodes(nodes);
  if (targets.length === 0) return;
  if (targets.some(folderHasChildren)) {
    showDeleteConfirm(targets);
    return;
  }
  await performDeleteNodes(targets);
}

async function performDeleteNodes(nodes) {
  const targets = getTopLevelDeleteNodes(nodes);
  if (targets.length === 0) return;

  dismissDeleteConfirm();

  const snapshots = targets.map(snapshotNode);
  const fallbackFolderId = targets.find(isFolder)?.parentId || state.selectedFolderId || "1";

  state.undo = {
    type: "delete",
    label: targets.length === 1 ? getDisplayTitle(targets[0]) : `${targets.length} items`,
    snapshots,
    selectedFolderId: state.selectedFolderId,
    fallbackFolderId
  };

  try {
    for (const node of targets) {
      if (isFolder(node)) {
        await chrome.bookmarks.removeTree(node.id);
      } else {
        await chrome.bookmarks.remove(node.id);
      }
    }
  } catch {
    showMessageToast("Delete failed. Please try again.");
    await loadBookmarks();
    return;
  }

  if (targets.some(node => node.id === state.selectedFolderId || isDescendant(state.selectedFolderId, node.id))) {
    state.selectedFolderId = fallbackFolderId;
    chrome.storage.local.set({ selectedFolderId: state.selectedFolderId }).catch(() => {});
  }

  clearRowSelection();
  showUndoToast(targets.length);
  await loadBookmarks();
}

function showUndoToast(count, verb = "Deleted") {
  clearTimeout(state.undoTimer);
  const noun = count === 1 ? "item" : "items";
  elements.toastMessage.textContent = count > 0 ? `${verb} ${count} ${noun}` : verb;
  elements.undoButton.hidden = false;
  elements.toast.hidden = false;
  state.undoTimer = setTimeout(() => {
    elements.toast.hidden = true;
    elements.undoButton.hidden = false;
    state.undo = null;
  }, UNDO_TOAST_DURATION_MS);
}

function showMessageToast(message) {
  clearTimeout(state.undoTimer);
  state.undo = null;
  elements.toastMessage.textContent = message;
  elements.undoButton.hidden = true;
  elements.toast.hidden = false;
  state.undoTimer = setTimeout(() => {
    elements.toast.hidden = true;
    elements.undoButton.hidden = false;
  }, 2500);
}

function showStatusToast(message) {
  elements.toastMessage.textContent = message;
  if (state.undo) {
    elements.undoButton.hidden = false;
    elements.toast.hidden = false;
    return;
  }
  clearTimeout(state.undoTimer);
  elements.undoButton.hidden = true;
  elements.toast.hidden = false;
  state.undoTimer = setTimeout(() => {
    elements.toast.hidden = true;
    elements.undoButton.hidden = false;
  }, 2500);
}

async function undoLastAction() {
  if (!state.undo) return;
  if (state.undo.type === "sort") {
    await undoSort();
    return;
  }
  if (state.undo.type === "create-folder-with-selection") {
    await undoCreateFolderWithSelection();
    return;
  }
  if (state.undo.type === "ai-organize") {
    await undoAiOrganize();
    return;
  }
  if (state.undo.type === "paste-copy") {
    await undoPasteCopy();
    return;
  }
  if (state.undo.type === "move") {
    await undoLastMove();
    return;
  }
  await undoLastDelete();
}

async function undoLastDelete() {
  if (!state.undo) return;
  const undoData = state.undo;
  clearTimeout(state.undoTimer);
  elements.toast.hidden = true;
  state.undo = null;

  try {
    for (const snapshot of undoData.snapshots) {
      await restoreSnapshot(snapshot);
    }
  } catch {
    showMessageToast("Undo failed. Some items could not be restored.");
    await loadBookmarks();
    return;
  }

  state.selectedFolderId = undoData.selectedFolderId && state.nodesById.has(undoData.selectedFolderId) ? undoData.selectedFolderId : undoData.fallbackFolderId;
  chrome.storage.local.set({ selectedFolderId: state.selectedFolderId }).catch(() => {});
  clearRowSelection();
  await loadBookmarks();
}

async function undoSort() {
  if (!state.undo || state.undo.type !== "sort") return;
  const undoData = state.undo;
  clearTimeout(state.undoTimer);
  elements.toast.hidden = true;
  state.undo = null;

  try {
    for (const item of undoData.previousOrder) {
      if (!state.nodesById.has(item.id)) {
        sortDebug("undo skipped missing item", { item }, "warn");
        continue;
      }
      if (!state.nodesById.has(item.parentId)) {
        sortDebug("undo skipped missing parent", { item }, "warn");
        continue;
      }
      sortDebug("undo move call", { id: item.id, parentId: item.parentId, index: item.index });
      await chrome.bookmarks.move(item.id, { parentId: item.parentId, index: item.index });
      await loadBookmarks();
    }
  } catch (error) {
    sortDebug("sort undo failed", { error, undoData }, "error");
    showMessageToast("Undo sort failed. Refreshing bookmark order.");
    await loadBookmarks();
    return;
  }

  clearRowSelection();
  await loadBookmarks();
  if (state.nodesById.has(undoData.folderId)) await activateFolder(undoData.folderId, { pushHistory: false, clearSelection: true, showPreviewPlaceholder: false });
}

async function undoCreateFolderWithSelection() {
  if (!state.undo || state.undo.type !== "create-folder-with-selection") return;
  const undoData = state.undo;
  clearTimeout(state.undoTimer);
  elements.toast.hidden = true;
  state.undo = null;

  try {
    for (const move of [...undoData.moves].reverse()) {
      if (state.nodesById.has(move.id) && state.nodesById.has(move.parentId)) {
        const moveData = { parentId: move.parentId };
        if (typeof move.index === "number") moveData.index = move.index;
        await chrome.bookmarks.move(move.id, moveData);
        await loadBookmarks();
      }
    }

    const folder = state.nodesById.get(undoData.folderId);
    if (folder && isFolder(folder) && (folder.children || []).length === 0) {
      await chrome.bookmarks.removeTree(folder.id);
    }
  } catch {
    showMessageToast("Undo failed. Some items could not be moved back.");
    await loadBookmarks();
    return;
  }

  state.selectedFolderId = undoData.selectedFolderId && state.nodesById.has(undoData.selectedFolderId) ? undoData.selectedFolderId : undoData.folderParentId;
  chrome.storage.local.set({ selectedFolderId: state.selectedFolderId }).catch(() => {});
  clearRowSelection();
  await loadBookmarks();
}

async function undoAiOrganize() {
  if (!state.undo || state.undo.type !== "ai-organize") return;
  const undoData = state.undo;
  aiOrganizeDebugGroup("Rollback started", { undoSnapshot: undoData, beforeTreeSnapshot: getAffectedTreeSnapshot() });
  clearTimeout(state.undoTimer);
  elements.toast.hidden = true;
  state.undo = null;

  try {
    for (const move of [...undoData.moves].reverse()) {
      if (state.nodesById.has(move.id) && state.nodesById.has(move.parentId)) {
        const moveData = { parentId: move.parentId };
        if (typeof move.index === "number") moveData.index = move.index;
        await chrome.bookmarks.move(move.id, moveData);
        aiOrganizeDebug("Individual move completed", { rollback: true, move, moveData });
        await loadBookmarks();
      }
    }
    for (const folderId of [...undoData.createdFolderIds].reverse()) {
      const folder = state.nodesById.get(folderId);
      if (folder && isFolder(folder) && (folder.children || []).length === 0) {
        await chrome.bookmarks.removeTree(folder.id);
        aiOrganizeDebug("Rollback removed created folder", { folderId });
        await loadBookmarks();
      }
    }
  } catch (error) {
    aiOrganizeDebug("Rollback failed", { error, undoSnapshot: undoData, currentTreeSnapshot: getAffectedTreeSnapshot() }, "error");
    showMessageToast("Undo failed. Some items could not be moved back.");
    await loadBookmarks();
    aiOrganizeDebugGroupEnd();
    return;
  }

  state.selectedFolderId = undoData.selectedFolderId && state.nodesById.has(undoData.selectedFolderId) ? undoData.selectedFolderId : state.selectedFolderId;
  chrome.storage.local.set({ selectedFolderId: state.selectedFolderId }).catch(() => {});
  clearRowSelection();
  await loadBookmarks();
  aiOrganizeDebug("Rollback completed", { afterTreeSnapshot: getAffectedTreeSnapshot() });
  aiOrganizeDebugGroupEnd();
}

async function undoPasteCopy() {
  if (!state.undo || state.undo.type !== "paste-copy") return;
  const undoData = state.undo;
  clearTimeout(state.undoTimer);
  elements.toast.hidden = true;
  state.undo = null;

  try {
    for (const id of [...undoData.createdIds].reverse()) {
      const node = state.nodesById.get(id);
      if (!node) continue;
      if (isFolder(node)) await chrome.bookmarks.removeTree(id);
      else await chrome.bookmarks.remove(id);
      await loadBookmarks();
    }
  } catch {
    showMessageToast("Undo failed. Some pasted items could not be removed.");
    await loadBookmarks();
    return;
  }

  state.selectedFolderId = undoData.selectedFolderId && state.nodesById.has(undoData.selectedFolderId) ? undoData.selectedFolderId : state.selectedFolderId;
  chrome.storage.local.set({ selectedFolderId: state.selectedFolderId }).catch(() => {});
  clearRowSelection();
  await loadBookmarks();
}

async function undoLastMove() {
  if (!state.undo || state.undo.type !== "move") return;
  const undoData = state.undo;
  clearTimeout(state.undoTimer);
  elements.toast.hidden = true;
  state.undo = null;

  try {
    for (const move of [...undoData.moves].reverse()) {
      if (state.nodesById.has(move.id) && state.nodesById.has(move.parentId)) {
        const moveData = { parentId: move.parentId };
        if (typeof move.index === "number") moveData.index = move.index;
        await chrome.bookmarks.move(move.id, moveData);
        await loadBookmarks();
      }
    }
  } catch {
    showMessageToast("Undo failed. Some items could not be moved back.");
    await loadBookmarks();
    return;
  }

  state.selectedFolderId = undoData.selectedFolderId && state.nodesById.has(undoData.selectedFolderId) ? undoData.selectedFolderId : state.selectedFolderId;
  chrome.storage.local.set({ selectedFolderId: state.selectedFolderId }).catch(() => {});
  clearRowSelection();
  await loadBookmarks();
}

async function restoreSnapshot(snapshot, overrideParentId = null) {
  const parentId = overrideParentId || (state.nodesById.has(snapshot.parentId) ? snapshot.parentId : state.undo?.fallbackFolderId || "1");
  const createData = {
    parentId,
    title: snapshot.title
  };

  if (typeof snapshot.index === "number") createData.index = snapshot.index;
  if (snapshot.url) createData.url = snapshot.url;

  const created = await chrome.bookmarks.create(createData);
  await loadBookmarks();

  for (const child of snapshot.children || []) {
    await restoreSnapshot(child, created.id);
  }
}

function isTextEditingTarget(target = document.activeElement) {
  if (!target) return false;
  const element = target instanceof HTMLElement ? target : null;
  if (!element) return false;
  const tagName = element.tagName.toLowerCase();
  return tagName === "input" || tagName === "textarea" || element.isContentEditable || !!element.closest("[contenteditable='true']");
}

async function handleSharedShortcuts(event) {
  if (isTextEditingTarget(event.target)) return false;

  if (isCopyShortcut(event)) {
    const selections = getModifiableSelections();
    if (selections.length > 0) {
      event.preventDefault();
      copyNodes(selections);
    }
    return true;
  }

  if (isCutShortcut(event)) {
    const selections = getModifiableSelections();
    if (selections.length > 0) {
      event.preventDefault();
      cutNodes(selections);
    }
    return true;
  }

  if (isUndoShortcut(event)) {
    if (state.undo) {
      event.preventDefault();
      await undoLastAction();
    }
    return true;
  }

  if (isDeleteShortcut(event)) {
    const selections = getDeleteShortcutSelections();
    if (selections.length > 0) {
      event.preventDefault();
      await deleteNodes(selections);
    }
    return true;
  }

  if (event.key === "F2") {
    const selections = getModifiableSelections();
    if (selections.length === 1) {
      event.preventDefault();
      startInlineEdit(selections[0].id, "title", state.selectionScope === "folders" ? "folders" : "content");
    }
    return true;
  }

  return false;
}

async function handleFolderTreeKeydown(event) {
  if (elements.editDialog.open) return;
  if (isTextEditingTarget(event.target)) return;

  if (isSelectAllShortcut(event)) {
    event.preventDefault();
    state.selectedRowIds = new Set(state.folders.filter(folder => folder.id !== "0").map(folder => folder.id));
    state.anchorRowId = [...state.selectedRowIds][0] || null;
    state.selectionScope = "folders";
    renderFolders();
    renderContent();
    return;
  }

  if (isPasteShortcut(event)) {
    const folder = state.nodesById.get(state.selectedFolderId);
    if (canPasteInto(folder)) {
      event.preventDefault();
      await pasteClipboard(folder.id);
    }
    return;
  }

  if (await handleSharedShortcuts(event)) return;

  if (event.key === "Enter") {
    const node = getFocusedSelectionNode();
    if (node && isFolder(node)) {
      event.preventDefault();
      await openNode(node);
    }
    return;
  }

  if (event.key === "ArrowRight") {
    const node = state.nodesById.get(state.selectedFolderId);
    if (node && state.collapsedFolderIds.has(node.id)) {
      event.preventDefault();
      toggleFolderCollapsed(node.id);
    }
    return;
  }

  if (event.key === "ArrowLeft") {
    const node = state.nodesById.get(state.selectedFolderId);
    if (node) {
      event.preventDefault();
      const hasFolders = (node.children || []).some(isFolder);
      if (hasFolders && !state.collapsedFolderIds.has(node.id)) {
        toggleFolderCollapsed(node.id);
      }
    }
    return;
  }
}

async function handleContentKeydown(event) {
  if (elements.editDialog.open) return;
  if (isTextEditingTarget(event.target)) return;

  if (isSelectAllShortcut(event)) {
    event.preventDefault();
    state.selectedRowIds = new Set(state.visibleItems.map(item => item.id));
    state.anchorRowId = state.visibleItems[0]?.id || null;
    state.selectionScope = "content";
    renderContent();
    return;
  }

  if (isPasteShortcut(event)) {
    const pasteTarget = getPasteTargetFolder();
    if (canPasteInto(pasteTarget)) {
      event.preventDefault();
      await pasteClipboard(pasteTarget.id);
    }
    return;
  }

  if (await handleSharedShortcuts(event)) return;

  if (event.key === "Enter") {
    const node = getFocusedSelectionNode();
    if (node) {
      event.preventDefault();
      if (state.selectedRowIds.size > 1) {
        openSelectedBookmarks(getModifiableSelections());
      } else {
        await openNode(node);
      }
    }
    return;
  }

  if (event.key === "ArrowDown" || event.key === "ArrowUp") {
    event.preventDefault();
    moveKeyboardSelection(event.key === "ArrowDown" ? 1 : -1, event.shiftKey);
    return;
  }

  if (event.key === "Home" || event.key === "End") {
    event.preventDefault();
    moveKeyboardSelection(event.key === "Home" ? "first" : "last", event.shiftKey);
    return;
  }

  if (event.altKey && event.key === "ArrowUp") {
    event.preventDefault();
    await goToParentFolder();
  }
}

function moveKeyboardSelection(direction, keepRange) {
  if (state.visibleItems.length === 0) return;
  const visibleIds = state.visibleItems.map(item => item.id);
  const currentId = state.anchorRowId && visibleIds.includes(state.anchorRowId) ? state.anchorRowId : [...state.selectedRowIds].find(id => visibleIds.includes(id));
  let nextIndex = currentId ? visibleIds.indexOf(currentId) : 0;

  if (direction === "first") nextIndex = 0;
  else if (direction === "last") nextIndex = visibleIds.length - 1;
  else nextIndex = Math.max(0, Math.min(visibleIds.length - 1, nextIndex + direction));

  const nextId = visibleIds[nextIndex];
  if (keepRange && state.anchorRowId && visibleIds.includes(state.anchorRowId)) {
    const anchorIndex = visibleIds.indexOf(state.anchorRowId);
    const [from, to] = anchorIndex < nextIndex ? [anchorIndex, nextIndex] : [nextIndex, anchorIndex];
    state.selectedRowIds.clear();
    for (let index = from; index <= to; index += 1) {
      state.selectedRowIds.add(visibleIds[index]);
    }
  } else {
    state.selectedRowIds.clear();
    state.selectedRowIds.add(nextId);
    state.anchorRowId = nextId;
  }
  state.selectionScope = "content";

  renderContent();
  scrollRowIntoView(nextId);
  const node = state.nodesById.get(nextId);
  if (node && !isFolder(node)) schedulePreview(node);
  else if (state.preview.open) showPreviewMessage("Pick a bookmark to preview it.");
}

function scrollRowIntoView(id) {
  const row = elements.contentList.querySelector(`[data-id="${CSS.escape(id)}"]`);
  if (row) row.scrollIntoView({ block: "nearest" });
}

async function goToParentFolder() {
  const folder = state.nodesById.get(state.selectedFolderId);
  if (!folder?.parentId || folder.id === "0") return;
  await activateFolder(folder.parentId);
}

elements.editDialog.addEventListener("close", () => {
  elements.titleField.disabled = false;
  state.editing = null;
});
