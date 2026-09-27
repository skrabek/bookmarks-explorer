import { $, h } from "./dom.js";
import { icon } from "./icons.js";
import { batch, bookmarks } from "./api.js";
import { canModifyNode, getDisplayTitle, getNode, getNodePath, getTopLevelNodes, isDescendant, isFolder, plural, state } from "./state.js";
import { faviconUrl } from "./list.js";
import { removeIds, restorePositions } from "./ops.js";
import { pushUndo } from "./undo.js";
import { showErrorToast, showToast } from "./toast.js";
import { navigateTo } from "./nav.js";

// AI organize: export → prompt → paste JSON reply → validated, checkbox-approved preview → apply.

let ai = null;
let validateTimer = null;

export function initAi() {
  $("#aiCopyPromptButton").addEventListener("click", copyPrompt);
  $("#aiApplyButton").addEventListener("click", apply);
  $("#aiImportField").addEventListener("input", () => {
    clearTimeout(validateTimer);
    $("#aiApplyButton").disabled = true;
    validateTimer = setTimeout(validate, 250);
  });
  $("#aiOrganizeDialog").addEventListener("close", () => {
    clearTimeout(validateTimer);
    if (!ai?.applying) ai = null;
  });
}

// ---------- Export ----------

function exportNode(node) {
  const out = {
    id: node.id,
    type: isFolder(node) ? "folder" : "bookmark",
    title: getDisplayTitle(node),
    parentId: node.parentId || null
  };
  if (isFolder(node)) out.children = (node.children || []).map(exportNode);
  else out.url = node.url || "";
  return out;
}

function collectIds(items, ids = new Set()) {
  for (const item of items) {
    ids.add(item.id);
    if (item.children) collectIds(item.children, ids);
  }
  return ids;
}

function countExport(items, counts = { folders: 0, bookmarks: 0 }) {
  for (const item of items) {
    if (item.type === "folder") {
      counts.folders += 1;
      countExport(item.children || [], counts);
    } else counts.bookmarks += 1;
  }
  return counts;
}

function buildPrompt(exportData) {
  return [
    "You are helping organize browser bookmarks.",
    "Return strict JSON only. Do not wrap it in markdown.",
    "Use this exact shape:",
    '{"version":1,"summary":"Short summary","foldersToCreate":[{"tempId":"folder-tech","title":"Tech","parentId":"CURRENT_FOLDER_ID_OR_EXISTING_FOLDER_ID_OR_TEMP_FOLDER_ID","index":0}],"moves":[{"id":"bookmark-or-folder-id-from-export","targetParentId":"existing-folder-id-or-temp-folder-id","index":0}],"unchanged":["bookmark-or-folder-id-from-export"]}',
    "Rules: use only original bookmark/folder IDs from the export for moves and unchanged. Do not invent bookmarks or URLs. Do not delete or rename bookmarks. Create folders only through foldersToCreate. Use CURRENT_FOLDER_ID for the current folder if needed. Preserve useful order with index values.",
    "",
    "Bookmark export to organize:",
    JSON.stringify(exportData, null, 2)
  ].join("\n");
}

export function openAiOrganize(inputNodes, folderId = null) {
  const baseFolderId = folderId || state.currentFolderId;
  const baseFolder = getNode(baseFolderId);
  const nodes = getTopLevelNodes((inputNodes || []).filter(canModifyNode));
  if (!baseFolder || !nodes.length) {
    showToast("There's nothing here to organize yet.");
    return;
  }
  const exportData = {
    version: 1,
    currentFolderId: baseFolder.id,
    currentFolderTitle: getDisplayTitle(baseFolder),
    currentFolderPath: getNodePath(baseFolder),
    items: nodes.map(exportNode)
  };
  ai = { exportData, exportIds: collectIds(exportData.items), validation: null, tree: null, applying: false };
  const counts = countExport(exportData.items);
  $("#aiScope").textContent = `Organizing ${plural(counts.bookmarks, "bookmark")}${counts.folders ? ` and ${plural(counts.folders, "folder")}` : ""} in “${exportData.currentFolderPath}”.`;
  $("#aiExportStats").textContent = `${(buildPrompt(exportData).length / 1000).toFixed(1)}k characters`;
  $("#aiPromptField").value = buildPrompt(exportData);
  $("#aiImportField").value = "";
  $("#aiApplyButton").disabled = true;
  setMessage("");
  renderEmpty();
  $("#aiOrganizeDialog").showModal();
  $("#aiCopyPromptButton").focus();
}

