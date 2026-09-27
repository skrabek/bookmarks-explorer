import { $, h } from "./dom.js";
import { getDisplayTitle, getNode, isDescendant, isFolder, normalizeUrl, parseUrl, ROOT_ID, state, canAddInto } from "./state.js";

// ---------- Generic confirm ----------

export function confirmDialog({ title, message, confirmLabel = "Delete", danger = true }) {
  const dialog = $("#confirmDialog");
  $("#confirmTitle").textContent = title;
  $("#confirmMessage").textContent = message;
  const accept = $("#confirmAcceptButton");
  accept.textContent = confirmLabel;
  accept.className = `button ${danger ? "button-danger" : "button-primary"}`;
  dialog.returnValue = "";
  dialog.showModal();
  accept.focus();
  return new Promise(resolve => {
    dialog.addEventListener("close", () => resolve(dialog.returnValue === "confirm"), { once: true });
  });
}

// ---------- Add / edit / move dialog ----------

let pending = null;

export function initDialogs() {
  const dialog = $("#editDialog");
  $("#cancelButton").addEventListener("click", () => dialog.close());
  $("#editForm").addEventListener("submit", event => {
    event.preventDefault();
    submit();
  });
  $("#urlField").addEventListener("input", () => {
    $("#urlField").classList.remove("invalid");
    $("#urlError").hidden = true;
  });
  dialog.addEventListener("close", () => {
    const current = pending;
    pending = null;
    current?.resolve(null);
  });
  // Clicking the backdrop closes dialogs.
  for (const el of document.querySelectorAll("dialog")) {
    el.addEventListener("pointerdown", event => {
      if (event.target === el) {
        const rect = el.getBoundingClientRect();
        const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
        if (!inside) el.close("cancel");
      }
    });
  }
}

function openEditor({ title, name = null, url = null, folderId = null, excludeIds = [], submitLabel = "Save" }) {
  const dialog = $("#editDialog");
  $("#dialogTitle").textContent = title;
  $("#saveButton").textContent = submitLabel;

  $("#titleLabel").hidden = name === null;
  $("#titleField").value = name ?? "";
  $("#urlLabel").hidden = url === null;
  $("#urlField").value = url ?? "";
  $("#urlField").classList.remove("invalid");
  $("#urlError").hidden = true;
  $("#folderLabel").hidden = folderId === null;
  if (folderId !== null) fillFolderSelect(folderId, excludeIds);

  dialog.showModal();
  const focusTarget = name !== null ? $("#titleField") : url !== null ? $("#urlField") : $("#folderSelect");
  focusTarget.focus();
  focusTarget.select?.();

  return new Promise(resolve => {
    pending = { resolve, needsUrl: url !== null, needsFolder: folderId !== null };
  });
}

function submit() {
  if (!pending) return;
  const result = {};
  if (pending.needsUrl) {
    const url = normalizeUrl($("#urlField").value);
    if (!url || !parseUrl(url)) {
      $("#urlField").classList.add("invalid");
      $("#urlError").textContent = url ? "Enter a valid URL, like example.com." : "A URL is required.";
      $("#urlError").hidden = false;
      $("#urlField").focus();
      return;
    }
    result.url = url;
  }
  if (!$("#titleLabel").hidden) result.title = $("#titleField").value.trim();
  if (pending.needsFolder) result.folderId = $("#folderSelect").value;
  const { resolve } = pending;
  pending = null;
  $("#editDialog").close();
  resolve(result);
}

function fillFolderSelect(selectedId, excludeIds) {
  const select = $("#folderSelect");
  select.replaceChildren();
  const excluded = new Set(excludeIds);
  const walk = (folder, depth) => {
    if (excluded.has(folder.id)) return;
    if (canAddInto(folder)) {
      select.append(h("option", { value: folder.id }, `${"   ".repeat(depth)}${getDisplayTitle(folder)}`));
    }
    for (const child of folder.children || []) {
      if (isFolder(child)) walk(child, depth + 1);
    }
  };
  for (const top of getNode(ROOT_ID)?.children || []) walk(top, 0);
  select.value = selectedId;
  if (select.selectedIndex === -1) select.selectedIndex = 0;
}

export function promptAddBookmark(defaults = {}) {
  return openEditor({ title: "Add bookmark", name: defaults.title || "", url: defaults.url || "", submitLabel: "Add" });
}

export function promptAddFolder() {
  return openEditor({ title: "Add folder", name: "New folder", submitLabel: "Add" });
}

export function promptEditBookmark(node) {
  return openEditor({ title: "Edit bookmark", name: node.title || "", url: node.url || "" });
}

export function promptMove(nodes) {
  const folderIds = nodes.filter(isFolder).map(node => node.id);
  // A folder can't move into itself or any of its descendants.
  const excludeIds = state.folders.filter(folder => folderIds.some(id => folder.id === id || isDescendant(folder.id, id))).map(folder => folder.id);
  const label = nodes.length === 1 ? `Move “${getDisplayTitle(nodes[0])}”` : `Move ${nodes.length} items`;
  return openEditor({ title: label, folderId: nodes[0].parentId, excludeIds, submitLabel: "Move" });
}
