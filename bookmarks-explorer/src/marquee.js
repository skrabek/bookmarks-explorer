import { h } from "./dom.js";
import { state } from "./state.js";
import { clearSelection, getListElement, getRowElement, setSelection } from "./list.js";
import { closeMenu } from "./menu.js";
import { commitInlineEdit } from "./inline-edit.js";

// Rubber-band selection over blank space in the bookmark list, with edge auto-scroll.
const THRESHOLD = 5;
const EDGE = 28;

let marquee = null;
let lastFinishedAt = 0;

export function justFinishedMarquee() {
  return Date.now() - lastFinishedAt < 80;
}

export function startMarquee(event, additive) {
  const list = getListElement();
  const rect = list.getBoundingClientRect();
  // Ignore clicks on the scrollbar.
  if (event.clientX > rect.left + list.clientWidth) return;
  commitInlineEdit();
  closeMenu();
  marquee = {
    pointerId: event.pointerId,
    startX: event.clientX - rect.left + list.scrollLeft,
    startY: event.clientY - rect.top + list.scrollTop,
    x: event.clientX,
    y: event.clientY,
    active: false,
    base: additive ? new Set(state.selection) : new Set(),
    box: null,
    frame: null
  };
  list.setPointerCapture(event.pointerId);
  list.addEventListener("pointermove", onMove);
  list.addEventListener("pointerup", onUp);
  list.addEventListener("pointercancel", onCancel);
  document.addEventListener("keydown", onKey, true);
}

function onMove(event) {
  if (!marquee || event.pointerId !== marquee.pointerId) return;
  marquee.x = event.clientX;
  marquee.y = event.clientY;
  if (!marquee.active) {
    const list = getListElement();
    const rect = list.getBoundingClientRect();
    const dx = marquee.x - rect.left + list.scrollLeft - marquee.startX;
    const dy = marquee.y - rect.top + list.scrollTop - marquee.startY;
    if (Math.hypot(dx, dy) < THRESHOLD) return;
    marquee.active = true;
    marquee.box = h("div.selection-box");
    document.body.append(marquee.box);
    document.body.classList.add("is-marquee");
  }
  if (!marquee.frame) marquee.frame = requestAnimationFrame(update);
}

function update() {
  if (!marquee) return;
  marquee.frame = null;
  const list = getListElement();
  const rect = list.getBoundingClientRect();

  let scrolled = false;
  if (marquee.y < rect.top + EDGE) {
    const before = list.scrollTop;
    list.scrollTop -= Math.ceil((rect.top + EDGE - marquee.y) / 3);
    scrolled = list.scrollTop !== before;
  } else if (marquee.y > rect.bottom - EDGE) {
    const before = list.scrollTop;
    list.scrollTop += Math.ceil((marquee.y - (rect.bottom - EDGE)) / 3);
    scrolled = list.scrollTop !== before;
  }

  // Work in the list's scroll coordinates so the box stays anchored while scrolling.
  const curX = Math.max(0, Math.min(list.clientWidth, marquee.x - rect.left)) + list.scrollLeft;
  const curY = Math.max(0, Math.min(list.clientHeight, marquee.y - rect.top)) + list.scrollTop;
  const left = Math.min(marquee.startX, curX);
  const right = Math.max(marquee.startX, curX);
  const top = Math.min(marquee.startY, curY);
  const bottom = Math.max(marquee.startY, curY);

  const visibleTop = Math.max(top, list.scrollTop);
  const visibleBottom = Math.min(bottom, list.scrollTop + list.clientHeight);
  Object.assign(marquee.box.style, {
    left: `${rect.left + left - list.scrollLeft}px`,
    top: `${rect.top + visibleTop - list.scrollTop}px`,
    width: `${right - left}px`,
    height: `${Math.max(0, visibleBottom - visibleTop)}px`
  });

  const ids = new Set(marquee.base);
  let last = null;
  for (const node of state.visibleItems) {
    const row = getRowElement(node.id);
    if (!row) continue;
    const rowTop = row.offsetTop;
    const rowBottom = rowTop + row.offsetHeight;
    if (rowBottom > top && rowTop < bottom) {
      ids.add(node.id);
      last = node.id;
    }
  }
  setSelection([...ids], { anchor: last ?? state.anchorId, focus: last ?? state.focusId, preview: false });
  if (scrolled) marquee.frame = requestAnimationFrame(update);
}

function onUp(event) {
  if (!marquee || event.pointerId !== marquee.pointerId) return;
  const wasActive = marquee.active;
  const additive = marquee.base.size > 0;
  if (marquee.frame) {
    cancelAnimationFrame(marquee.frame);
    update();
  }
  finish();
  if (wasActive) lastFinishedAt = Date.now();
  else if (!additive) clearSelection();
}

function onCancel() {
  finish();
}

function onKey(event) {
  if (event.key !== "Escape" || !marquee) return;
  event.preventDefault();
  event.stopPropagation();
  const base = marquee.base;
  finish();
  setSelection([...base]);
}

function finish() {
  if (!marquee) return;
  const list = getListElement();
  cancelAnimationFrame(marquee.frame);
  marquee.box?.remove();
  document.body.classList.remove("is-marquee");
  list.removeEventListener("pointermove", onMove);
  list.removeEventListener("pointerup", onUp);
  list.removeEventListener("pointercancel", onCancel);
  document.removeEventListener("keydown", onKey, true);
  try {
    list.releasePointerCapture(marquee.pointerId);
  } catch {
    // Already released.
  }
  marquee = null;
}
