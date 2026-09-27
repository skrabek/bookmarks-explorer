const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { pathToFileURL } = require("node:url");

const root = path.resolve(__dirname, "..");
const outputDir = path.join(__dirname, "screenshots");
const demoHtmlPath = path.join(__dirname, "real-ui-demo.html");
const manifestPath = path.join(outputDir, "screenshot-manifest.json");

const scenes = [
  ["main-explorer-view", "Main Bookmarks Explorer interface"],
  ["folder-tree-navigation", "Folder tree navigation"],
  ["inline-bookmark-title-edit", "Inline bookmark title editing"],
  ["inline-bookmark-url-edit", "Inline bookmark URL editing"],
  ["bookmark-context-menu", "Bookmark context menu"],
  ["folder-context-menu", "Folder context menu"],
  ["blank-space-context-menu", "Blank-space bookmark panel menu"],
  ["drag-bookmark-into-folder", "Drag bookmark into folder"],
  ["reorder-bookmarks", "Reorder bookmarks in the current folder"],
  ["sort-menu", "Sort current folder menu"],
  ["preview-blocked-fallback", "Blocked preview fallback"],
  ["preview-live-page", "Expanded preview panel"],
  ["copy-paste-folder", "Copy and paste support"],
  ["create-folder-with-selection", "Create folder with selection"],
  ["delete-folder-confirmation", "Folder delete confirmation"],
  ["undo-after-action", "Undo after an action"],
  ["ai-organize-copy-steps", "AI organize copy steps"],
  ["ai-organize-paste-validate", "AI organize paste and validate"],
  ["ai-organize-preview-tree", "AI organize preview tree"],
  ["ai-organize-checkbox-approval", "AI organize checkbox approval"],
  ["help-screen", "Help screen"],
  ["mac-shortcuts", "macOS shortcut labels"],
  ["windows-shortcuts", "Windows and Linux shortcut labels"],
  ["search-results", "Search results"],
  ["final-overview", "Full overview"],
];

function findChrome() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    path.join(process.env.LOCALAPPDATA || "", "Google\\Chrome\\Application\\chrome.exe"),
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  const found = candidates.find((candidate) => candidate && fs.existsSync(candidate));
  if (!found) throw new Error("Could not find Chrome or Edge for headless screenshots.");
  return found;
}

function buildDemoHtml() {
  let html = fs.readFileSync(path.join(root, "manager.html"), "utf8");
  html = html.replace('href="manager.css"', 'href="../manager.css"');
  html = html.replace('<script src="manager.js"></script>', `<script>${mockChromeScript()}</script>\n  <script src="../manager.js"></script>\n  <script>${sceneScript()}</script>`);
  return html;
}

