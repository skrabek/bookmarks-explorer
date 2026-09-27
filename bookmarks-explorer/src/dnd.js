import { h } from "./dom.js";
import { icon } from "./icons.js";
import { canAddInto, canModifyNode, getDisplayTitle, getNode, getTopLevelNodes, isDescendant, isFolder, ROOT_ID, state } from "./state.js";
import { getListElement, getRowElement, getSelectedNodes, isSearchMode, selectOnly } from "./list.js";
import { getTreeElement, getTreeRow, setCollapsed } from "./tree.js";
import { createBookmarks, extractUrls, moveNodes } from "./actions.js";
import { closeMenu } from "./menu.js";
import { commitInlineEdit } from "./inline-edit.js";

const DRAG_THRESHOLD = 5;
const AUTO_EXPAND_MS = 600;
const EDGE = 32;

let drag = null;
let lastDragEndedAt = 0;
let lineEl = null;
let highlighted = null;

export function justFinishedDrag() {
  return Date.now() - lastDragEndedAt < 80;
}

export function isDragging() {
  return !!drag?.active;
}

// Called on pointerdown over a row. The drag only starts once the pointer travels a few pixels.
export function trackPotentialDrag(event, id, pane) {
  if (event.button !== 0 || drag) return;
  drag = {
    active: false,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    x: event.clientX,
    y: event.clientY,
    originId: id,
    pane,
    nodes: [],
    target: null,
    frame: null,
    expandTimer: null,
    expandId: null
  };
  document.addEventListener("pointermove", onPointerMove, true);
  document.addEventListener("pointerup", onPointerUp, true);
  document.addEventListener("pointercancel", cancelDrag, true);
  document.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("blur", cancelDrag);
}

function onPointerMove(event) {
  if (!drag || event.pointerId !== drag.pointerId) return;
  drag.x = event.clientX;
  drag.y = event.clientY;
  if (!drag.active) {
    if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < DRAG_THRESHOLD) return;
    if (!activate()) {
      teardown();
      return;
    }
  }
  event.preventDefault();
  positionGhost();
  if (!drag.frame) drag.frame = requestAnimationFrame(tick);
}

function activate() {
  const origin = getNode(drag.originId);
  if (!canModifyNode(origin)) return false;
  let nodes;
  if (drag.pane === "content") {
    if (!state.selection.has(origin.id) || state.selectionScope !== "content") selectOnly(origin.id);
    nodes = getTopLevelNodes(getSelectedNodes().filter(canModifyNode));
  } else {
    nodes = [origin];
  }
  if (!nodes.length) return false;
  commitInlineEdit();
  closeMenu();
  drag.nodes = nodes;
  drag.ids = new Set(nodes.map(node => node.id));
  drag.onlyBookmarks = nodes.every(node => !isFolder(node));
  drag.active = true;
  drag.ghost = buildGhost(nodes);
  document.body.append(drag.ghost);
  document.body.classList.add("is-dragging");
  for (const node of nodes) {
    (drag.pane === "content" ? getRowElement(node.id) : getTreeRow(node.id))?.classList.add("dragging");
  }
  return true;
}

function buildGhost(nodes) {
  const first = nodes[0];
  return h("div.drag-ghost", {},
    h("span.item-icon", { className: isFolder(first) ? "folder-icon" : "" }, icon(isFolder(first) ? "folder" : "bookmark")),
    h("span.drag-ghost-label", {}, getDisplayTitle(first)),
    nodes.length > 1 ? h("span.drag-ghost-count", {}, String(nodes.length)) : null
  );
}

function positionGhost() {
  drag.ghost.style.transform = `translate(${drag.x + 14}px, ${drag.y + 12}px)`;
}

function tick() {
  if (!drag?.active) return;
  drag.frame = null;
  const scrolled = autoScroll();
  updateTarget(computeTarget(drag.x, drag.y, drag));
  if (scrolled) drag.frame = requestAnimationFrame(tick);
}

