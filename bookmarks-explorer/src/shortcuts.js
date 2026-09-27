import { $, h, isMac, isPrimaryModifier } from "./dom.js";

const key = event => String(event.key || "").toLowerCase();
const plainMod = event => isPrimaryModifier(event) && !event.altKey;

export const matches = {
  copy: event => plainMod(event) && !event.shiftKey && key(event) === "c",
  cut: event => plainMod(event) && !event.shiftKey && key(event) === "x",
  paste: event => plainMod(event) && !event.shiftKey && key(event) === "v",
  selectAll: event => plainMod(event) && !event.shiftKey && key(event) === "a",
  undo: event => plainMod(event) && !event.shiftKey && key(event) === "z",
  search: event => plainMod(event) && !event.shiftKey && key(event) === "f",
  preview: event => plainMod(event) && event.shiftKey && key(event) === "p",
  duplicate: event => plainMod(event) && !event.shiftKey && key(event) === "d",
  delete: event => !event.ctrlKey && !event.metaKey && !event.altKey && (event.key === "Delete" || (isMac() && event.key === "Backspace")),
  rename: event => event.key === "F2" && !event.ctrlKey && !event.metaKey && !event.altKey,
  up: event => event.altKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowUp",
  back: event => event.altKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowLeft",
  forward: event => event.altKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowRight"
};

export function shortcutLabel(action) {
  const mac = isMac();
  const mod = mac ? "⌘" : "Ctrl+";
  const labels = {
    copy: `${mod}C`,
    cut: `${mod}X`,
    paste: `${mod}V`,
    selectAll: `${mod}A`,
    undo: `${mod}Z`,
    search: `${mod}F`,
    preview: mac ? "⇧⌘P" : "Ctrl+Shift+P",
    duplicate: `${mod}D`,
    delete: mac ? "⌫" : "Delete",
    rename: "F2",
    open: "Enter"
  };
  return labels[action] || "";
}

function keys(...parts) {
  return h("span.help-shortcut-keys", {}, parts.map(part => h("kbd", {}, part)));
}

export function renderHelpShortcuts() {
  const mac = isMac();
  const mod = mac ? "⌘" : "Ctrl";
  const shift = mac ? "⇧" : "Shift";
  const alt = mac ? "⌥" : "Alt";
  const rows = [
    ["Open selected bookmark", keys("Enter")],
    ["Rename selected item", keys("F2")],
    ["Copy", keys(mod, "C")],
    ["Cut", keys(mod, "X")],
    ["Paste (or paste a URL to add it)", keys(mod, "V")],
    ["Duplicate", keys(mod, "D")],
    ["Delete", keys(mac ? "⌫" : "Delete")],
    ["Undo", keys(mod, "Z")],
    ["Select all", keys(mod, "A")],
    ["Search", keys(mod, "F")],
    ["Toggle preview", keys(mod, shift, "P")],
    ["Back / forward", keys(alt, "←"), keys(alt, "→")],
    ["Up to parent folder", keys(alt, "↑")],
    ["Switch between panels", keys("Tab")],
    ["Context menu for selection", mac ? keys("Ctrl", "click") : keys("Shift", "F10")],
    ["Cancel / close", keys("Esc")]
  ];
  const container = $("#helpShortcutList");
  container.replaceChildren(...rows.map(([label, ...keyGroups]) => h("div.help-shortcut-row", {}, h("span", {}, label), h("span.help-shortcut-keys", {}, keyGroups))));
  // Platform-specific modifier labels in the help prose.
  for (const el of document.querySelectorAll(".mod-key")) el.textContent = mac ? "⌘" : "Ctrl";
}
