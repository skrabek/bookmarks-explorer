import { h } from "./dom.js";
import { batch, bookmarks } from "./api.js";
import { canModifyNode, getDefaultFolderName, getDisplayTitle, getNode, isFolder, normalizeUrl, parseUrl, state } from "./state.js";
import { renderContent, getListElement } from "./list.js";
import { renderTree, getTreeElement } from "./tree.js";
import { pushUndo } from "./undo.js";
import { showErrorToast } from "./toast.js";
import { resolveId } from "./ops.js";

export function startInlineEdit(id, field = "title", pane = "content") {
  const node = getNode(id);
  if (!canModifyNode(node)) return false;
  if (field === "url" && isFolder(node)) field = "title";
  if (state.inlineEdit) commitInlineEdit();
  const original = field === "url" ? node.url || "" : node.title || "";
  state.inlineEdit = { id, field, pane, value: field === "url" ? original : getDisplayTitle(node), original, fresh: true, isNew: false };
  rerender(pane);
  return true;
}

export function markInlineEditAsNew() {
  if (state.inlineEdit) state.inlineEdit.isNew = true;
}

function rerender(pane) {
  if (pane === "folders") renderTree();
  else renderContent();
}

export function renderInlineInput(edit) {
  const input = h("input.inline-edit", {
    type: "text",
    value: edit.value,
    spellcheck: false,
    "aria-label": edit.field === "url" ? "Edit URL" : "Edit name"
  });
  input.addEventListener("input", () => {
    edit.value = input.value;
    input.classList.remove("invalid");
  });
  input.addEventListener("keydown", event => {
    event.stopPropagation();
    if (event.key === "Enter") {
      event.preventDefault();
      commitInlineEdit({ refocus: true });
    } else if (event.key === "Escape") {
      event.preventDefault();
      cancelInlineEdit({ refocus: true });
    } else if (event.key === "Tab" && edit.pane === "content") {
      const node = getNode(edit.id);
      if (node && !isFolder(node)) {
        event.preventDefault();
        const nextField = edit.field === "title" ? "url" : "title";
        commitInlineEdit().then(ok => {
          if (ok) startInlineEdit(edit.id, nextField, "content");
        });
      }
    }
  });
  input.addEventListener("blur", () => {
    if (!input.isConnected || state.inlineEdit !== edit || !document.hasFocus()) return;
    commitInlineEdit();
  });
  for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu"]) {
    input.addEventListener(type, event => event.stopPropagation());
  }
  requestAnimationFrame(() => {
    if (state.inlineEdit !== edit || !input.isConnected) return;
    input.focus({ preventScroll: false });
    if (edit.fresh) {
      edit.fresh = false;
      input.select();
    }
  });
  return input;
}

export function cancelInlineEdit({ refocus = false } = {}) {
  const edit = state.inlineEdit;
  if (!edit) return;
  state.inlineEdit = null;
  rerender(edit.pane);
  if (refocus) focusPane(edit.pane);
}

function focusPane(pane) {
  (pane === "folders" ? getTreeElement() : getListElement()).focus({ preventScroll: true });
}

export async function commitInlineEdit({ refocus = false } = {}) {
  const edit = state.inlineEdit;
  if (!edit) return true;
  const node = getNode(edit.id);
  if (!node) {
    cancelInlineEdit();
    return true;
  }

  let changes;
  if (edit.field === "url") {
    const url = normalizeUrl(edit.value);
    if (!url || !parseUrl(url)) {
      showErrorToast(url ? "That doesn't look like a valid URL." : "URL can't be empty.");
      const input = document.querySelector(".inline-edit");
      input?.classList.add("invalid");
      input?.focus();
      return false;
    }
    if (url === edit.original) {
      cancelInlineEdit({ refocus });
      return true;
    }
    changes = { url };
  } else {
    const title = edit.value.trim() || (isFolder(node) ? getDefaultFolderName(node) : "") || "";
    if (title === edit.original) {
      cancelInlineEdit({ refocus });
      return true;
    }
    changes = { title };
  }

  state.inlineEdit = null;
  const previous = edit.field === "url" ? { url: node.url } : { title: node.title };
  try {
    await batch(() => bookmarks.update(node.id, changes));
    if (!edit.isNew) {
      const label = edit.field === "url" ? "Edited URL" : `Renamed to “${changes.title}”`;
      pushUndo(label, () => bookmarks.update(resolveId(node.id), previous));
    }
  } catch {
    showErrorToast("Couldn't save that change.");
    rerender(edit.pane);
  }
  if (refocus) focusPane(edit.pane);
  return true;
}

export function isEditing() {
  return !!state.inlineEdit;
}