async function copyPrompt() {
  const button = $("#aiCopyPromptButton");
  try {
    await navigator.clipboard.writeText($("#aiPromptField").value);
    const label = button.querySelector("span");
    label.textContent = "Copied!";
    setTimeout(() => {
      label.textContent = "Copy prompt";
    }, 1500);
    $("#aiImportField").focus();
  } catch {
    showErrorToast("Couldn't copy. Open “Show prompt” and copy it manually.");
  }
}

// ---------- Parse & validate ----------

function extractJson(input) {
  const trimmed = String(input || "").trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1].trim() : trimmed;
  const start = candidate.indexOf("{");
  const end = candidate.lastIndexOf("}");
  return start >= 0 && end > start ? candidate.slice(start, end + 1) : candidate;
}

function unwrap(parsed) {
  const candidates = [parsed, parsed?.result, parsed?.organization, parsed?.proposal, parsed?.data];
  return candidates.find(c => c && typeof c === "object" && !Array.isArray(c) && (Array.isArray(c.moves) || Array.isArray(c.foldersToCreate))) || parsed;
}

function setMessage(text, tone = "") {
  const el = $("#aiValidationMessage");
  el.replaceChildren();
  el.className = `ai-validation-message${tone ? ` is-${tone}` : ""}`;
  if (!text) return;
  if (tone) el.append(icon(tone === "error" ? "triangle-alert" : "check"));
  el.append(text);
}

function isExistingFolder(id) {
  return isFolder(getNode(id)) && id !== "0";
}