function autoScroll() {
  for (const container of [getListElement(), getTreeElement()]) {
    const rect = container.getBoundingClientRect();
    if (drag.x < rect.left || drag.x > rect.right || drag.y < rect.top - 10 || drag.y > rect.bottom + 10) continue;
    let delta = 0;
    if (drag.y < rect.top + EDGE) delta = -Math.ceil((rect.top + EDGE - drag.y) / 3);
    else if (drag.y > rect.bottom - EDGE) delta = Math.ceil((drag.y - (rect.bottom - EDGE)) / 3);
    if (delta) {
      const before = container.scrollTop;
      container.scrollTop += delta;
      return container.scrollTop !== before;
    }
  }
  return false;
}

// Work out where a drop at (x, y) would land. `context` describes what's being dropped.
export function computeTarget(x, y, context) {
  const hit = document.elementFromPoint(x, y);
  if (!hit) return null;

  const crumb = hit.closest(".crumb");
  if (crumb && !crumb.classList.contains("current")) {
    return finalize({ mode: "inside", node: getNode(crumb.dataset.id), el: crumb }, context);
  }

  const contentRow = hit.closest(".content-row");
  if (contentRow && getListElement().contains(contentRow)) {
    const node = getNode(contentRow.dataset.id);
    if (!node) return null;
    const rel = relativeY(contentRow, y);
    if (isSearchMode()) return isFolder(node) ? finalize({ mode: "inside", node, el: contentRow }, context) : null;
    let mode;
    if (isFolder(node)) mode = rel < 0.25 ? "before" : rel > 0.75 ? "after" : "inside";
    else mode = rel < 0.5 ? "before" : "after";
    return finalize({ mode, node, el: contentRow, pane: "content" }, context);
  }

  const treeRow = hit.closest(".folder-row");
  if (treeRow) {
    const node = getNode(treeRow.dataset.id);
    if (!node) return null;
    const rel = relativeY(treeRow, y);
    let mode = rel < 0.25 ? "before" : rel > 0.75 ? "after" : "inside";
    // Bookmarks dropped on the tree always go inside the folder; root folders can't be reordered.
    if (context.onlyBookmarks || node.parentId === ROOT_ID) mode = "inside";
    return finalize({ mode, node, el: treeRow, pane: "folders" }, context);
  }

  if (hit.closest("#contentList") && !isSearchMode()) {
    return finalize({ mode: "inside", node: getNode(state.currentFolderId), el: getListElement(), pane: "content", append: true }, context);
  }
  return null;
}

function relativeY(el, y) {
  const rect = el.getBoundingClientRect();
  return (y - rect.top) / rect.height;
}

function finalize(target, context) {
  const { node, mode } = target;
  if (!node) return null;
  const parent = mode === "inside" ? node : getNode(node.parentId);
  target.parentId = parent?.id;
  if (mode === "before") target.beforeId = node.id;
  else if (mode === "after") {
    const siblings = parent?.children || [];
    const index = siblings.findIndex(child => child.id === node.id);
    target.beforeId = siblings.slice(index + 1).find(child => !context.ids?.has(child.id))?.id ?? null;
  } else {
    target.beforeId = null;
  }
  target.valid = isValidDrop(target, parent, context);
  return target;
}

function isValidDrop(target, parent, context) {
  if (!canAddInto(parent) || parent.id === ROOT_ID) return false;
  if (!context.nodes) return true;
  if (context.ids.has(target.node.id) && target.mode === "inside") return false;
  for (const node of context.nodes) {
    if (isFolder(node) && (node.id === parent.id || isDescendant(parent.id, node.id))) return false;
  }
  return true;
}

function updateTarget(target) {
  drag.target = target;
  showIndicator(target);
  document.body.classList.toggle("drop-invalid", !!target && !target.valid);
  scheduleAutoExpand(target);
}

export function showIndicator(target) {
  if (highlighted) highlighted.classList.remove("drop-inside");
  highlighted = null;
  if (!target || !target.valid) {
    lineEl?.remove();
    return;
  }
  if (target.mode === "inside") {
    lineEl?.remove();
    target.el.classList.add("drop-inside");
    highlighted = target.el;
    return;
  }
  const rect = target.el.getBoundingClientRect();
  let left = rect.left + 8;
  if (target.pane === "folders") {
    const title = target.el.querySelector(".folder-icon");
    if (title) left = title.getBoundingClientRect().left;
  }
  lineEl ||= h("div.drop-line");
  if (!lineEl.isConnected) document.body.append(lineEl);
  lineEl.style.left = `${left}px`;
  lineEl.style.width = `${Math.max(20, rect.right - left - 8)}px`;
  lineEl.style.top = `${(target.mode === "before" ? rect.top : rect.bottom) - 1}px`;
}

