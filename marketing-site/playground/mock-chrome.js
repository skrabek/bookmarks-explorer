// A fake chrome.* environment so the real Bookmarks Explorer app can run on the website
// with sample bookmarks. Nothing leaves the page: changes live in memory and reset on reload.
(() => {
  // ---------- Sample bookmarks ----------
  let nextId = 1000;
  const DAY = 86400000;
  const now = Date.now();
  const bm = (id, title, url, age = 10) => ({ id, title, url, dateAdded: now - age * DAY });
  const folder = (id, title, children, extra = {}) => ({ id, title, children, dateAdded: now - 400 * DAY, ...extra });

  const root = folder("0", "", [
    folder("1", "Bookmarks bar", [
      folder("10", "Design", [
        bm("100", "Figma", "https://www.figma.com/", 120),
        bm("101", "Lucide icons", "https://lucide.dev/", 30),
        bm("102", "Refactoring UI", "https://www.refactoringui.com/", 200),
        folder("11", "Inspiration", [
          bm("110", "Dribbble", "https://dribbble.com/", 90),
          bm("111", "Awwwards", "https://www.awwwards.com/", 60)
        ]),
        bm("103", "Coolors palette generator", "https://coolors.co/", 15),
        bm("104", "Google Fonts", "https://fonts.google.com/", 300)
      ]),
      folder("12", "Development", [
        bm("120", "GitHub", "https://github.com/", 500),
        bm("121", "MDN Web Docs", "https://developer.mozilla.org/", 450),
        bm("122", "Can I use", "https://caniuse.com/", 80),
        bm("123", "Chrome extension docs", "https://developer.chrome.com/docs/extensions", 40),
        bm("124", "Stack Overflow", "https://stackoverflow.com/", 700)
      ]),
      folder("13", "Read later", [
        bm("130", "Sourdough starter troubleshooting", "https://www.kingarthurbaking.com/blog/sourdough", 3),
        bm("131", "CSS grid complete guide", "https://css-tricks.com/snippets/css/complete-guide-grid/", 5),
        bm("132", "Weekend hiking trails near me", "https://www.alltrails.com/", 8),
        bm("133", "Accessible menu patterns", "https://www.w3.org/WAI/ARIA/apg/patterns/menubar/", 2),
        bm("134", "Weeknight pasta recipes", "https://www.seriouseats.com/pasta", 6),
        bm("135", "JavaScript event loop explained", "https://javascript.info/event-loop", 9),
        bm("136", "Packing list for a long weekend", "https://www.rei.com/learn/expert-advice/backpacking-checklist.html", 12),
        bm("137", "Color contrast checker", "https://webaim.org/resources/contrastchecker/", 1),
        bm("138", "Roast chicken, the simple way", "https://www.bonappetit.com/recipe/simple-roast-chicken", 4),
        bm("139", "National park campsite booking", "https://www.recreation.gov/", 11)
      ]),
      folder("14", "Recipes", [
        bm("140", "Budget Bytes", "https://www.budgetbytes.com/", 150)
      ]),
      bm("150", "Wikipedia", "https://en.wikipedia.org/", 900),
      bm("151", "Skrabek", "https://skrabek.com/", 20)
    ], { folderType: "bookmarks-bar" }),
    folder("2", "Other bookmarks", [
      bm("200", "Internet Archive", "https://archive.org/", 800),
      folder("20", "Travel", [bm("201", "Rome2Rio", "https://www.rome2rio.com/", 100)])
    ], { folderType: "other" }),
    folder("3", "Mobile bookmarks", [], { folderType: "mobile" })
  ]);

  const byId = new Map();
  const reindex = (node, parentId) => {
    byId.set(node.id, node);
    if (parentId) node.parentId = parentId;
    (node.children || []).forEach((child, index) => {
      child.index = index;
      reindex(child, node.id);
    });
  };
  reindex(root);

  const clone = value => JSON.parse(JSON.stringify(value));
  const plain = node => {
    const copy = { ...node };
    delete copy.children;
    return clone(copy);
  };
  const need = id => {
    const node = byId.get(id);
    if (!node) throw new Error("Can't find bookmark for id.");
    return node;
  };

  // ---------- Events ----------
  const listeners = {};
  const event = name => {
    listeners[name] = [];
    return { addListener: fn => listeners[name].push(fn) };
  };
  const fire = (name, ...args) => {
    setTimeout(() => listeners[name].forEach(fn => fn(...args)), 0);
    post({ type: "bookmarks", name });
  };

  function post(message) {
    try {
      window.parent?.postMessage({ source: "bookmarks-explorer-playground", ...message }, "*");
    } catch {
      // Not embedded.
    }
  }

  // ---------- chrome.* ----------
  // The website has its own tip links, so the demo never shows the in-app tip card.
  const memoryStore = { previewOpen: false, tipPromptShown: true };

  window.chrome = {
    runtime: { id: "playground", getURL: path => `https://favicon.playground${path}` },
    bookmarks: {
      onCreated: event("onCreated"),
      onRemoved: event("onRemoved"),
      onChanged: event("onChanged"),
      onMoved: event("onMoved"),
      onChildrenReordered: event("onChildrenReordered"),
      onImportEnded: event("onImportEnded"),
      async getTree() {
        return [clone(root)];
      },
      async get(id) {
        return [plain(need(id))];
      },
      async getChildren(id) {
        return (need(id).children || []).map(plain);
      },
      async create({ parentId, title = "", url, index }) {
        const parent = need(parentId);
        const node = { id: String(nextId++), title, dateAdded: Date.now() };
        if (url) node.url = url;
        else node.children = [];
        const at = index ?? parent.children.length;
        if (at > parent.children.length) throw new Error("Index out of bounds.");
        parent.children.splice(at, 0, node);
        reindex(parent);
        fire("onCreated", node.id, plain(node));
        return plain(node);
      },
      async update(id, changes) {
        const node = need(id);
        if (node.parentId === "0") throw new Error("Can't modify the root bookmark folders.");
        Object.assign(node, changes);
        fire("onChanged", id, changes);
        return plain(node);
      },
      async move(id, { parentId, index }) {
        const node = need(id);
        const oldParent = need(node.parentId);
        const newParent = need(parentId ?? node.parentId);
        const oldIndex = oldParent.children.indexOf(node);
        let at = index ?? newParent.children.length;
        // Same semantics as Chrome: the index is measured before the node is removed.
        if (oldParent === newParent && at > oldIndex) at -= 1;
        oldParent.children.splice(oldIndex, 1);
        newParent.children.splice(Math.min(at, newParent.children.length), 0, node);
        reindex(oldParent);
        reindex(newParent);
        fire("onMoved", id, {});
        return plain(node);
      },
      async remove(id) {
        const node = need(id);
        if (node.children?.length) throw new Error("Can't remove non-empty folder.");
        const parent = need(node.parentId);
        parent.children.splice(parent.children.indexOf(node), 1);
        byId.delete(id);
        reindex(parent);
        fire("onRemoved", id, {});
      },
      async removeTree(id) {
        const node = need(id);
        const parent = need(node.parentId);
        parent.children.splice(parent.children.indexOf(node), 1);
        reindex(parent);
        fire("onRemoved", id, {});
      }
    },
    storage: {
      local: {
        async get(keys) {
          const out = {};
          for (const key of keys) if (key in memoryStore) out[key] = memoryStore[key];
          return out;
        },
        async set(values) {
          Object.assign(memoryStore, values);
        }
      }
    },
    tabs: {
      async create({ url }) {
        openForReal(url);
        return { id: 1 };
      }
    },
    windows: {
      async create({ url }) {
        (Array.isArray(url) ? url : [url]).forEach(openForReal);
        return {};
      }
    }
  };

  function openForReal(url) {
    if (/^https?:/i.test(url)) window.open(url, "_blank", "noopener");
    post({ type: "opened", url });
  }

  // ---------- Letter favicons (no third-party requests) ----------
  const COLORS = ["#2f6fd6", "#1d7a57", "#b4532a", "#7b4bc4", "#c2410c", "#0e7490", "#be185d", "#4d7c0f"];
  function letterIcon(pageUrl) {
    let host = "";
    try {
      host = new URL(pageUrl).hostname.replace(/^www\./, "");
    } catch {
      // Keep blank.
    }
    const letter = (host[0] || "?").toUpperCase();
    let hash = 0;
    for (const char of host) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    const color = COLORS[hash % COLORS.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="${color}"/><text x="16" y="22" font-family="Arial,sans-serif" font-size="18" font-weight="700" fill="#fff" text-anchor="middle">${letter}</text></svg>`;
    return `data:image/svg+xml,${encodeURIComponent(svg)}`;
  }
  const srcDescriptor = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, "src");
  Object.defineProperty(HTMLImageElement.prototype, "src", {
    get() {
      return srcDescriptor.get.call(this);
    },
    set(value) {
      const match = String(value).match(/_favicon\/\?pageUrl=([^&]+)/);
      srcDescriptor.set.call(this, match ? letterIcon(decodeURIComponent(match[1])) : value);
    },
    configurable: true
  });
  // Some code sets src via setAttribute (e.g. the AI review tree); rewrite those too.
  const originalSetAttribute = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function setAttribute(name, value) {
    if (this instanceof HTMLImageElement && name === "src") {
      const match = String(value).match(/_favicon\/\?pageUrl=([^&]+)/);
      if (match) value = letterIcon(decodeURIComponent(match[1]));
    }
    return originalSetAttribute.call(this, name, value);
  };

  // ---------- In-memory history (keeps the host page's Back button alone) ----------
  const stack = [null];
  let position = 0;
  const pop = () => window.dispatchEvent(new PopStateEvent("popstate", { state: stack[position] }));
  history.pushState = state => {
    stack.splice(position + 1);
    stack.push(state);
    position += 1;
    post({ type: "navigate" });
  };
  history.replaceState = state => {
    stack[position] = state;
  };
  history.back = () => {
    if (position > 0) {
      position -= 1;
      pop();
      post({ type: "navigate" });
    }
  };
  history.forward = () => {
    if (position < stack.length - 1) {
      position += 1;
      pop();
      post({ type: "navigate" });
    }
  };
  Object.defineProperty(history, "state", { get: () => stack[position], configurable: true });

  // ---------- Don't steal focus from the host page until the visitor uses the demo ----------
  let engaged = false;
  const engage = () => {
    engaged = true;
  };
  window.addEventListener("pointerdown", engage, true);
  window.addEventListener("keydown", engage, true);
  const originalFocus = HTMLElement.prototype.focus;
  HTMLElement.prototype.focus = function focus(options) {
    if (!engaged && window.parent !== window) return;
    return originalFocus.call(this, options);
  };

  // ---------- Hooks the host page uses for the "Try these" checklist ----------
  function observeApp() {
    const toast = document.getElementById("toastMessage");
    if (toast) {
      new MutationObserver(() => {
        if (!document.getElementById("toast").hidden) post({ type: "toast", text: toast.textContent });
      }).observe(toast, { childList: true, characterData: true, subtree: true });
    }
    document.getElementById("searchInput")?.addEventListener("input", event => {
      if (event.target.value.trim()) post({ type: "search" });
    });
    document.addEventListener("contextmenu", () => post({ type: "contextmenu" }), true);
    const selectionCount = document.getElementById("selectionCount");
    new MutationObserver(() => {
      if (!selectionCount.hidden) post({ type: "multiselect" });
    }).observe(selectionCount, { attributes: true, attributeFilter: ["hidden"] });
    document.getElementById("previewToggleButton")?.addEventListener("click", () => post({ type: "preview" }));
    document.getElementById("helpButton")?.addEventListener("click", () => post({ type: "help" }));
    new MutationObserver(() => {
      if (document.getElementById("aiOrganizeDialog")?.open) post({ type: "ai-open" });
    }).observe(document.getElementById("aiOrganizeDialog"), { attributes: true, attributeFilter: ["open"] });
  }
  document.addEventListener("DOMContentLoaded", observeApp);

  // A believable AI reply for the "Read later" folder, so the AI flow can be tried end to end.
  const SAMPLE_AI_REPLY = {
    version: 1,
    summary: "Grouped your reading list into cooking, web development, and outdoors.",
    foldersToCreate: [
      { tempId: "cooking", title: "Cooking", parentId: "CURRENT_FOLDER_ID", index: 0 },
      { tempId: "webdev", title: "Web development", parentId: "CURRENT_FOLDER_ID", index: 1 },
      { tempId: "outdoors", title: "Outdoors & travel", parentId: "CURRENT_FOLDER_ID", index: 2 }
    ],
    moves: [
      { id: "130", targetParentId: "cooking" },
      { id: "134", targetParentId: "cooking" },
      { id: "138", targetParentId: "cooking" },
      { id: "131", targetParentId: "webdev" },
      { id: "133", targetParentId: "webdev" },
      { id: "135", targetParentId: "webdev" },
      { id: "137", targetParentId: "webdev" },
      { id: "132", targetParentId: "outdoors" },
      { id: "136", targetParentId: "outdoors" },
      { id: "139", targetParentId: "outdoors" }
    ],
    unchanged: []
  };

  window.__playground = {
    fillAiReply() {
      const dialog = document.getElementById("aiOrganizeDialog");
      if (dialog?.open) dialog.close();
      const readLater = document.querySelector('.folder-row[data-id="13"]');
      if (!readLater) return false;
      readLater.click();
      setTimeout(() => {
        document.getElementById("aiOrganizeButton")?.click();
        setTimeout(fill, 150);
      }, 150);
      return true;
      function fill() {
        const field = document.getElementById("aiImportField");
        if (!field) return;
        // Only ids that are still in the export (the visitor may have moved some already).
        const prompt = document.getElementById("aiPromptField").value;
        const reply = clone(SAMPLE_AI_REPLY);
        reply.moves = reply.moves.filter(move => prompt.includes(`"id": "${move.id}"`));
        field.value = JSON.stringify(reply, null, 2);
        field.dispatchEvent(new Event("input", { bubbles: true }));
      }
    }
  };
})();