function mockChromeScript() {
  return String.raw`
(() => {
  const sceneId = location.hash.replace("#", "") || "main-explorer-view";
  const clone = value => JSON.parse(JSON.stringify(value));
  let nextId = 900;
  const listeners = new Set();
  const storage = {
    selectedFolderId: "10",
    collapsedFolderIds: sceneId === "folder-tree-navigation" ? ["14"] : [],
    previewOpen: sceneId.includes("preview") || sceneId === "main-explorer-view" || sceneId === "final-overview",
    previewWidth: 380,
    previewZoom: 0.75
  };

  const tree = [{
    id: "0",
    title: "",
    children: [
      {
        id: "1",
        title: "Bookmarks Bar",
        parentId: "0",
        index: 0,
        dateAdded: 1715000000000,
        children: [
          {
            id: "10",
            title: "Design",
            parentId: "1",
            index: 0,
            dateAdded: 1715010000000,
            children: [
              { id: "100", title: "Figma design system", url: "https://www.figma.com/files/team/design-system", parentId: "10", index: 0, dateAdded: 1715011000000 },
              { id: "101", title: "MDN Web Docs", url: "https://developer.mozilla.org/en-US/docs", parentId: "10", index: 1, dateAdded: 1715012000000 },
              { id: "14", title: "Research references", parentId: "10", index: 2, dateAdded: 1715013000000, children: [
                { id: "140", title: "Accessibility checklist", url: "https://www.w3.org/WAI/test-evaluate", parentId: "14", index: 0, dateAdded: 1715013100000 },
                { id: "141", title: "Typography inspiration", url: "https://practicaltypography.com/", parentId: "14", index: 1, dateAdded: 1715013200000 }
              ] },
              { id: "102", title: "Chrome Extension Docs", url: "https://developer.chrome.com/docs/extensions", parentId: "10", index: 3, dateAdded: 1715014000000 },
              { id: "103", title: "Skrabek portfolio notes", url: "https://skrabek.com/projects/bookmarks", parentId: "10", index: 4, dateAdded: 1715015000000 },
              { id: "15", title: "Client portals", parentId: "10", index: 5, dateAdded: 1715016000000, children: [
                { id: "150", title: "Project dashboard", url: "https://example.com/dashboard", parentId: "15", index: 0, dateAdded: 1715016100000 }
              ] },
              { id: "104", title: "Maps - Brandon, MB", url: "https://www.google.com/maps/place/Brandon", parentId: "10", index: 6, dateAdded: 1715017000000 }
            ]
          },
          { id: "11", title: "Development", parentId: "1", index: 1, dateAdded: 1715020000000, children: [
            { id: "110", title: "GitHub Docs", url: "https://docs.github.com/", parentId: "11", index: 0, dateAdded: 1715021000000 },
            { id: "111", title: "Can I Use", url: "https://caniuse.com/", parentId: "11", index: 1, dateAdded: 1715022000000 }
          ] },
          { id: "12", title: "Personal", parentId: "1", index: 2, dateAdded: 1715030000000, children: [
            { id: "120", title: "Recipe ideas", url: "https://example.com/recipes", parentId: "12", index: 0, dateAdded: 1715031000000 }
          ] },
          { id: "13", title: "Archive", parentId: "1", index: 3, dateAdded: 1715040000000, children: [] }
        ]
      },
      { id: "2", title: "Other bookmarks", parentId: "0", index: 1, dateAdded: 1715050000000, children: [] },
      { id: "3", title: "Mobile bookmarks", parentId: "0", index: 2, dateAdded: 1715060000000, children: [] }
    ]
  }];

  function walk(nodes, cb) {
    for (const node of nodes) {
      cb(node);
      if (node.children) walk(node.children, cb);
    }
  }
  function findNode(id) {
    let found = null;
    walk(tree, node => { if (node.id === String(id)) found = node; });
    return found;
  }
  function childrenOf(parentId) {
    const parent = findNode(parentId);
    if (!parent.children) parent.children = [];
    return parent.children;
  }
  function reindex(parent) {
    (parent.children || []).forEach((child, index) => {
      child.index = index;
      child.parentId = parent.id;
    });
  }
  function removeNode(id) {
    let removed = null;
    walk(tree, parent => {
      if (!parent.children || removed) return;
      const index = parent.children.findIndex(child => child.id === String(id));
      if (index !== -1) {
        removed = parent.children.splice(index, 1)[0];
        reindex(parent);
      }
    });
    return removed;
  }
  function emit() {
    for (const listener of listeners) listener();
  }
  const eventApi = {
    addListener(fn) { listeners.add(fn); },
    removeListener(fn) { listeners.delete(fn); }
  };

  window.chrome = {
    runtime: {
      getURL(path) {
        if (path.startsWith("/_favicon/")) {
          return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16'%3E%3Crect width='16' height='16' rx='4' fill='%232c6ee8'/%3E%3C/svg%3E";
        }
        return path;
      }
    },
    storage: {
      local: {
        async get(keys) {
          if (Array.isArray(keys)) {
            return Object.fromEntries(keys.map(key => [key, storage[key]]));
          }
          if (typeof keys === "string") return { [keys]: storage[keys] };
          return { ...storage };
        },
        async set(values) {
          Object.assign(storage, values);
        }
      }
    },
    bookmarks: {
      onCreated: eventApi,
      onRemoved: eventApi,
      onChanged: eventApi,
      onMoved: eventApi,
      onChildrenReordered: eventApi,
      async getTree() { return clone(tree); },
      async get(id) {
        const node = findNode(id);
        return node ? [clone(node)] : [];
      },
      async create(data) {
        const parentId = data.parentId || "1";
        const parent = findNode(parentId);
        const node = {
          id: String(nextId++),
          title: data.title || "New folder",
          parentId,
          index: Number.isInteger(data.index) ? data.index : parent.children.length,
          dateAdded: Date.now()
        };
        if (data.url) node.url = data.url;
        else node.children = [];
        parent.children.splice(node.index, 0, node);
        reindex(parent);
        emit();
        return clone(node);
      },
      async update(id, changes) {
        const node = findNode(id);
        if (!node) throw new Error("Bookmark not found");
        if ("title" in changes) node.title = changes.title;
        if ("url" in changes) node.url = changes.url;
        emit();
        return clone(node);
      },
      async move(id, data) {
        const node = removeNode(id);
        if (!node) throw new Error("Bookmark not found");
        const parentId = data.parentId || node.parentId;
        const parent = findNode(parentId);
        node.parentId = parentId;
        const index = Number.isInteger(data.index) ? data.index : parent.children.length;
        parent.children.splice(index, 0, node);
        reindex(parent);
        emit();
        return clone(node);
      },
      async remove(id) {
        removeNode(id);
        emit();
      },
      async removeTree(id) {
        removeNode(id);
        emit();
      }
    },
    tabs: {
      async create(data) { console.log("[demo] tabs.create", data); },
      async query() { return [{ id: 1 }]; },
      async update(id, data) { console.log("[demo] tabs.update", id, data); }
    },
    windows: {
      async create(data) { console.log("[demo] windows.create", data); }
    }
  };

  Object.defineProperty(navigator, "platform", {
    value: sceneId === "mac-shortcuts" ? "MacIntel" : "Win32",
    configurable: true
  });
})();
`;
}

