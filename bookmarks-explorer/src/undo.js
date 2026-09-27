import { batch } from "./api.js";
import { showErrorToast, showToast, showUndoToast } from "./toast.js";

// Multi-level undo. Each entry knows how to revert itself; entries are replayed newest first.
const MAX_ENTRIES = 40;
const stack = [];
let busy = false;

export function pushUndo(label, revert, { toast = true } = {}) {
  stack.push({ label, revert });
  if (stack.length > MAX_ENTRIES) stack.shift();
  if (toast) showUndoToast(label);
}

export function canUndo() {
  return stack.length > 0 && !busy;
}

export async function undo() {
  if (busy) return;
  const entry = stack.pop();
  if (!entry) {
    showToast("Nothing to undo.");
    return;
  }
  busy = true;
  try {
    const after = await batch(() => entry.revert());
    if (typeof after === "function") after();
    showToast(`Undid: ${entry.label}`);
  } catch {
    showErrorToast("Undo failed. Some changes could not be reverted.");
  } finally {
    busy = false;
  }
}
