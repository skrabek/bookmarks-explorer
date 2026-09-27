import { $, isMac, isPrimaryModifier, isTextField } from "./dom.js";
import { canModifyNode, getNode, isFolder, ROOT_ID, state } from "./state.js";
import {
  clearSelection,
  getListElement,
  getSelectedNodes,
  moveFocus,
  pageSize,
  selectAll,
  selectOnly,
  selectRangeTo,
  toggleSelected,
  typeAhead,
  updateSelectionClasses
} from "./list.js";
import { getTreeElement, getTreeRow, getVisibleFolders, hasSubfolders, scrollTreeRowIntoView, setCollapsed, updateTreeClasses } from "./tree.js";
import { goUp, navigateTo } from "./nav.js";
import { startInlineEdit } from "./inline-edit.js";
import { trackPotentialDrag, justFinishedDrag } from "./dnd.js";
import { justFinishedMarquee, startMarquee } from "./marquee.js";
import { isMenuOpen, openContextMenu, toggleDropdown } from "./menu.js";
import { getBlankMenu, getFoldersMenu, getItemMenu, getOrganizeMenu, getSortItems, getTreeMenu } from "./contextmenus.js";
import { copyNodes, currentFolder, cutNodes, deleteNodes, duplicateNodes, getPasteTarget, openNode, openSelection, pasteInto } from "./actions.js";
import { matches } from "./shortcuts.js";
import { undo } from "./undo.js";
import { focusSearch } from "./search.js";
import { setPreviewOpen } from "./preview.js";
import { openAiOrganize } from "./ai.js";

let deferredSelectId = null;
let keyboardMenu = false;

function anyDialogOpen() {
  return !!document.querySelector("dialog[open]");
}

// ---------- Content list ----------

function bindList() {
  const list = getListElement();

  list.addEventListener("pointerdown", event => {
    if (event.target.closest(".inline-edit")) return;
    if (event.button === 1) {
      event.preventDefault(); // no autoscroll cursor on middle-click
      return;
    }
    if (event.button !== 0) return;
    const row = event.target.closest(".content-row");
    const toggle = isPrimaryModifier(event);
    if (!row) {
      startMarquee(event, toggle || event.shiftKey);
      return;
    }
    const id = row.dataset.id;
    const soleSelected = state.selectionScope === "content" && state.selection.size === 1 && state.selection.has(id);
    deferredSelectId = null;
    if (toggle) toggleSelected(id);
    else if (event.shiftKey) selectRangeTo(id);
    else if (state.selectionScope === "content" && state.selection.has(id) && state.selection.size > 1) deferredSelectId = id;
    else if (!soleSelected) selectOnly(id);
    else {
      state.focusId = id;
      updateSelectionClasses();
    }
    if (!toggle && !event.shiftKey) trackPotentialDrag(event, id, "content");
  });

  list.addEventListener("pointerup", event => {
    if (event.button !== 0) return;
    if (justFinishedDrag() || justFinishedMarquee()) {
      deferredSelectId = null;
      return;
    }
    if (deferredSelectId) {
      selectOnly(deferredSelectId);
      deferredSelectId = null;
    }
  });

  // Double-click a name or URL to edit it in place; double-click the icon (or the rest of
  // the row) to open the bookmark or folder.
  list.addEventListener("dblclick", event => {
    const row = event.target.closest(".content-row");
    if (!row || event.target.closest(".inline-edit") || event.shiftKey || isPrimaryModifier(event)) return;
    const node = getNode(row.dataset.id);
    const field = event.target.closest("[data-field]")?.dataset.field;
    if (field && canModifyNode(node)) {
      window.getSelection()?.removeAllRanges();
      startInlineEdit(node.id, field, "content");
      return;
    }
    openNode(node);
  });

  list.addEventListener("auxclick", event => {
    if (event.button !== 1) return;
    const node = getNode(event.target.closest(".content-row")?.dataset.id);
    if (!node) return;
    event.preventDefault();
    if (isFolder(node)) navigateTo(node.id);
    else openNode(node, { background: true });
  });

  list.addEventListener("contextmenu", event => {
    if (event.target.closest(".inline-edit")) return;
    const fromKeyboard = keyboardMenu;
    keyboardMenu = false;
    const row = fromKeyboard ? null : event.target.closest(".content-row");
    if (row) {
      const id = row.dataset.id;
      if (!(state.selectionScope === "content" && state.selection.has(id))) selectOnly(id);
      openContextMenu(event, getItemMenu(getNode(id)));
      return;
    }
    const focused = getNode(state.focusId);
    if (fromKeyboard && focused && state.selection.size) {
      openContextMenu(event, getItemMenu(focused), { keyboard: true });
      return;
    }
    openContextMenu(event, getBlankMenu(), { keyboard: fromKeyboard });
  });

  list.addEventListener("keydown", handleListKeydown);
  list.addEventListener("focus", () => {
    if (state.selectionScope !== "content") {
      state.selectionScope = "content";
      updateSelectionClasses();
    }
  });
}

