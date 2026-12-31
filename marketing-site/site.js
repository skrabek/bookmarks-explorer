// Bookmarks Explorer website. Designed by Skrabek.
const CHROME_WEB_STORE_URL = "https://chromewebstore.google.com/detail/bookmarks-explorer/bfjogedkckcnhiodamhckllnmcmlmaee";
// Optional tip link. Tips are voluntary, go to Skrabek (not Google), and never unlock features.
const DONATE_URL = "https://buy.stripe.com/8x24gB1M92LG2hneyU8Zq00";

// ---------- Icons (Lucide, self-hosted in assets/icons.js) ----------

const SVG_NS = "http://www.w3.org/2000/svg";

function icon(name, className = "") {
  const svg = document.createElementNS(SVG_NS, "svg");
  for (const [key, value] of Object.entries({
    viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2",
    "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true",
    class: `lucide lucide-${name} ${className}`.trim()
  })) svg.setAttribute(key, value);
  for (const [tag, attrs] of (window.SITE_ICONS || {})[name] || []) {
    const child = document.createElementNS(SVG_NS, tag);
    for (const [key, value] of Object.entries(attrs)) child.setAttribute(key, value);
    svg.append(child);
  }
  return svg;
}

function hydrateIcons(root = document) {
  root.querySelectorAll("i[data-icon]").forEach(el => el.replaceWith(icon(el.dataset.icon, el.className)));
}

// ---------- Platform ----------

const isMac = /Mac|iPhone|iPad/.test(navigator.userAgentData?.platform || navigator.platform || "");
let platform = isMac ? "mac" : "win";

function setPlatform(next) {
  platform = next;
  document.querySelectorAll(".platform-toggle button").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.platform === next));
  });
  document.querySelectorAll("kbd.mod").forEach(kbd => {
    kbd.textContent = next === "mac" ? "⌘" : "Ctrl";
  });
  renderShortcutTable();
}

// ---------- Store button ----------

function detectBrowser() {
  const brands = navigator.userAgentData?.brands?.map(brand => brand.brand.toLowerCase()) || [];
  const ua = navigator.userAgent.toLowerCase();
  if (brands.some(brand => brand.includes("brave")) || navigator.brave) return "brave";
  if (brands.some(brand => brand.includes("edge")) || ua.includes("edg/")) return "edge";
  if (brands.some(brand => brand.includes("opera")) || ua.includes("opr/")) return "opera";
  if (brands.some(brand => brand.includes("chrome")) || ua.includes("chrome")) return "chrome";
  if (ua.includes("firefox")) return "firefox";
  if (ua.includes("safari")) return "safari";
  return "unknown";
}

