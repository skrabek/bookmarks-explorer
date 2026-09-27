import { $, h } from "./dom.js";
import { icon } from "./icons.js";
import { shortcutLabel } from "./shortcuts.js";

// One shared menu element is used for dropdowns and right-click menus.
// Items: { label, icon, shortcut, disabled, danger, checked, action } | "-" | { heading }
let menuEl;
let current = null;

export function initMenu() {
  menuEl = $("#menu");
  menuEl.tabIndex = -1;
  document.addEventListener("pointerdown", event => {
    if (!current) return;
    if (menuEl.contains(event.target)) return;
    // Clicking the anchor of an open dropdown closes it (handled by the anchor's toggle).
    if (current.anchor?.contains(event.target)) return;
    closeMenu();
  }, true);
  window.addEventListener("blur", () => closeMenu());
  window.addEventListener("resize", () => closeMenu());
  document.addEventListener("scroll", event => {
    if (current && !menuEl.contains(event.target)) closeMenu();
  }, true);
  menuEl.addEventListener("keydown", handleKeydown);
  menuEl.addEventListener("contextmenu", event => event.preventDefault());
}

export function isMenuOpen() {
  return !!current;
}

export function toggleDropdown(anchor, getItems) {
  if (current?.anchor === anchor) {
    closeMenu();
    return;
  }
  const rect = anchor.getBoundingClientRect();
  openMenu(getItems(), { x: rect.left, y: rect.bottom + 2, anchor, flipY: rect.top });
}

export function openContextMenu(event, items, { keyboard = false, onClose = null } = {}) {
  event.preventDefault();
  let x = event.clientX;
  let y = event.clientY;
  if (keyboard || (!x && !y)) {
    const rect = (document.activeElement?.querySelector(".focused") || document.activeElement)?.getBoundingClientRect();
    if (rect) {
      x = rect.left + 24;
      y = rect.bottom;
    }
  }
  openMenu(items, { x, y, focusFirst: keyboard, onClose });
}

function openMenu(items, { x, y, anchor = null, flipY = null, focusFirst = false, onClose = null }) {
  closeMenu({ restoreFocus: false });
  const previousFocus = document.activeElement;
  menuEl.replaceChildren();

  const cleaned = [];
  for (const item of items) {
    if (!item) continue;
    if (item === "-") {
      if (cleaned.length && cleaned[cleaned.length - 1] !== "-") cleaned.push("-");
      continue;
    }
    cleaned.push(item);
  }
  while (cleaned[cleaned.length - 1] === "-") cleaned.pop();

  const hasIcons = cleaned.some(item => item !== "-" && (item.icon || "checked" in item));
  for (const item of cleaned) {
    if (item === "-") {
      menuEl.append(h("div.menu-separator", { role: "separator" }));
      continue;
    }
    if (item.heading) {
      menuEl.append(h("div.menu-heading", {}, item.heading));
      continue;
    }
    const iconEl = item.checked ? icon("check") : item.icon ? icon(item.icon) : hasIcons ? h("span.menu-item-icon-spacer") : null;
    const button = h("button.menu-item", {
      type: "button",
      role: item.checked !== undefined ? "menuitemradio" : "menuitem",
      className: [item.danger && "danger", item.checked && "checked"].filter(Boolean).join(" "),
      disabled: !!item.disabled,
      "aria-checked": item.checked !== undefined ? String(!!item.checked) : null,
      tabindex: "-1"
    }, iconEl, h("span.menu-item-label", {}, item.label));
    const shortcut = item.shortcut ? shortcutLabel(item.shortcut) : "";
    if (shortcut) button.append(h("span.menu-shortcut", {}, shortcut));
    button.addEventListener("click", event => {
      event.stopPropagation();
      if (item.disabled) return;
      closeMenu({ restoreFocus: true });
      item.action?.();
    });
    button.addEventListener("pointermove", () => {
      if (!button.disabled && document.activeElement !== button) button.focus({ preventScroll: true });
    });
    menuEl.append(button);
  }

  current = { anchor, previousFocus, onClose };
  anchor?.setAttribute("aria-expanded", "true");
  menuEl.hidden = false;
  menuEl.style.left = "0px";
  menuEl.style.top = "0px";

  // Keep the menu fully on screen.
  const margin = 8;
  const width = menuEl.offsetWidth;
  const height = menuEl.offsetHeight;
  let left = Math.min(x, window.innerWidth - width - margin);
  let top = y;
  if (top + height > window.innerHeight - margin) {
    top = flipY != null && flipY - height - 2 > margin ? flipY - height - 2 : window.innerHeight - height - margin;
  }
  menuEl.style.left = `${Math.max(margin, left)}px`;
  menuEl.style.top = `${Math.max(margin, top)}px`;

  // Keyboard-opened menus start on the first item; mouse-opened ones just take focus so
  // arrow keys work.
  if (focusFirst || anchor) focusItem(0);
  else menuEl.focus({ preventScroll: true });
}

export function closeMenu({ restoreFocus = false } = {}) {
  if (!current) return;
  const { anchor, previousFocus, onClose } = current;
  current = null;
  onClose?.();
  anchor?.setAttribute("aria-expanded", "false");
  menuEl.hidden = true;
  menuEl.replaceChildren();
  if (restoreFocus && previousFocus?.isConnected && previousFocus !== document.body) {
    previousFocus.focus({ preventScroll: true });
  }
}

function enabledItems() {
  return [...menuEl.querySelectorAll(".menu-item:not(:disabled)")];
}

function focusItem(index) {
  const items = enabledItems();
  if (!items.length) return;
  const wrapped = (index + items.length) % items.length;
  items[wrapped].focus({ preventScroll: true });
}

function handleKeydown(event) {
  const items = enabledItems();
  const index = items.indexOf(document.activeElement);
  if (event.key === "ArrowDown") {
    event.preventDefault();
    focusItem(index + 1);
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    focusItem(index === -1 ? -1 : index - 1);
  } else if (event.key === "Home") {
    event.preventDefault();
    focusItem(0);
  } else if (event.key === "End") {
    event.preventDefault();
    focusItem(-1);
  } else if (event.key === "Escape" || event.key === "Tab") {
    event.preventDefault();
    event.stopPropagation();
    closeMenu({ restoreFocus: true });
  } else if (event.key === "Enter" || event.key === " ") {
    if (index !== -1) {
      event.preventDefault();
      items[index].click();
    }
  }
  event.stopPropagation();
}