function validate() {
  if (!ai) return;
  ai.validation = null;
  const raw = $("#aiImportField").value;
  if (!raw.trim()) {
    setMessage("");
    renderEmpty();
    return;
  }
  let parsed;
  try {
    parsed = unwrap(JSON.parse(extractJson(raw)));
  } catch {
    return showErrors(["The reply isn't valid JSON yet. Make sure you copied the whole thing."]);
  }
  if (parsed?.items && parsed?.currentFolderId && !parsed.moves) {
    return showErrors(["This looks like the export itself, not the AI's reply. Paste the JSON the assistant sent back."]);
  }
  const errors = [];
  const warnings = [];
  const currentId = ai.exportData.currentFolderId;
  const normalize = id => (typeof id === "string" && id.startsWith("CURRENT_FOLDER_ID") ? currentId : id);
  const folders = Array.isArray(parsed.foldersToCreate) ? parsed.foldersToCreate : [];
  const moves = Array.isArray(parsed.moves) ? parsed.moves : null;
  const unchanged = Array.isArray(parsed.unchanged) ? parsed.unchanged : [];
  if (!moves) errors.push("The reply needs a “moves” list.");
  if (errors.length) return showErrors(errors);

  const tempIds = new Set();
  for (const folder of folders) {
    if (!folder.tempId || typeof folder.tempId !== "string") errors.push("Every new folder needs a tempId.");
    else if (tempIds.has(folder.tempId)) errors.push(`Duplicate new folder ID: ${folder.tempId}`);
    else tempIds.add(folder.tempId);
    if (!folder.title || typeof folder.title !== "string") errors.push(`New folder ${folder.tempId || ""} needs a title.`);
  }
  const parentOf = new Map();
  for (const folder of folders) {
    const parentId = normalize(folder.parentId || currentId);
    if (!isExistingFolder(parentId) && !tempIds.has(parentId)) errors.push(`New folder “${folder.title}” has an unknown parent folder.`);
    parentOf.set(folder.tempId, parentId);
  }
  for (const tempId of tempIds) {
    const seen = new Set([tempId]);
    let cursor = parentOf.get(tempId);
    while (tempIds.has(cursor)) {
      if (seen.has(cursor)) {
        errors.push(`New folders form a loop at “${tempId}”.`);
        break;
      }
      seen.add(cursor);
      cursor = parentOf.get(cursor);
    }
  }
  const existingAncestor = tempId => {
    let cursor = parentOf.get(tempId);
    const seen = new Set();
    while (tempIds.has(cursor) && !seen.has(cursor)) {
      seen.add(cursor);
      cursor = parentOf.get(cursor);
    }
    return cursor;
  };

  const moveIds = new Set();
  const cleanMoves = [];
  for (const move of moves) {
    const node = getNode(move.id);
    const target = normalize(move.targetParentId);
    if (!move.id || !ai.exportIds.has(move.id) || !node) {
      errors.push(`A move refers to an unknown item: ${move.id || "(blank)"}`);
      continue;
    }
    if (moveIds.has(move.id)) {
      warnings.push(`“${getDisplayTitle(node)}” was moved twice; using the first.`);
      continue;
    }
    moveIds.add(move.id);
    if (!isExistingFolder(target) && !tempIds.has(target)) {
      errors.push(`“${getDisplayTitle(node)}” is moved to an unknown folder.`);
      continue;
    }
    if (isFolder(node)) {
      const real = tempIds.has(target) ? existingAncestor(target) : target;
      if (real === node.id || isDescendant(real, node.id)) {
        errors.push(`Folder “${getDisplayTitle(node)}” can't be moved inside itself.`);
        continue;
      }
    }
    cleanMoves.push({ id: move.id, targetParentId: target, index: Number.isInteger(move.index) ? move.index : undefined });
  }
  if (errors.length) return showErrors(errors);

  ai.validation = {
    summary: typeof parsed.summary === "string" ? parsed.summary : "",
    folders: folders.map(folder => ({ tempId: folder.tempId, title: folder.title.trim(), parentId: parentOf.get(folder.tempId), index: Number.isInteger(folder.index) ? folder.index : undefined })),
    moves: cleanMoves,
    unchanged
  };
  ai.tree = buildPreviewTree(ai.validation);
  setMessage(warnings.length ? `Looks good, with ${plural(warnings.length, "warning")}: ${warnings[0]}` : "Looks good. Review the changes, then apply.", "success");
  renderPreview();
}

function showErrors(errors) {
  ai.validation = null;
  ai.tree = null;
  $("#aiApplyButton").disabled = true;
  setMessage(errors[0], "error");
  const output = $("#aiPreviewOutput");
  output.replaceChildren(h("div.ai-preview-error", {}, "The reply can't be applied:", h("ul", {}, errors.slice(0, 12).map(error => h("li", {}, error)))));
}

// ---------- Preview tree ----------

function previewNode(source) {
  return {
    id: source.id,
    type: source.type,
    title: source.title,
    url: source.url || "",
    children: (source.children || []).map(previewNode),
    status: "unchanged",
    checked: false,
    expanded: true
  };
}

function buildPreviewTree(validation) {
  const exportData = ai.exportData;
  const root = { id: exportData.currentFolderId, type: "folder", title: exportData.currentFolderTitle, children: exportData.items.map(previewNode), status: "root", expanded: true };
  const map = new Map();
  const index = node => {
    map.set(node.id, node);
    node.children?.forEach(child => {
      child.parent = node;
      index(child);
    });
  };
  index(root);

  const parentNode = id => {
    if (map.has(id)) return map.get(id);
    const placeholder = { id, type: "folder", title: getDisplayTitle(getNode(id)), children: [], status: "target", expanded: true, parent: root };
    map.set(id, placeholder);
    root.children.push(placeholder);
    return placeholder;
  };
  const insert = (parent, child, position) => {
    child.parent = parent;
    const at = Number.isInteger(position) ? Math.max(0, Math.min(position, parent.children.length)) : parent.children.length;
    parent.children.splice(at, 0, child);
  };

  for (const folder of validation.folders) {
    map.set(folder.tempId, { id: folder.tempId, type: "folder", title: folder.title, children: [], status: "new", checked: true, expanded: true, spec: folder });
  }
  for (const folder of validation.folders) insert(parentNode(folder.parentId), map.get(folder.tempId), folder.index);
  for (const move of validation.moves) {
    const node = map.get(move.id);
    if (!node) continue;
    if (node.parent) node.parent.children = node.parent.children.filter(child => child !== node);
    node.status = "moved";
    node.checked = true;
    node.spec = move;
    insert(parentNode(move.targetParentId), node, move.index);
  }
  return root;
}