function sceneScript() {
  return String.raw`
(() => {
  const sceneId = location.hash.replace("#", "") || "main-explorer-view";
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const qs = selector => document.querySelector(selector);
  const qsa = selector => [...document.querySelectorAll(selector)];
  function fireMouse(el, type, options = {}) {
    if (!el) return;
    el.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window, clientX: options.x || 520, clientY: options.y || 260, button: options.button || 0, detail: options.detail || 1, shiftKey: !!options.shiftKey, ctrlKey: !!options.ctrlKey, metaKey: !!options.metaKey }));
  }
  function click(el, options) { fireMouse(el, "mousedown", options); fireMouse(el, "mouseup", options); fireMouse(el, "click", options); }
  function dblclick(el, options) { fireMouse(el, "mousedown", { ...options, detail: 2 }); fireMouse(el, "mouseup", { ...options, detail: 2 }); fireMouse(el, "dblclick", { ...options, detail: 2 }); }
  function pointInElement(el, xRatio = 0.34, yRatio = 0.5) {
    const rect = el.getBoundingClientRect();
    return {
      x: Math.round(rect.left + rect.width * xRatio),
      y: Math.round(rect.top + rect.height * yRatio)
    };
  }
  function context(el, point = null) {
    if (!el) return;
    const p = point || pointInElement(el);
    fireMouse(el, "contextmenu", { x: p.x, y: p.y, button: 2 });
  }
  function selectRow(id, multi = false) { click(qs('.content-row[data-id="' + id + '"]'), { ctrlKey: multi, metaKey: multi }); }
  function selectFolderRow(id) { click(qs('.folder-row[data-id="' + id + '"]')); }
  function demoBadge(text) {
    const badge = document.createElement("div");
    badge.className = "store-demo-badge";
    badge.textContent = text;
    document.body.append(badge);
  }
  function addDemoStyles() {
    const style = document.createElement("style");
    style.textContent = '.store-demo-badge{position:fixed;right:18px;bottom:42px;z-index:9999;background:#172033;color:white;border-radius:999px;padding:9px 13px;font:600 12px system-ui;box-shadow:0 8px 28px rgba(0,0,0,.24)}.store-demo-drag{position:fixed;z-index:9998;left:550px;top:318px;transform:rotate(-2deg);box-shadow:0 16px 36px rgba(0,0,0,.25);pointer-events:none}.store-demo-selectbox{position:fixed;left:342px;top:170px;width:480px;height:175px;z-index:9997;border:2px solid #2c6ee8;background:rgba(44,110,232,.12);border-radius:4px;pointer-events:none}.store-demo-drop{outline:2px solid #2c6ee8!important;background:#e8f0ff!important}.store-demo-order{box-shadow:inset 0 2px 0 #2c6ee8}.store-demo-menu-note{position:fixed;z-index:9999;background:#fff;border:1px solid #d0d7e2;border-radius:8px;box-shadow:0 14px 34px rgba(20,34,56,.18);padding:10px 12px;font:600 12px system-ui;color:#263245}';
    document.head.append(style);
  }
  async function openAi(preview = false, checks = false) {
    click(qs("#aiOrganizeButton"));
    await sleep(120);
    qs("#aiImportField").value = JSON.stringify({
      version: 1,
      summary: "Group design and development links into clearer folders.",
      foldersToCreate: [
        { tempId: "folder-design-systems", title: "Design Systems", parentId: "10", index: 0 },
        { tempId: "folder-dev-docs", title: "Development Docs", parentId: "10", index: 1 }
      ],
      moves: [
        { id: "100", targetParentId: "folder-design-systems", index: 0 },
        { id: "101", targetParentId: "folder-dev-docs", index: 0 },
        { id: "102", targetParentId: "folder-dev-docs", index: 1 }
      ],
      unchanged: ["103", "104", "14", "15"]
    }, null, 2);
    qs("#aiImportField").dispatchEvent(new Event("input", { bubbles: true }));
    if (preview) {
      click(qs("#aiPreviewButton"));
      await sleep(200);
      if (checks) {
        const checkbox = qsa(".ai-preview-checkbox").find(input => !input.disabled && input.checked);
        if (checkbox) click(checkbox);
      }
    } else {
      click(qs("#aiValidateButton"));
      await sleep(120);
    }
  }
  async function runScene() {
    addDemoStyles();
    await sleep(900);
    if (sceneId === "folder-tree-navigation") { selectFolderRow("14"); return; }
    if (sceneId === "inline-bookmark-title-edit") { selectRow("100"); await sleep(80); dblclick(qs('.content-row[data-id="100"] .bookmark-title')); return; }
    if (sceneId === "inline-bookmark-url-edit") { selectRow("101"); await sleep(80); dblclick(qs('.content-row[data-id="101"] .bookmark-url')); return; }
    if (sceneId === "bookmark-context-menu") { selectRow("100"); selectRow("101", true); await sleep(120); const row = qs('.content-row[data-id="100"]'); context(row, pointInElement(row, 0.32, 0.55)); return; }
    if (sceneId === "folder-context-menu") { const row = qs('.content-row[data-id="14"]'); context(row, pointInElement(row, 0.28, 0.55)); return; }
    if (sceneId === "blank-space-context-menu") { const list = qs("#contentList"); const rect = list.getBoundingClientRect(); context(list, { x: Math.round(rect.left + rect.width * 0.72), y: Math.round(rect.top + rect.height * 0.62) }); return; }
    if (sceneId === "drag-bookmark-into-folder") { const row = qs('.content-row[data-id="101"]'); row.classList.add("store-demo-drag"); qs('.folder-row[data-id="14"]')?.classList.add("store-demo-drop"); demoBadge("Dragging bookmark into Research references"); return; }
    if (sceneId === "reorder-bookmarks") { qs('.content-row[data-id="102"]')?.classList.add("store-demo-order"); const box = document.createElement("div"); box.className = "store-demo-selectbox"; document.body.append(box); demoBadge("Selection rectangle and reorder target"); return; }
    if (sceneId === "sort-menu") { click(qs("#sortButton")); return; }
    if (sceneId === "preview-blocked-fallback") { selectRow("100"); await sleep(250); demoBadge("Fallback shown when iframe preview is blocked"); return; }
    if (sceneId === "preview-live-page") { selectRow("103"); await sleep(250); qs("#previewStatus").textContent = "Embedded preview loaded."; qs("#previewViewport").hidden = false; qs("#previewFallback").hidden = true; return; }
    if (sceneId === "copy-paste-folder") { selectRow("14"); demoBadge("Copied folder can be pasted with nested contents"); return; }
    if (sceneId === "create-folder-with-selection") { selectRow("100"); selectRow("101", true); selectRow("102", true); demoBadge("Create folder with selected bookmarks"); return; }
    if (sceneId === "delete-folder-confirmation") { selectRow("14"); await sleep(80); document.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true })); return; }
    if (sceneId === "undo-after-action") { demoBadge("Undo is available after move, delete, paste, sort, and AI organize"); qs("#toast").hidden = false; qs("#toastMessage").textContent = "Sorted current folder."; return; }
    if (sceneId === "ai-organize-copy-steps") { await openAi(false); return; }
    if (sceneId === "ai-organize-paste-validate") { await openAi(false); return; }
    if (sceneId === "ai-organize-preview-tree") { await openAi(true); return; }
    if (sceneId === "ai-organize-checkbox-approval") { await openAi(true, true); return; }
    if (sceneId === "help-screen" || sceneId === "mac-shortcuts" || sceneId === "windows-shortcuts") { click(qs("#helpButton")); return; }
    if (sceneId === "search-results") { qs("#searchInput").value = "docs"; qs("#searchInput").dispatchEvent(new Event("input", { bubbles: true })); return; }
    if (sceneId === "final-overview") { selectRow("100"); selectRow("14", true); demoBadge("Bookmarks Explorer: file-manager style bookmarks"); return; }
    selectRow("100");
  }
  window.addEventListener("load", () => runScene());
})();
`;
}

fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(demoHtmlPath, buildDemoHtml(), "utf8");

const chrome = findChrome();
const demoUrl = pathToFileURL(demoHtmlPath).href;
const manifest = [];

for (const [id, title] of scenes) {
  const index = String(manifest.length + 1).padStart(2, "0");
  const filename = `${index}-${id}.png`;
  const outPath = path.join(outputDir, filename);
  execFileSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--window-size=1280,800",
    "--virtual-time-budget=3500",
    `--screenshot=${outPath}`,
    `${demoUrl}#${id}`,
  ], { stdio: "pipe", cwd: root });
  manifest.push({ index: manifest.length + 1, id, title, file: outPath, size: "1280x800" });
}

fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2), "utf8");
console.log(`Generated ${manifest.length} real UI screenshots`);
console.log(outputDir);