function setupStoreLinks() {
  document.querySelectorAll(".store-link").forEach(link => {
    link.href = CHROME_WEB_STORE_URL;
    if (CHROME_WEB_STORE_URL !== "#") {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  });
  document.querySelectorAll(".donate-link").forEach(link => {
    link.href = DONATE_URL;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  });
  const label = document.getElementById("primaryCtaLabel");
  const iconEl = document.getElementById("primaryCtaIcon");
  const note = document.getElementById("browserSupportNote");
  if (!label) return;
  const browser = detectBrowser();
  const config = {
    chrome: ["Add to Chrome — it's free", "browser-chrome", "Free. Works entirely in your browser — no account, no tracking."],
    edge: ["Get it from the Chrome Web Store", "browser-edge", "Edge detected: allow extensions from other stores, then install from the Chrome Web Store."],
    brave: ["Get it from the Chrome Web Store", "browser-brave", "Brave detected: install straight from the Chrome Web Store."],
    opera: ["Get it from the Chrome Web Store", "browser-opera", "Opera detected: use the Install Chrome Extensions add-on, then install."],
    firefox: ["Available for Chrome", "app-icon", "Bookmarks Explorer is built for Chrome and Chromium browsers. Try the live demo below in any browser."],
    safari: ["Available for Chrome", "app-icon", "Bookmarks Explorer is built for Chrome and Chromium browsers. Try the live demo below in any browser."]
  }[browser];
  if (!config) return;
  label.textContent = config[0];
  // The page may already show this icon: use the same address, so it isn't fetched twice.
  iconEl.src = document.querySelector(`img[src*="/${config[1]}.svg"]`)?.src || `assets/icons/${config[1]}.svg`;
  if (note) note.textContent = config[2];
}

// ---------- Header & reveal-on-scroll ----------

function setupChrome() {
  const header = document.querySelector(".site-header");
  const onScroll = () => header?.classList.toggle("is-scrolled", window.scrollY > 8);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    items.forEach(el => el.classList.add("is-visible"));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
  items.forEach((el, index) => {
    el.style.setProperty("--reveal-delay", `${(index % 6) * 50}ms`);
    observer.observe(el);
  });
}

// ---------- Live demo + "Try these" checklist ----------

const TASKS = [
  { id: "folder", title: "Open a folder", how: "Click a folder in the left panel, or double-click a folder's icon in the list. Then try the Back and Up buttons.", test: m => m.type === "navigate" },
  { id: "rename", title: "Rename by double-clicking", how: "Double-click any bookmark name or URL, type something new, and press Enter.", test: m => m.type === "toast" && /^(Renamed|Edited URL)/.test(m.text) },
  { id: "drag", title: "Drag a bookmark into a folder", how: "Drag a row onto a folder — in the list or in the left panel.", test: m => m.type === "toast" && /^Moved /.test(m.text) },
  { id: "reorder", title: "Drag to reorder", how: "Drag a row between two others. A blue line shows where it will land.", test: m => m.type === "toast" && /^Reordered/.test(m.text) },
  { id: "multi", title: "Select several items", how: `Shift-click a range, ${isMac ? "⌘" : "Ctrl"}-click individual rows, or drag a box across blank space.`, test: m => m.type === "multiselect" },
  { id: "search", title: "Search every folder", how: "Type in the search box at the top, e.g. “recipe”. Each result shows the folder it's in.", test: m => m.type === "search" },
  { id: "sort", title: "Sort a folder", how: "Click Sort in the toolbar and pick an order.", test: m => m.type === "toast" && /^Sorted/.test(m.text) },
  { id: "context", title: "Right-click for more", how: "Right-click a bookmark, a folder, or blank space to see what you can do.", test: m => m.type === "contextmenu" },
  { id: "undo", title: "Undo a change", how: `Delete something, then press ${isMac ? "⌘Z" : "Ctrl+Z"} or click Undo in the message.`, test: m => m.type === "toast" && /^Undid/.test(m.text) },
  { id: "ai", title: "Organize with AI", how: "Open “Read later” and click AI organize. No AI handy? Use the sample reply.", action: "Fill in a sample AI reply", test: m => m.type === "toast" && /^AI organize/.test(m.text) }
];

const done = new Set();
let frame;
let openTaskId = null;

function loadProgress() {
  try {
    JSON.parse(localStorage.getItem("be-tour") || "[]").forEach(id => done.add(id));
  } catch {
    // Storage unavailable; start fresh.
  }
}

function saveProgress() {
  try {
    localStorage.setItem("be-tour", JSON.stringify([...done]));
  } catch {
    // Ignore.
  }
}

function renderTour() {
  const list = document.getElementById("tourList");
  if (!list) return;
  list.replaceChildren();
  for (const task of TASKS) {
    const isDone = done.has(task.id);
    const li = document.createElement("li");
    li.className = `tour-item${isDone ? " is-done" : ""}${openTaskId === task.id ? " is-open" : ""}`;
    li.dataset.task = task.id;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "tour-item-head";
    button.setAttribute("aria-expanded", String(openTaskId === task.id));
    button.append((isDone ? icon("circle-check", "tour-check") : icon("circle", "tour-check")), Object.assign(document.createElement("span"), { textContent: task.title }), icon("chevron-down", "tour-caret"));
    button.addEventListener("click", () => {
      openTaskId = openTaskId === task.id ? null : task.id;
      renderTour();
    });
    const body = document.createElement("div");
    body.className = "tour-item-body";
    body.append(Object.assign(document.createElement("p"), { textContent: task.how }));
    if (task.action) {
      const action = document.createElement("button");
      action.type = "button";
      action.className = "button button-small button-primary";
      action.append(icon("sparkles"), Object.assign(document.createElement("span"), { textContent: task.action }));
      action.addEventListener("click", fillSampleAiReply);
      body.append(action);
    }
    li.append(button, body);
    list.append(li);
  }
  const count = done.size;
  document.getElementById("tourCount").textContent = `${count} of ${TASKS.length}`;
  document.getElementById("tourBar").style.width = `${(count / TASKS.length) * 100}%`;
  document.getElementById("tourDone").hidden = count < TASKS.length;
}

function completeTask(id) {
  if (done.has(id)) return;
  done.add(id);
  saveProgress();
  if (openTaskId === id) openTaskId = TASKS.find(task => !done.has(task.id))?.id ?? null;
  renderTour();
  const item = document.querySelector(`.tour-item[data-task="${id}"]`);
  item?.classList.add("just-done");
  if (done.size === TASKS.length) celebrate();
}

function startPlayground({ focus = true } = {}) {
  const cover = document.getElementById("playgroundCover");
  if (cover && !cover.hidden) {
    cover.classList.add("is-leaving");
    setTimeout(() => {
      cover.hidden = true;
    }, 200);
  }
  if (focus) frame?.focus();
}

function fillSampleAiReply() {
  startPlayground();
  openTaskId = "ai";
  renderTour();
  const run = () => {
    const ok = frame.contentWindow?.__playground?.fillAiReply();
    if (ok === false) showActivity("Couldn't find the “Read later” folder — press Reset demo and try again.");
  };
  if (frame.contentWindow?.__playground) run();
  else frame.addEventListener("load", run, { once: true });
}

function showActivity(text) {
  const el = document.getElementById("tourActivity");
  if (!el) return;
  el.textContent = text;
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}

function setupPlayground() {
  frame = document.getElementById("playgroundFrame");
  if (!frame) return;
  loadProgress();
  renderTour();

  document.getElementById("playgroundCover")?.addEventListener("click", () => startPlayground());
  document.getElementById("playgroundReset")?.addEventListener("click", () => {
    frame.contentWindow?.location.reload();
    showActivity("Demo reset. Sample bookmarks are back.");
  });
  document.getElementById("aiTryButton")?.addEventListener("click", () => {
    document.getElementById("try").scrollIntoView({ behavior: "smooth", block: "start" });
    fillSampleAiReply();
  });

  // "Try it" links on feature cards: jump to the demo and open that task's instructions.
  document.querySelectorAll(".try-link[data-task]").forEach(link => {
    link.addEventListener("click", () => {
      openTaskId = link.dataset.task;
      renderTour();
      document.getElementById("try").scrollIntoView({ behavior: "smooth", block: "start" });
      const item = document.querySelector(`.tour-item[data-task="${openTaskId}"]`);
      item?.classList.add("pulse");
      setTimeout(() => item?.classList.remove("pulse"), 1600);
    });
  });

  window.addEventListener("message", event => {
    if (event.source !== frame.contentWindow || event.data?.source !== "bookmarks-explorer-playground") return;
    const message = event.data;
    if (message.type === "toast" && message.text) showActivity(message.text);
    if (message.type === "opened") showActivity(`Opened ${message.url} in a new tab.`);
    for (const task of TASKS) {
      if (task.test(message)) completeTask(task.id);
    }
  });
}

function celebrate() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colors = ["#2f6fd6", "#f6bd42", "#1d7a57", "#8ab4f8", "#e8710a"];
  const host = document.querySelector(".tour");
  if (!host) return;
  for (let i = 0; i < 36; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.setProperty("--x", `${Math.random() * 100}%`);
    piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 120}px`);
    piece.style.setProperty("--delay", `${Math.random() * 300}ms`);
    piece.style.setProperty("--spin", `${Math.random() * 720 - 360}deg`);
    piece.style.background = colors[i % colors.length];
    host.append(piece);
    setTimeout(() => piece.remove(), 2200);
  }
}

// ---------- Shortcut tester ----------

const SHORTCUTS = [
  { id: "copy", label: "Copy", keys: { win: ["Ctrl", "C"], mac: ["⌘", "C"] }, desc: "Copies the selection, and puts its links on your clipboard." },
  { id: "cut", label: "Cut", keys: { win: ["Ctrl", "X"], mac: ["⌘", "X"] }, desc: "Marks the selection to move. Paste it into another folder." },
  { id: "paste", label: "Paste", keys: { win: ["Ctrl", "V"], mac: ["⌘", "V"] }, desc: "Pastes copied items — or turns a copied URL into a bookmark." },
  { id: "duplicate", label: "Duplicate", keys: { win: ["Ctrl", "D"], mac: ["⌘", "D"] }, desc: "Makes a copy right below the original, folders included." },
  { id: "undo", label: "Undo", keys: { win: ["Ctrl", "Z"], mac: ["⌘", "Z"] }, desc: "Steps back one change. Press again to keep going." },
  { id: "selectAll", label: "Select all", keys: { win: ["Ctrl", "A"], mac: ["⌘", "A"] }, desc: "Selects everything in the current folder." },
  { id: "search", label: "Search", keys: { win: ["Ctrl", "F"], mac: ["⌘", "F"] }, desc: "Jumps to the search box to look through every folder." },
  { id: "preview", label: "Toggle preview", keys: { win: ["Ctrl", "Shift", "P"], mac: ["⌘", "⇧", "P"] }, desc: "Shows or hides the preview panel." },
  { id: "rename", label: "Rename", keys: { win: ["F2"], mac: ["F2"] }, desc: "Edits the selected item's name in place." },
  { id: "delete", label: "Delete", keys: { win: ["Delete"], mac: ["⌫"] }, desc: "Deletes the selection. Undo brings it back." },
  { id: "open", label: "Open", keys: { win: ["Enter"], mac: ["Enter"] }, desc: "Opens the selected bookmark in a new tab, or enters a folder." },
  { id: "back", label: "Back / Forward", keys: { win: ["Alt", "← →"], mac: ["⌥", "← →"] }, desc: "Moves through the folders you've visited." },
  { id: "up", label: "Up a folder", keys: { win: ["Alt", "↑"], mac: ["⌥", "↑"] }, desc: "Goes to the parent folder." },
  { id: "escape", label: "Cancel", keys: { win: ["Esc"], mac: ["Esc"] }, desc: "Cancels an edit, a drag, or clears the selection." }
];

function matchShortcut(event) {
  const mod = platform === "mac" ? event.metaKey : event.ctrlKey;
  const key = event.key.toLowerCase();
  const plain = mod && !event.altKey;
  if (plain && event.shiftKey && key === "p") return "preview";
  if (plain && !event.shiftKey) {
    const map = { c: "copy", x: "cut", v: "paste", d: "duplicate", z: "undo", a: "selectAll", f: "search" };
    if (map[key]) return map[key];
  }
  if (event.altKey && (key === "arrowleft" || key === "arrowright")) return "back";
  if (event.altKey && key === "arrowup") return "up";
  if (key === "f2") return "rename";
  if (key === "delete" || (platform === "mac" && key === "backspace")) return "delete";
  if (key === "enter") return "open";
  if (key === "escape") return "escape";
  return null;
}

function keycaps(keys) {
  const wrap = document.createElement("span");
  wrap.className = "keys";
  keys.forEach(key => wrap.append(Object.assign(document.createElement("kbd"), { textContent: key })));
  return wrap;
}

function renderShortcutTable() {
  const table = document.getElementById("shortcutTable");
  if (!table) return;
  table.replaceChildren(...SHORTCUTS.map(shortcut => {
    const li = document.createElement("li");
    li.dataset.shortcut = shortcut.id;
    li.append(Object.assign(document.createElement("span"), { textContent: shortcut.label }), keycaps(shortcut.keys[platform]));
    return li;
  }));
}

function setupShortcutPad() {
  const pad = document.getElementById("shortcutPad");
  if (!pad) return;
  const keysEl = document.getElementById("padKeys");
  const result = document.getElementById("padResult");
  const hint = document.getElementById("padHint");
  let clearTimer = null;

  pad.addEventListener("focus", () => {
    result.textContent = "Listening… press a shortcut";
    pad.classList.add("is-listening");
  });
  pad.addEventListener("blur", () => {
    result.textContent = "Click here, then press a shortcut";
    pad.classList.remove("is-listening");
    hint.textContent = "";
  });
  pad.addEventListener("keydown", event => {
    if (event.key === "Tab") return;
    if (["Control", "Meta", "Shift", "Alt"].includes(event.key)) return;
    event.preventDefault();
    const id = matchShortcut(event);
    const pressed = [];
    if (event.ctrlKey) pressed.push("Ctrl");
    if (event.metaKey) pressed.push("⌘");
    if (event.altKey) pressed.push(platform === "mac" ? "⌥" : "Alt");
    if (event.shiftKey) pressed.push(platform === "mac" ? "⇧" : "Shift");
    const names = { arrowleft: "←", arrowright: "→", arrowup: "↑", arrowdown: "↓", escape: "Esc", backspace: "⌫", " ": "Space" };
    const key = event.key.toLowerCase();
    pressed.push(names[key] || (event.key.length === 1 ? event.key.toUpperCase() : event.key));
    keysEl.replaceChildren(...keycaps(pressed).children);

    document.querySelectorAll("#shortcutTable li").forEach(li => li.classList.toggle("is-hit", li.dataset.shortcut === id));
    const shortcut = SHORTCUTS.find(item => item.id === id);
    pad.classList.toggle("is-hit", !!shortcut);
    pad.classList.toggle("is-miss", !shortcut);
    if (shortcut) {
      result.textContent = shortcut.label;
      hint.textContent = shortcut.desc;
    } else {
      result.textContent = "Not a Bookmarks Explorer shortcut";
      hint.textContent = "Try one from the list, like undo or duplicate.";
    }
    clearTimeout(clearTimer);
    clearTimer = setTimeout(() => {
      pad.classList.remove("is-hit", "is-miss");
      document.querySelectorAll("#shortcutTable li.is-hit").forEach(li => li.classList.remove("is-hit"));
    }, 1800);
  });
}

// ---------- Help page filter ----------

function setupHelpFilter() {
  const input = document.getElementById("helpFilter");
  if (!input) return;
  const cards = [...document.querySelectorAll("#helpGrid .help-card")];
  const empty = document.getElementById("helpEmpty");
  input.addEventListener("input", () => {
    const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const card of cards) {
      const haystack = `${card.textContent} ${card.dataset.keywords || ""}`.toLowerCase();
      const match = terms.every(term => haystack.includes(term));
      card.hidden = !match;
      if (match) shown += 1;
    }
    empty.hidden = shown > 0;
  });
  // Deep links like features.html#undo pre-fill the filter.
  let hash = location.hash.slice(1);
  try { hash = decodeURIComponent(hash); } catch { /* a stray % in the address: use it as it is */ }
  if (hash) {
    input.value = hash;
    input.dispatchEvent(new Event("input"));
  }
}

// ---------- Changelog filters ----------

function setupChangelogFilters() {
  const buttons = document.querySelectorAll(".changelog-filters button");
  if (!buttons.length) return;
  buttons.forEach(button => button.addEventListener("click", () => {
    const filter = button.dataset.filter;
    buttons.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
    document.querySelectorAll(".cl-group").forEach(group => {
      group.hidden = filter !== "all" && group.dataset.group !== filter;
    });
  }));
}

// ---------- Boot ----------

document.addEventListener("DOMContentLoaded", () => {
  hydrateIcons();
  setupStoreLinks();
  setupChrome();
  setupPlayground();
  setupShortcutPad();
  setupHelpFilter();
  setupChangelogFilters();
  document.querySelectorAll(".platform-toggle button").forEach(button => {
    button.addEventListener("click", () => setPlatform(button.dataset.platform));
  });
  setPlatform(platform);
});