function actionable(node) {
  return node.status === "new" || node.status === "moved";
}

function subtreeActionable(node) {
  return (node.children || []).flatMap(child => [...(actionable(child) ? [child] : []), ...subtreeActionable(child)]);
}

// A new folder is needed if it's approved itself or anything approved lands inside it.
function computePlan() {
  const tempMap = new Map(ai.validation.folders.map(folder => [folder.tempId, folder]));
  const moves = [];
  const needed = new Set();
  const required = new Set();
  const walk = node => {
    if (node.status === "moved" && node.checked) {
      moves.push(node.spec);
      let cursor = node.spec.targetParentId;
      while (tempMap.has(cursor)) {
        needed.add(cursor);
        required.add(cursor);
        cursor = tempMap.get(cursor).parentId;
      }
    }
    if (node.status === "new" && node.checked) {
      needed.add(node.id);
      let cursor = node.spec.parentId;
      while (tempMap.has(cursor)) {
        needed.add(cursor);
        required.add(cursor);
        cursor = tempMap.get(cursor).parentId;
      }
    }
    node.children?.forEach(walk);
  };
  walk(ai.tree);
  const folders = ai.validation.folders.filter(folder => needed.has(folder.tempId));
  return { folders, moves, required, total: ai.validation.folders.length + ai.validation.moves.length };
}

function renderEmpty() {
  $("#aiPreviewOutput").replaceChildren(h("div.ai-preview-empty", {}, icon("list-tree"), h("div", {}, "Paste the AI's reply to see the proposed changes here.")));
}

function renderPreview() {
  const plan = computePlan();
  const selected = plan.folders.length + plan.moves.length;
  $("#aiApplyButton").disabled = selected === 0;
  $("#aiApplyButton").textContent = selected ? `Apply ${plural(selected, "change")}` : "Apply changes";

  const setAll = checked => {
    const walk = node => {
      if (actionable(node)) node.checked = checked;
      node.children?.forEach(walk);
    };
    walk(ai.tree);
    renderPreview();
  };
  const counts = h("div.ai-preview-counts", {},
    h("span", {}, `${selected} of ${plan.total} changes selected · ${plural(plan.folders.length, "new folder")} · ${plural(plan.moves.length, "move")}`),
    h("button.link-button", { type: "button", onclick: () => setAll(true) }, "All"),
    h("button.link-button", { type: "button", onclick: () => setAll(false) }, "None"));
  const children = [];
  if (ai.validation.summary) children.push(h("p.ai-preview-summary", {}, ai.validation.summary));
  children.push(counts, renderRow(ai.tree, 0, plan));
  const output = $("#aiPreviewOutput");
  const scroll = output.scrollTop;
  output.replaceChildren(...children);
  output.scrollTop = scroll;
}

