import { $ } from "./dom.js";

const UNDO_DURATION_MS = 8000;
const MESSAGE_DURATION_MS = 2600;

let hideTimer = null;
let undoHandler = null;

export function initToast(onUndo) {
  undoHandler = onUndo;
  $("#undoButton").addEventListener("click", event => {
    event.stopPropagation();
    hideToast();
    undoHandler?.();
  });
  $("#toastCloseButton").addEventListener("click", event => {
    event.stopPropagation();
    hideToast();
  });
  const toast = $("#toast");
  toast.addEventListener("mouseenter", () => clearTimeout(hideTimer));
  toast.addEventListener("mouseleave", () => {
    if (!toast.hidden) scheduleHide(1800);
  });
}

function show(message, { withUndo = false, tone = "", duration } = {}) {
  const toast = $("#toast");
  $("#toastMessage").textContent = message;
  $("#undoButton").hidden = !withUndo;
  toast.dataset.tone = tone;
  toast.hidden = false;
  // Restart the entrance animation for back-to-back toasts.
  toast.classList.remove("is-visible");
  void toast.offsetWidth;
  toast.classList.add("is-visible");
  scheduleHide(duration ?? (withUndo ? UNDO_DURATION_MS : MESSAGE_DURATION_MS));
}

function scheduleHide(ms) {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(hideToast, ms);
}

export function hideToast() {
  clearTimeout(hideTimer);
  const toast = $("#toast");
  toast.classList.remove("is-visible");
  toast.hidden = true;
}

export function showUndoToast(message) {
  show(message, { withUndo: true });
}

export function showToast(message) {
  show(message);
}

export function showErrorToast(message) {
  show(message, { tone: "error", duration: 4200 });
}