function scheduleAutoExpand(target) {
  const id = target?.valid && target.mode === "inside" && target.pane === "folders" ? target.node.id : null;
  if (id === drag.expandId) return;
  clearTimeout(drag.expandTimer);
  drag.expandId = id;
  if (!id || !state.collapsed.has(id)) return;
  drag.expandTimer = setTimeout(() => {
    if (!drag?.active) return;
    setCollapsed(id, false);
    for (const node of drag.nodes) getTreeRow(node.id)?.classList.add("dragging");
    updateTarget(computeTarget(drag.x, drag.y, drag));
  }, AUTO_EXPAND_MS);
}

async function onPointerUp(event) {
  if (!drag || event.pointerId !== drag.pointerId) return;
  const finished = drag;
  if (!finished.active) {
    teardown();
    return;
  }
  event.preventDefault();
  event.stopPropagation();
  cancelAnimationFrame(finished.frame);
  const target = computeTarget(finished.x, finished.y, finished);
  teardown();
  lastDragEndedAt = Date.now();
  if (target?.valid) {
    await moveNodes(finished.nodes, target.parentId, target.beforeId);
  }
}

function onKeyDown(event) {
  if (event.key === "Escape" && drag) {
    event.preventDefault();
    event.stopPropagation();
    const wasActive = drag.active;
    cancelDrag();
    if (wasActive) lastDragEndedAt = Date.now();
  }
}

function cancelDrag() {
  teardown();
}

function teardown() {
  if (!drag) return;
  cancelAnimationFrame(drag.frame);
  clearTimeout(drag.expandTimer);
  drag.ghost?.remove();
  document.querySelectorAll(".dragging").forEach(el => el.classList.remove("dragging"));
  document.body.classList.remove("is-dragging", "drop-invalid");
  showIndicator(null);
  document.removeEventListener("pointermove", onPointerMove, true);
  document.removeEventListener("pointerup", onPointerUp, true);
  document.removeEventListener("pointercancel", cancelDrag, true);
  document.removeEventListener("keydown", onKeyDown, true);
  window.removeEventListener("blur", cancelDrag);
  drag = null;
}

// ---------- Links dragged in from web pages or the address bar ----------

export function initExternalDrops() {
  const context = { nodes: null, ids: new Set(), onlyBookmarks: true };
  const zones = [getListElement(), getTreeElement(), document.getElementById("breadcrumbs")];
  const accepts = event => !drag && [...(event.dataTransfer?.types || [])].some(type => type === "text/uri-list" || type === "text/plain");

  for (const zone of zones) {
    zone.addEventListener("dragover", event => {
      if (!accepts(event)) return;
      const target = computeTarget(event.clientX, event.clientY, context);
      showIndicator(target);
      if (target?.valid) {
        event.preventDefault();
        event.dataTransfer.dropEffect = "copy";
      }
    });
    zone.addEventListener("dragleave", event => {
      if (!zone.contains(event.relatedTarget)) showIndicator(null);
    });
    zone.addEventListener("drop", async event => {
      const target = computeTarget(event.clientX, event.clientY, context);
      showIndicator(null);
      if (!target?.valid) return;
      const entries = readDroppedLinks(event.dataTransfer);
      if (!entries.length) return;
      event.preventDefault();
      await createBookmarks(getNode(target.parentId), entries, target.beforeId);
    });
  }
}

function readDroppedLinks(dataTransfer) {
  const uriList = dataTransfer.getData("text/uri-list");
  let urls = uriList.split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith("#"));
  if (!urls.length) urls = extractUrls(dataTransfer.getData("text/plain"));
  let title = "";
  const html = dataTransfer.getData("text/html");
  if (html && urls.length === 1) {
    const doc = new DOMParser().parseFromString(html, "text/html");
    title = doc.querySelector("a")?.textContent?.trim() || doc.body.textContent.trim();
  }
  return urls.filter(url => extractUrls(url).length).map(url => ({ url, title: title.slice(0, 200) }));
}
