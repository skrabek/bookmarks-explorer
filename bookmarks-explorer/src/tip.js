import { h } from "./dom.js";
import { icon } from "./icons.js";
import { DONATE_URL, persist, state } from "./state.js";
import { isMenuOpen } from "./menu.js";
import { isDragging } from "./dnd.js";

// A single, gentle "enjoying it?" tip message after a few minutes of real use.
// Chrome Web Store rules: no system notifications, nothing disruptive, nothing locked
// behind payment. So this is an in-page card that appears once, never takes focus, never
// blocks anything, and is gone for good the moment it's dismissed (or even just shown).
const SHOW_AFTER_MS = 5 * 60 * 1000;
const TICK_MS = 15 * 1000;
const ACTIVE_WINDOW_MS = 60 * 1000;

let usageMs = 0;
let lastInteraction = 0;
let timer = null;

export async function initTipPrompt() {
  let saved = {};
  try {
    saved = await chrome.storage.local.get(["usageMs", "tipPromptShown"]);
  } catch {
    return;
  }
  if (saved.tipPromptShown) return;
  usageMs = Number(saved.usageMs) || 0;

  const markActive = () => {
    lastInteraction = Date.now();
  };
  for (const type of ["pointerdown", "keydown", "wheel"]) {
    window.addEventListener(type, markActive, { capture: true, passive: true });
  }
  timer = setInterval(tick, TICK_MS);
}

// Only count time when the manager is visible and the person has used it in the last minute.
function tick() {
  const active = document.visibilityState === "visible" && document.hasFocus() && Date.now() - lastInteraction < ACTIVE_WINDOW_MS;
  if (!active) return;
  usageMs += TICK_MS;
  persist({ usageMs });
  if (usageMs >= SHOW_AFTER_MS && isQuietMoment()) show();
}

function isQuietMoment() {
  return !state.inlineEdit && !isDragging() && !isMenuOpen() && !document.querySelector("dialog[open]") && !document.body.classList.contains("is-marquee");
}

function show() {
  clearInterval(timer);
  // Recorded as soon as it appears, so it's never shown twice.
  persist({ tipPromptShown: true });

  const close = () => {
    card.classList.remove("is-visible");
    setTimeout(() => card.remove(), 200);
  };
  const card = h("aside.tip-card", { role: "complementary", "aria-label": "Support Bookmarks Explorer" },
    h("span.tip-card-icon", {}, icon("heart")),
    h("div.tip-card-body", {},
      h("strong", {}, "Enjoying Bookmarks Explorer?"),
      h("p", {}, "It's free and always will be. If it's saving you time, you can leave an optional tip for its maker, Skrabek."),
      h("div.tip-card-actions", {},
        h("button.button.button-primary", {
          type: "button",
          onclick: () => {
            chrome.tabs.create({ url: DONATE_URL }).catch(() => {});
            close();
          }
        }, icon("heart"), h("span", {}, "Leave a tip")),
        h("button.button", { type: "button", onclick: close }, "Maybe later")
      )
    ),
    h("button.icon-button.tip-card-close", { type: "button", "aria-label": "Dismiss", title: "Dismiss", onclick: close }, icon("x"))
  );
  document.body.append(card);
  requestAnimationFrame(() => card.classList.add("is-visible"));
}