function handleListKeydown(event) {
  if (isTextField(event.target)) return;
  const extend = event.shiftKey;
  const ctrlOnly = isPrimaryModifier(event) && !event.shiftKey;

  switch (event.key) {
    case "ArrowDown":
    case "ArrowUp":
      if (event.altKey) return;
      event.preventDefault();
      moveFocus(event.key === "ArrowDown" ? 1 : -1, { extend, toggle: ctrlOnly });
      return;
    case "Home":
    case "End":
      event.preventDefault();
      moveFocus(event.key === "Home" ? "first" : "last", { extend });
      return;
    case "PageDown":
    case "PageUp":
      event.preventDefault();
      moveFocus((event.key === "PageDown" ? 1 : -1) * pageSize(), { extend });
      return;
    case " ":
      if (ctrlOnly && state.focusId) {
        event.preventDefault();
        toggleSelected(state.focusId);
      }
      return;
    case "Enter": {
      const nodes = getSelectedNodes();
      if (!nodes.length) return;
      event.preventDefault();
      if (event.shiftKey && nodes.length === 1 && !isFolder(nodes[0])) openNode(nodes[0], { background: true });
      else openSelection(nodes);
      return;
    }
    case "Backspace":
      if (!isMac() && !event.ctrlKey && !event.altKey) {
        event.preventDefault();
        goUp();
      }
      return;
    case "Escape":
      if (state.selection.size) {
        event.preventDefault();
        clearSelection();
      }
      return;
    case "ArrowLeft":
      if (!event.altKey && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        getTreeElement().focus();
      }
      return;
    default:
      break;
  }

  if (matches.selectAll(event)) {
    event.preventDefault();
    selectAll();
    return;
  }
  if (matches.rename(event)) {
    const [node] = getSelectedNodes();
    if (node && state.selection.size === 1) {
      event.preventDefault();
      startInlineEdit(node.id, "title", "content");
    }
    return;
  }
  if (matches.delete(event)) {
    const nodes = getSelectedNodes();
    if (nodes.length) {
      event.preventDefault();
      deleteNodes(nodes);
    }
    return;
  }
  if (matches.copy(event)) {
    const nodes = getSelectedNodes();
    if (nodes.length) {
      event.preventDefault();
      copyNodes(nodes);
    }
    return;
  }
  if (matches.cut(event)) {
    const nodes = getSelectedNodes().filter(canModifyNode);
    if (nodes.length) {
      event.preventDefault();
      cutNodes(nodes);
    }
    return;
  }
  if (matches.duplicate(event)) {
    const nodes = getSelectedNodes().filter(canModifyNode);
    event.preventDefault();
    if (nodes.length) duplicateNodes(nodes);
    return;
  }
  if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== " ") {
    typeAhead(event.key);
  }
}

// ---------- Folder tree ----------

let lastTreeKeyNavAt = 0;

function bindTree() {
  const tree = getTreeElement();

  tree.addEventListener("pointerdown", event => {
    if (event.target.closest(".inline-edit")) return;
    const row = event.target.closest(".folder-row");
    if (!row || event.button !== 0) return;
    const id = row.dataset.id;
    if (event.target.closest(".twisty.expandable")) {
      event.preventDefault();
      setCollapsed(id, !state.collapsed.has(id));
      return;
    }
    trackPotentialDrag(event, id, "folders");
  });

  tree.addEventListener("click", event => {
    const row = event.target.closest(".folder-row");
    if (!row || justFinishedDrag() || event.target.closest(".inline-edit, .twisty.expandable")) return;
    navigateTo(row.dataset.id);
  });

  // Double-click a folder's name to rename it; double-click its icon to expand/collapse.
  tree.addEventListener("dblclick", event => {
    const row = event.target.closest(".folder-row");
    if (!row || event.target.closest(".twisty, .inline-edit")) return;
    const folder = getNode(row.dataset.id);
    if (event.target.closest("[data-field]") && canModifyNode(folder)) {
      window.getSelection()?.removeAllRanges();
      startInlineEdit(folder.id, "title", "folders");
      return;
    }
    if (hasSubfolders(folder)) setCollapsed(folder.id, !state.collapsed.has(folder.id));
  });

  tree.addEventListener("contextmenu", event => {
    if (event.target.closest(".inline-edit")) return;
    const fromKeyboard = keyboardMenu;
    keyboardMenu = false;
    const row = fromKeyboard ? getTreeRow(state.currentFolderId) : event.target.closest(".folder-row");
    const folder = getNode(row?.dataset.id);
    if (!folder) {
      event.preventDefault();
      return;
    }
    state.treeFocusId = folder.id;
    updateTreeClasses();
    openContextMenu(event, getTreeMenu(folder), {
      keyboard: fromKeyboard,
      onClose: () => {
        state.treeFocusId = null;
        updateTreeClasses();
      }
    });
  });

  tree.addEventListener("keydown", handleTreeKeydown);
  tree.addEventListener("focus", () => {
    scrollTreeRowIntoView(state.currentFolderId);
  });
}

