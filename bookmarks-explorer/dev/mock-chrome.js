(() => {
  let nextId = 100;
  const listeners = {};
  const ev = name => (listeners[name] = [], { addListener: fn => listeners[name].push(fn) });
  const fire = (name, ...args) => setTimeout(() => (listeners[name] || []).forEach(fn => fn(...args)), 0);
  const bm = (id, title, url, dateAdded) => ({ id, title, url, dateAdded: dateAdded || Date.now() - Number(id) * 86400000 });
  const f = (id, title, children, extra = {}) => ({ id, title, children, dateAdded: Date.now() - Number(id) * 1e7, ...extra });
  const root = f("0", "", [
    f("1", "Bookmarks bar", [
      f("10", "Design", [
        bm("20", "Figma design system", "https://www.figma.com/files/team/design-system"),
        bm("21", "MDN Web Docs", "https://developer.mozilla.org/en-US/docs"),
        f("11", "Research references", [bm("30", "Nielsen Norman Group", "https://www.nngroup.com/"), bm("31", "Laws of UX", "https://lawsofux.com/")]),
        bm("22", "Chrome Extension Docs", "https://developer.chrome.com/docs/extensions"),
        bm("23", "Skrabek portfolio notes", "https://skrabek.com/projects/bookmarks"),
        f("12", "Client portals", []),
        bm("24", "Maps - Brandon, MB", "https://www.google.com/maps/place/Brandon")
      ]),
      f("13", "Development", [bm("40", "GitHub", "https://github.com/"), bm("41", "Stack Overflow", "https://stackoverflow.com/"), bm("42", "esbuild", "https://esbuild.github.io/")]),
      f("14", "Personal", [f("15", "Recipes", [bm("50", "Serious Eats", "https://www.seriouseats.com/")])]),
      bm("25", "Example", "https://example.com/")
    ], { folderType: "bookmarks-bar" }),
    f("2", "Other bookmarks", [bm("60", "Wikipedia", "https://en.wikipedia.org/")], { folderType: "other" }),
    f("3", "Mobile bookmarks", [], { folderType: "mobile" })
  ]);
  const index = new Map();
  const reindex = (node, parentId) => { index.set(node.id, node); if (parentId) node.parentId = parentId; (node.children || []).forEach((c, i) => { c.index = i; reindex(c, node.id); }); };
  reindex(root);
  const clone = v => JSON.parse(JSON.stringify(v));
  const strip = n => { const c = { ...n }; delete c.children; if (!n.url) c.children = undefined; return clone(c); };
  const need = id => { const n = index.get(id); if (!n) throw new Error("Can't find bookmark for id."); return n; };
  window.chrome = {
    runtime: { getURL: p => "https://icons.duckduckgo.com/ip3/x.ico#", id: "mock" },
    bookmarks: {
      onCreated: ev("onCreated"), onRemoved: ev("onRemoved"), onChanged: ev("onChanged"), onMoved: ev("onMoved"), onChildrenReordered: ev("onChildrenReordered"), onImportEnded: ev("onImportEnded"),
      async getTree() { return [clone(root)]; },
      async get(id) { return [strip(need(id))]; },
      async getChildren(id) { return (need(id).children || []).map(strip); },
      async create({ parentId, title = "", url, index: i }) {
        const p = need(parentId); const n = { id: String(nextId++), title, dateAdded: Date.now() }; if (url) n.url = url; else n.children = [];
        if (i == null) i = p.children.length; if (i > p.children.length) throw new Error("Index out of bounds."); p.children.splice(i, 0, n); reindex(p); fire("onCreated", n.id, strip(n)); return strip(n);
      },
      async update(id, ch) { const n = need(id); if (n.parentId === "0") throw new Error("Can't modify the root bookmark folders."); Object.assign(n, ch); fire("onChanged", id, ch); return strip(n); },
      async move(id, { parentId, index: i }) {
        const n = need(id); const old = need(n.parentId); const np = need(parentId ?? n.parentId); const oldIndex = old.children.indexOf(n);
        if (i == null) i = np.children.length; if (old === np && i > oldIndex) i--; old.children.splice(oldIndex, 1); np.children.splice(Math.min(i, np.children.length), 0, n); reindex(old); reindex(np); fire("onMoved", id, {}); return strip(n);
      },
      async remove(id) { const n = need(id); if (n.children?.length) throw new Error("Can't remove non-empty folder."); const p = need(n.parentId); p.children.splice(p.children.indexOf(n), 1); index.delete(id); reindex(p); fire("onRemoved", id, {}); },
      async removeTree(id) { const n = need(id); const p = need(n.parentId); p.children.splice(p.children.indexOf(n), 1); reindex(p); fire("onRemoved", id, {}); }
    },
    storage: { local: { _d: JSON.parse(localStorage.getItem("mockStore") || "{}"), async get(keys) { const o = {}; for (const k of keys) if (k in this._d) o[k] = this._d[k]; return o; }, async set(v) { Object.assign(this._d, v); localStorage.setItem("mockStore", JSON.stringify(this._d)); } } },
    tabs: { async create(o) { console.log("TAB", JSON.stringify(o)); window.__tabs = (window.__tabs || []).concat(o); return { id: 1 }; } },
    windows: { async create(o) { console.log("WINDOW", JSON.stringify(o)); return {}; } }
  };
  window.__mockTree = root;
})();