function renderRow(node, depth, plan) {
  const wrapper = h("div");
  const hasChildren = node.type === "folder" && node.children.length > 0;
  const toggle = hasChildren
    ? h("button.ai-preview-toggle", {
      type: "button",
      "aria-expanded": String(node.expanded),
      onclick: () => {
        node.expanded = !node.expanded;
        renderPreview();
      }
    }, icon("chevron-right"))
    : h("span.ai-preview-toggle-spacer");

  const descendants = subtreeActionable(node);
  const selfActionable = actionable(node);
  const checkbox = h("input.ai-preview-checkbox", { type: "checkbox" });
  const group = selfActionable ? [node, ...(node.status === "new" ? descendants : [])] : descendants;
  if (!group.length) checkbox.disabled = true;
  const checkedCount = group.filter(item => item.checked).length;
  checkbox.checked = group.length > 0 && checkedCount === group.length;
  checkbox.indeterminate = checkedCount > 0 && checkedCount < group.length;
  checkbox.setAttribute("aria-label", `Approve ${node.title}`);
  checkbox.addEventListener("change", () => {
    const value = checkbox.checked;
    for (const item of group) item.checked = value;
    renderPreview();
  });

  const iconEl = node.type === "folder"
    ? h("span.item-icon.folder-icon", {}, icon("folder"))
    : h("span.item-icon.bookmark-icon", {}, faviconUrl(node.url) ? h("img", { src: faviconUrl(node.url), alt: "" }) : null, icon("globe"));

  const badges = h("span.ai-preview-badges");
  if (node.status === "new") badges.append(h("span.badge.badge-new", {}, "New folder"));
  if (node.status === "moved") badges.append(h("span.badge.badge-move", { className: node.checked ? "" : "badge-skipped" }, node.checked ? "Move" : "Skipped"));
  if (node.status === "new" && !node.checked && plan.required.has(node.id)) badges.append(h("span.badge.badge-required", {}, "Required"));
  if (node.status === "target") badges.append(h("span.badge", {}, "Existing folder"));

  const row = h("div.ai-preview-row", {
    style: { "--depth": depth },
    className: node.status === "unchanged" ? "is-muted" : ""
  }, toggle, checkbox, iconEl, h("span.ai-preview-title", { title: node.url || node.title }, node.title), badges);
  wrapper.append(row);
  if (hasChildren && node.expanded) {
    for (const child of node.children) wrapper.append(renderRow(child, depth + 1, plan));
  }
  return wrapper;
}

// ---------- Apply ----------

async function apply() {
  if (!ai?.validation || ai.applying) return;
  const plan = computePlan();
  if (!plan.folders.length && !plan.moves.length) return;
  ai.applying = true;
  $("#aiApplyButton").disabled = true;
  const records = plan.moves.map(move => getNode(move.id)).filter(Boolean).map(node => ({ id: node.id, parentId: node.parentId, index: node.index }));
  const tempToReal = new Map();
  const created = [];
  const baseFolderId = ai.exportData.currentFolderId;
  try {
    await batch(async () => {
      const pending = [...plan.folders];
      while (pending.length) {
        const next = pending.findIndex(folder => !pending.some(other => other.tempId === folder.parentId));
        if (next === -1) throw new Error("Unresolvable folder order");
        const [folder] = pending.splice(next, 1);
        const parentId = tempToReal.get(folder.parentId) || folder.parentId;
        const data = { parentId, title: folder.title };
        if (typeof folder.index === "number") {
          const count = (await bookmarks.getChildren(parentId)).length;
          data.index = Math.min(folder.index, count);
        }
        const node = await bookmarks.create(data);
        tempToReal.set(folder.tempId, node.id);
        created.push(node.id);
      }
      for (const move of plan.moves) {
        const parentId = tempToReal.get(move.targetParentId) || move.targetParentId;
        const data = { parentId };
        if (typeof move.index === "number") {
          const count = (await bookmarks.getChildren(parentId)).length;
          data.index = Math.min(move.index, count);
        }
        await bookmarks.move(move.id, data);
      }
    });
  } catch {
    ai.applying = false;
    showErrorToast("AI organize stopped partway. Use Undo to revert what was applied.");
    pushUndo("AI organize (partial)", async () => {
      await restorePositions(records, created);
      await removeEmpty(created);
    }, { toast: false });
    $("#aiOrganizeDialog").close();
    return;
  }
  ai.applying = false;
  $("#aiOrganizeDialog").close();
  navigateTo(baseFolderId, { push: false });
  pushUndo(`AI organize: ${plural(created.length, "folder")} created, ${plural(plan.moves.length, "item")} moved`, async () => {
    await restorePositions(records, created);
    await removeEmpty(created);
  });
}

async function removeEmpty(ids) {
  for (const id of [...ids].reverse()) {
    try {
      const children = await bookmarks.getChildren(id);
      if (!children.length) await removeIds([id]);
    } catch {
      // Already gone.
    }
  }
}