function treeNavigate(id) {
  const push = Date.now() - lastTreeKeyNavAt > 1200;
  lastTreeKeyNavAt = Date.now();
  navigateTo(id, { push });
  scrollTreeRowIntoView(id);
}

function handleTreeKeydown(event) {
  if (isTextField(event.target)) return;
  const visible = getVisibleFolders().map(entry => entry.folder);
  const index = visible.findIndex(folder => folder.id === state.currentFolderId);
  const folder = getNode(state.currentFolderId);

  switch (event.key) {
    case "ArrowDown":
    case "ArrowUp": {
      if (event.altKey) return;
      event.preventDefault();
      const next = visible[Math.max(0, Math.min(visible.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)))];
      if (next) treeNavigate(next.id);
      return;
    }
    case "Home":
    case "End": {
      event.preventDefault();
      const next = event.key === "Home" ? visible[0] : visible[visible.length - 1];
      if (next) treeNavigate(next.id);
      return;
    }
    case "ArrowRight":
      event.preventDefault();
      if (hasSubfolders(folder)) {
        if (state.collapsed.has(folder.id)) setCollapsed(folder.id, false);
        else treeNavigate(folder.children.find(isFolder).id);
      } else {
        getListElement().focus();
      }
      return;
    case "ArrowLeft":
      event.preventDefault();
      if (hasSubfolders(folder) && !state.collapsed.has(folder.id)) setCollapsed(folder.id, true);
      else if (folder?.parentId && folder.parentId !== ROOT_ID) treeNavigate(folder.parentId);
      return;
    case "Enter":
      event.preventDefault();
      getListElement().focus();
      if (!state.selection.size) moveFocus("first");
      return;
    default:
      break;
  }

  if (matches.rename(event)) {
    event.preventDefault();
    startInlineEdit(folder.id, "title", "folders");
  } else if (matches.delete(event)) {
    event.preventDefault();
    deleteNodes([folder]);
  } else if (matches.copy(event)) {
    event.preventDefault();
    copyNodes([folder]);
  } else if (matches.cut(event)) {
    event.preventDefault();
    cutNodes([folder]);
  }
}

// ---------- Toolbar, global shortcuts, clipboard ----------

function bindToolbar() {
  $("#organizeButton").addEventListener("click", event => toggleDropdown(event.currentTarget, getOrganizeMenu));
  $("#foldersMenuButton").addEventListener("click", event => toggleDropdown(event.currentTarget, getFoldersMenu));
  $("#sortButton").addEventListener("click", event => toggleDropdown(event.currentTarget, getSortItems));
  $("#aiOrganizeButton").addEventListener("click", () => {
    const selected = getSelectedNodes();
    const folder = currentFolder();
    if (selected.length) openAiOrganize(selected, null);
    else openAiOrganize(folder?.children || [], folder?.id);
  });
}

function bindGlobal() {
  document.addEventListener("keydown", event => {
    if (event.key === "ContextMenu" || (event.shiftKey && event.key === "F10")) {
      // The browser follows up with a contextmenu event; remember it came from the keyboard.
      keyboardMenu = true;
      setTimeout(() => {
        keyboardMenu = false;
      }, 300);
      return;
    }
    if (anyDialogOpen() || isMenuOpen()) return;

    if (matches.search(event)) {
      event.preventDefault();
      focusSearch();
      return;
    }
    if (matches.preview(event)) {
      event.preventDefault();
      setPreviewOpen(!state.preview.open);
      return;
    }
    if (isTextField(event.target)) return;
    if (matches.undo(event)) {
      event.preventDefault();
      undo();
      return;
    }
    if (matches.up(event)) {
      event.preventDefault();
      goUp();
      return;
    }
    // Typing anywhere outside a text field lands in the list, not on <body>.
    if (event.target === document.body && ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      getListElement().focus();
      handleListKeydown(event);
    }
  });

  document.addEventListener("paste", event => {
    if (anyDialogOpen() || isTextField(event.target)) return;
    const text = event.clipboardData?.getData("text/plain") || "";
    const inTree = getTreeElement().contains(event.target);
    const target = inTree ? currentFolder() : getPasteTarget();
    if (!state.clipboard && !text.trim()) return;
    event.preventDefault();
    pasteInto(target, text);
  });

  // Prevent the mouse "back" button from leaving the manager when there's no folder history left.
  document.addEventListener("mouseup", event => {
    if ((event.button === 3 && $("#backButton").disabled) || (event.button === 4 && $("#forwardButton").disabled)) {
      event.preventDefault();
    }
  });
}

export function initInteractions() {
  bindList();
  bindTree();
  bindToolbar();
  bindGlobal();
}

