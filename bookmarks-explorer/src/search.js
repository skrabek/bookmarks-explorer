import { $ } from "./dom.js";
import { state } from "./state.js";
import { renderContent, getListElement, clearSelection, moveFocus } from "./list.js";
import { updateTreeClasses } from "./tree.js";
import { showPreviewPlaceholder } from "./preview.js";

let inputEl;
let debounceTimer = null;

export function initSearch() {
  inputEl = $("#searchInput");
  const clearButton = $("#searchClearButton");

  inputEl.addEventListener("input", () => {
    clearButton.hidden = !inputEl.value;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(applySearch, 90);
  });

  inputEl.addEventListener("keydown", event => {
    if (event.key === "Escape") {
      event.preventDefault();
      if (inputEl.value) clearSearch();
      else getListElement().focus();
    } else if (event.key === "ArrowDown" || event.key === "Enter") {
      event.preventDefault();
      clearTimeout(debounceTimer);
      applySearch();
      getListElement().focus();
      if (state.visibleItems.length) moveFocus("first");
    }
  });

  clearButton.addEventListener("click", () => {
    clearSearch();
    inputEl.focus();
  });
}

function applySearch() {
  const next = inputEl.value.trim();
  if (next === state.searchText) return;
  state.searchText = next;
  clearSelection();
  renderContent();
  updateTreeClasses();
  getListElement().scrollTop = 0;
  showPreviewPlaceholder();
}

export function clearSearch({ render = true } = {}) {
  clearTimeout(debounceTimer);
  inputEl.value = "";
  $("#searchClearButton").hidden = true;
  if (!state.searchText) return;
  state.searchText = "";
  if (render) {
    clearSelection();
    renderContent();
    updateTreeClasses();
  }
}

export function focusSearch() {
  inputEl.focus();
  inputEl.select();
}
