(() => {
  // src/dom.js
  var $ = (selector, root = document) => root.querySelector(selector);
  function h(tag, props = {}, ...children) {
    const [name, ...classes] = tag.split(".");
    const el2 = document.createElement(name || "div");
    if (classes.length) el2.className = classes.join(" ");
    for (const [key2, value] of Object.entries(props || {})) {
      if (value == null || value === false) continue;
      if (key2.startsWith("on") && typeof value === "function") {
        el2.addEventListener(key2.slice(2), value);
      } else if (key2 === "className") {
        el2.className = [el2.className, value].filter(Boolean).join(" ");
      } else if (key2 === "dataset") {
        Object.assign(el2.dataset, value);
      } else if (key2 === "style" && typeof value === "object") {
        for (const [prop, styleValue] of Object.entries(value)) el2.style.setProperty(prop, styleValue);
      } else if (key2 in el2 && typeof value !== "string") {
        el2[key2] = value;
      } else if (value === true) {
        el2.setAttribute(key2, "");
      } else {
        el2.setAttribute(key2, value);
      }
    }
    for (const child of children.flat()) {
      if (child == null || child === false) continue;
      el2.append(child instanceof Node ? child : document.createTextNode(String(child)));
    }
    return el2;
  }
  function isTextField(target) {
    if (!(target instanceof HTMLElement)) return false;
    const tag = target.tagName;
    if (tag === "TEXTAREA" || target.isContentEditable) return true;
    if (tag !== "INPUT") return false;
    return !["checkbox", "radio", "button", "submit", "range"].includes(target.type);
  }
  function isMac() {
    return /Mac|iPhone|iPad|iPod/.test(navigator.userAgentData?.platform || navigator.platform || "");
  }
  function isPrimaryModifier(event) {
    return isMac() ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
  }

  // node_modules/lucide/dist/esm/icons/app-window.mjs
  var AppWindow = [
    ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2" }],
    ["path", { d: "M10 4v4" }],
    ["path", { d: "M2 8h20" }],
    ["path", { d: "M6 4v4" }]
  ];

  // node_modules/lucide/dist/esm/icons/arrow-left.mjs
  var ArrowLeft = [
    ["path", { d: "m12 19-7-7 7-7" }],
    ["path", { d: "M19 12H5" }]
  ];

  // node_modules/lucide/dist/esm/icons/arrow-right.mjs
  var ArrowRight = [
    ["path", { d: "M5 12h14" }],
    ["path", { d: "m12 5 7 7-7 7" }]
  ];

  // node_modules/lucide/dist/esm/icons/arrow-up-down.mjs
  var ArrowUpDown = [
    ["path", { d: "m21 16-4 4-4-4" }],
    ["path", { d: "M17 20V4" }],
    ["path", { d: "m3 8 4-4 4 4" }],
    ["path", { d: "M7 4v16" }]
  ];

  // node_modules/lucide/dist/esm/icons/arrow-up.mjs
  var ArrowUp = [
    ["path", { d: "m5 12 7-7 7 7" }],
    ["path", { d: "M12 19V5" }]
  ];

  // node_modules/lucide/dist/esm/icons/bookmark-plus.mjs
  var BookmarkPlus = [
    ["path", { d: "M12 7v6" }],
    ["path", { d: "M15 10H9" }],
    [
      "path",
      {
        d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/bookmark.mjs
  var Bookmark = [
    [
      "path",
      {
        d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/check.mjs
  var Check = [["path", { d: "M20 6 9 17l-5-5" }]];

  // node_modules/lucide/dist/esm/icons/chevron-down.mjs
  var ChevronDown = [["path", { d: "m6 9 6 6 6-6" }]];

  // node_modules/lucide/dist/esm/icons/chevron-right.mjs
  var ChevronRight = [["path", { d: "m9 18 6-6-6-6" }]];

  // node_modules/lucide/dist/esm/icons/circle-question-mark.mjs
  var CircleQuestionMark = [
    ["circle", { cx: "12", cy: "12", r: "10" }],
    ["path", { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" }],
    ["path", { d: "M12 17h.01" }]
  ];

  // node_modules/lucide/dist/esm/icons/clipboard-paste.mjs
  var ClipboardPaste = [
    ["path", { d: "M11 14h10" }],
    ["path", { d: "M16 4h2a2 2 0 0 1 2 2v1.344" }],
    ["path", { d: "m17 18 4-4-4-4" }],
    ["path", { d: "M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 1.793-1.113" }],
    ["rect", { x: "8", y: "2", width: "8", height: "4", rx: "1" }]
  ];

  // node_modules/lucide/dist/esm/icons/copy-plus.mjs
  var CopyPlus = [
    ["line", { x1: "15", x2: "15", y1: "12", y2: "18" }],
    ["line", { x1: "12", x2: "18", y1: "15", y2: "15" }],
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
  ];

  // node_modules/lucide/dist/esm/icons/copy.mjs
  var Copy = [
    ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2" }],
    ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" }]
  ];

  // node_modules/lucide/dist/esm/icons/external-link.mjs
  var ExternalLink = [
    ["path", { d: "M15 3h6v6" }],
    ["path", { d: "M10 14 21 3" }],
    ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }]
  ];

  // node_modules/lucide/dist/esm/icons/eye.mjs
  var Eye = [
    [
      "path",
      {
        d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
      }
    ],
    ["circle", { cx: "12", cy: "12", r: "3" }]
  ];

  // node_modules/lucide/dist/esm/icons/folder-input.mjs
  var FolderInput = [
    [
      "path",
      {
        d: "M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1"
      }
    ],
    ["path", { d: "M2 13h10" }],
    ["path", { d: "m9 16 3-3-3-3" }]
  ];

  // node_modules/lucide/dist/esm/icons/folder-open.mjs
  var FolderOpen = [
    [
      "path",
      {
        d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/folder-plus.mjs
  var FolderPlus = [
    ["path", { d: "M12 10v6" }],
    ["path", { d: "M9 13h6" }],
    [
      "path",
      {
        d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/folder.mjs
  var Folder = [
    [
      "path",
      {
        d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/globe.mjs
  var Globe = [
    ["circle", { cx: "12", cy: "12", r: "10" }],
    ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" }],
    ["path", { d: "M2 12h20" }]
  ];

  // node_modules/lucide/dist/esm/icons/heart.mjs
  var Heart = [
    [
      "path",
      {
        d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/info.mjs
  var Info = [
    ["circle", { cx: "12", cy: "12", r: "10" }],
    ["path", { d: "M12 16v-4" }],
    ["path", { d: "M12 8h.01" }]
  ];

  // node_modules/lucide/dist/esm/icons/keyboard.mjs
  var Keyboard = [
    ["path", { d: "M10 8h.01" }],
    ["path", { d: "M12 12h.01" }],
    ["path", { d: "M14 8h.01" }],
    ["path", { d: "M16 12h.01" }],
    ["path", { d: "M18 8h.01" }],
    ["path", { d: "M6 8h.01" }],
    ["path", { d: "M7 16h10" }],
    ["path", { d: "M8 12h.01" }],
    ["rect", { width: "20", height: "16", x: "2", y: "4", rx: "2" }]
  ];

  // node_modules/lucide/dist/esm/icons/link.mjs
  var Link = [
    ["path", { d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" }],
    ["path", { d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" }]
  ];

  // node_modules/lucide/dist/esm/icons/list-tree.mjs
  var ListTree = [
    ["path", { d: "M8 5h13" }],
    ["path", { d: "M13 12h8" }],
    ["path", { d: "M13 19h8" }],
    ["path", { d: "M3 10a2 2 0 0 0 2 2h3" }],
    ["path", { d: "M3 5v12a2 2 0 0 0 2 2h3" }]
  ];

  // node_modules/lucide/dist/esm/icons/maximize-2.mjs
  var Maximize2 = [
    ["path", { d: "M15 3h6v6" }],
    ["path", { d: "m21 3-7 7" }],
    ["path", { d: "m3 21 7-7" }],
    ["path", { d: "M9 21H3v-6" }]
  ];

  // node_modules/lucide/dist/esm/icons/mouse-pointer-click.mjs
  var MousePointerClick = [
    ["path", { d: "M14 4.1 12 6" }],
    ["path", { d: "m5.1 8-2.9-.8" }],
    ["path", { d: "m6 12-1.9 2" }],
    ["path", { d: "M7.2 2.2 8 5.1" }],
    [
      "path",
      {
        d: "M9.037 9.69a.498.498 0 0 1 .653-.653l11 4.5a.5.5 0 0 1-.074.949l-4.349 1.041a1 1 0 0 0-.74.739l-1.04 4.35a.5.5 0 0 1-.95.074z"
      }
    ]
  ];

  // node_modules/lucide/dist/esm/icons/move.mjs
  var Move = [
    ["path", { d: "M12 2v20" }],
    ["path", { d: "m15 19-3 3-3-3" }],
    ["path", { d: "m19 9 3 3-3 3" }],
    ["path", { d: "M2 12h20" }],
    ["path", { d: "m5 9-3 3 3 3" }],
    ["path", { d: "m9 5 3-3 3 3" }]
  ];

  // node_modules/lucide/dist/esm/icons/panel-right-close.mjs
  var PanelRightClose = [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
    ["path", { d: "M15 3v18" }],
    ["path", { d: "m8 9 3 3-3 3" }]
  ];

  // node_modules/lucide/dist/esm/icons/panel-right.mjs
  var PanelRight = [
    ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2" }],
    ["path", { d: "M15 3v18" }]
  ];

  // node_modules/lucide/dist/esm/icons/pencil.mjs
  var Pencil = [
    [
      "path",
      {
        d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"
      }
    ],
    ["path", { d: "m15 5 4 4" }]
  ];

  // node_modules/lucide/dist/esm/icons/rotate-cw.mjs
  var RotateCw = [
    ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }],
    ["path", { d: "M21 3v5h-5" }]
  ];

  // node_modules/lucide/dist/esm/icons/scissors.mjs
  var Scissors = [
    ["circle", { cx: "6", cy: "6", r: "3" }],
    ["path", { d: "M8.12 8.12 12 12" }],
    ["path", { d: "M20 4 8.12 15.88" }],
    ["circle", { cx: "6", cy: "18", r: "3" }],
    ["path", { d: "M14.8 14.8 20 20" }]
  ];

  // node_modules/lucide/dist/esm/icons/search.mjs
  var Search = [
    ["path", { d: "m21 21-4.34-4.34" }],
    ["circle", { cx: "11", cy: "11", r: "8" }]
  ];

  // node_modules/lucide/dist/esm/icons/sparkles.mjs
  var Sparkles = [
    [
      "path",
      {
        d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"
      }
    ],
    ["path", { d: "M20 2v4" }],
    ["path", { d: "M22 4h-4" }],
    ["circle", { cx: "4", cy: "20", r: "2" }]
  ];

  // node_modules/lucide/dist/esm/icons/square-mouse-pointer.mjs
  var SquareMousePointer = [
    [
      "path",
      {
        d: "M12.034 12.681a.498.498 0 0 1 .647-.647l9 3.5a.5.5 0 0 1-.033.943l-3.444 1.068a1 1 0 0 0-.66.66l-1.067 3.443a.5.5 0 0 1-.943.033z"
      }
    ],
    ["path", { d: "M21 11V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" }]
  ];

  // node_modules/lucide/dist/esm/icons/trash.mjs
  var Trash = [
    ["path", { d: "M10 11v6" }],
    ["path", { d: "M14 11v6" }],
    ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }],
    ["path", { d: "M3 6h18" }],
    ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]
  ];

  // node_modules/lucide/dist/esm/icons/triangle-alert.mjs
  var TriangleAlert = [
    ["path", { d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }],
    ["path", { d: "M12 9v4" }],
    ["path", { d: "M12 17h.01" }]
  ];

  // node_modules/lucide/dist/esm/icons/undo-2.mjs
  var Undo2 = [
    ["path", { d: "M9 14 4 9l5-5" }],
    ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" }]
  ];

  // node_modules/lucide/dist/esm/icons/x.mjs
  var X = [
    ["path", { d: "M18 6 6 18" }],
    ["path", { d: "m6 6 12 12" }]
  ];

  // node_modules/lucide/dist/esm/icons/zoom-in.mjs
  var ZoomIn = [
    ["circle", { cx: "11", cy: "11", r: "8" }],
    ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65" }],
    ["line", { x1: "11", x2: "11", y1: "8", y2: "14" }],
    ["line", { x1: "8", x2: "14", y1: "11", y2: "11" }]
  ];

  // node_modules/lucide/dist/esm/icons/zoom-out.mjs
  var ZoomOut = [
    ["circle", { cx: "11", cy: "11", r: "8" }],
    ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65" }],
    ["line", { x1: "8", x2: "14", y1: "11", y2: "11" }]
  ];

  // src/icons.js
  var ICONS = {
    "app-window": AppWindow,
    "arrow-left": ArrowLeft,
    "arrow-right": ArrowRight,
    "arrow-up": ArrowUp,
    "arrow-up-down": ArrowUpDown,
    bookmark: Bookmark,
    "bookmark-plus": BookmarkPlus,
    check: Check,
    "chevron-down": ChevronDown,
    "chevron-right": ChevronRight,
    "circle-help": CircleQuestionMark,
    "clipboard-paste": ClipboardPaste,
    copy: Copy,
    "copy-plus": CopyPlus,
    "external-link": ExternalLink,
    eye: Eye,
    folder: Folder,
    "folder-input": FolderInput,
    "folder-open": FolderOpen,
    "folder-plus": FolderPlus,
    globe: Globe,
    heart: Heart,
    info: Info,
    keyboard: Keyboard,
    link: Link,
    "list-tree": ListTree,
    "maximize-2": Maximize2,
    "mouse-pointer-click": MousePointerClick,
    move: Move,
    "panel-right": PanelRight,
    "panel-right-close": PanelRightClose,
    pencil: Pencil,
    "rotate-cw": RotateCw,
    scissors: Scissors,
    search: Search,
    sparkles: Sparkles,
    "square-mouse-pointer": SquareMousePointer,
    "trash-2": Trash,
    "triangle-alert": TriangleAlert,
    "undo-2": Undo2,
    x: X,
    "zoom-in": ZoomIn,
    "zoom-out": ZoomOut
  };
  var SVG_NS = "http://www.w3.org/2000/svg";
  function icon(name, className = "") {
    const node = ICONS[name];
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("xmlns", SVG_NS);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("class", `lucide lucide-${name}${className ? ` ${className}` : ""}`);
    for (const [tag, attrs] of node || []) {
      const child = document.createElementNS(SVG_NS, tag);
      for (const [key2, value] of Object.entries(attrs)) child.setAttribute(key2, value);
      svg.append(child);
    }
    return svg;
  }
  function hydrateIcons(root = document) {
    for (const placeholder of root.querySelectorAll("i[data-icon]")) {
      placeholder.replaceWith(icon(placeholder.dataset.icon, placeholder.className));
    }
  }

  // src/state.js
  var APP_NAME = "Bookmarks Explorer";
  var CREATOR_URL = "https://Skrabek.com";
  var DONATE_URL = "https://buy.stripe.com/8x24gB1M92LG2hneyU8Zq00";
  var ROOT_ID = "0";
  var state = {
    tree: null,
    nodesById: /* @__PURE__ */ new Map(),
    folders: [],
    currentFolderId: null,
    searchText: "",
    treeFocusId: null,
    visibleItems: [],
    // Selection lives in exactly one pane at a time: "content" or "folders".
    selection: /* @__PURE__ */ new Set(),
    anchorId: null,
    focusId: null,
    selectionScope: "content",
    collapsed: /* @__PURE__ */ new Set(),
    clipboard: null,
    inlineEdit: null,
    drag: null,
    marquee: null,
    failedFavicons: /* @__PURE__ */ new Set(),
    layout: {
      folderPaneWidth: 255
    },
    preview: {
      open: false,
      width: 380,
      zoom: 0.75,
      nodeId: null,
      url: "",
      loadToken: 0,
      debounceTimer: null,
      iframeTimer: null
    },
    ai: null
  };
  function indexTree(tree) {
    state.tree = tree;
    state.nodesById = /* @__PURE__ */ new Map();
    state.folders = [];
    const walk = (nodes, parentId, depth) => {
      for (const node of nodes) {
        if (!node.parentId && parentId) node.parentId = parentId;
        node.depth = depth;
        state.nodesById.set(node.id, node);
        if (isFolder(node)) {
          state.folders.push(node);
          walk(node.children || [], node.id, depth + 1);
        }
      }
    };
    walk(tree, null, 0);
  }
  function getNode(id) {
    return id == null ? void 0 : state.nodesById.get(id);
  }
  function isFolder(node) {
    return !!node && !node.url;
  }
  function canModifyNode(node) {
    return !!node && node.id !== ROOT_ID && !node.unmodifiable && node.parentId !== ROOT_ID;
  }
  function canAddInto(folder) {
    return isFolder(folder) && folder.id !== ROOT_ID && !folder.unmodifiable;
  }
  function getDefaultFolderName(node) {
    if (node.id === ROOT_ID) return "Bookmarks";
    if (node.folderType === "bookmarks-bar" || node.id === "1") return "Bookmarks bar";
    if (node.folderType === "other" || node.id === "2") return "Other bookmarks";
    if (node.folderType === "mobile" || node.id === "3") return "Mobile bookmarks";
    return isFolder(node) ? "Untitled folder" : "";
  }
  function getDisplayTitle(node) {
    if (!node) return "";
    return node.title || getDefaultFolderName(node) || node.url || "Untitled";
  }
  function isDescendant(possibleChildId, ancestorId) {
    let node = getNode(possibleChildId);
    while (node?.parentId) {
      if (node.parentId === ancestorId) return true;
      node = getNode(node.parentId);
    }
    return false;
  }
  function getAncestors(node) {
    const chain = [];
    let current2 = node;
    while (current2) {
      chain.unshift(current2);
      current2 = current2.parentId ? getNode(current2.parentId) : null;
    }
    return chain;
  }
  function getNodePath(node) {
    return getAncestors(node).filter((item) => item.id !== ROOT_ID).map(getDisplayTitle).join(" / ") || "Bookmarks";
  }
  function countDescendants(node) {
    let count = 0;
    for (const child of node?.children || []) {
      count += 1 + countDescendants(child);
    }
    return count;
  }
  function getTopLevelNodes(nodes) {
    const ids = new Set(nodes.map((node) => node.id));
    return nodes.filter((node) => {
      let parentId = node.parentId;
      while (parentId) {
        if (ids.has(parentId)) return false;
        parentId = getNode(parentId)?.parentId;
      }
      return true;
    });
  }
  function parseUrl(url) {
    try {
      return new URL(url);
    } catch {
      return null;
    }
  }
  function isWebUrl(url) {
    const parsed = parseUrl(url);
    return parsed?.protocol === "http:" || parsed?.protocol === "https:";
  }
  function isOpenableUrl(url) {
    const parsed = parseUrl(url);
    return !!parsed && !["javascript:", "data:"].includes(parsed.protocol);
  }
  function getDomain(url) {
    return parseUrl(url)?.hostname.replace(/^www\./i, "") || "";
  }
  function normalizeUrl(value) {
    const trimmed = String(value || "").trim();
    if (!trimmed) return "";
    if (/^[a-z][a-z\d+.-]*:/i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
  }
  function clamp(value, min, max, fallback = min) {
    const number = Number(value);
    if (!Number.isFinite(number)) return fallback;
    return Math.max(min, Math.min(max, number));
  }
  function persist(values) {
    chrome.storage.local.set(values).catch(() => {
    });
  }
  function plural(count, word, pluralWord = `${word}s`) {
    return `${count} ${count === 1 ? word : pluralWord}`;
  }

  // src/api.js
  var batchDepth = 0;
  var reloadTimer = null;
  var reloadPromise = null;
  var onReload = () => {
  };
  function setReloadHandler(handler) {
    onReload = handler;
  }
  async function loadTree() {
    const tree = await chrome.bookmarks.getTree();
    indexTree(tree);
    return tree;
  }
  async function reload() {
    if (reloadTimer) {
      clearTimeout(reloadTimer);
      reloadTimer = null;
    }
    if (!reloadPromise) {
      reloadPromise = (async () => {
        try {
          await loadTree();
          onReload();
        } finally {
          reloadPromise = null;
        }
      })();
    }
    return reloadPromise;
  }
  function scheduleReload() {
    if (batchDepth > 0) return;
    clearTimeout(reloadTimer);
    reloadTimer = setTimeout(() => {
      reloadTimer = null;
      reload().catch(() => {
      });
    }, 30);
  }
  async function batch(work) {
    batchDepth += 1;
    try {
      return await work();
    } finally {
      batchDepth -= 1;
      if (batchDepth === 0) await reload().catch(() => {
      });
    }
  }
  function listenForExternalChanges() {
    const events = ["onCreated", "onRemoved", "onChanged", "onMoved", "onChildrenReordered", "onImportEnded"];
    for (const name of events) chrome.bookmarks[name]?.addListener(scheduleReload);
  }
  var bookmarks = {
    create: (data) => chrome.bookmarks.create(data),
    update: (id, changes) => chrome.bookmarks.update(id, changes),
    move: (id, destination) => chrome.bookmarks.move(id, destination),
    remove: (id) => chrome.bookmarks.remove(id),
    removeTree: (id) => chrome.bookmarks.removeTree(id),
    async getChildren(id) {
      return chrome.bookmarks.getChildren(id);
    }
  };
  function snapshot(node) {
    return {
      id: node.id,
      parentId: node.parentId,
      index: node.index,
      title: node.title || "",
      url: node.url || null,
      children: (node.children || []).map(snapshot)
    };
  }

  // src/tree.js
  var rowCache = /* @__PURE__ */ new Map();
  var treeEl;
  function initTree() {
    treeEl = $("#folderTree");
  }
  function getTreeElement() {
    return treeEl;
  }
  function hasSubfolders(folder) {
    return (folder?.children || []).some(isFolder);
  }
  function getVisibleFolders() {
    const out = [];
    const walk = (folder, depth) => {
      out.push({ folder, depth });
      if (!state.collapsed.has(folder.id)) {
        for (const child of folder.children || []) {
          if (isFolder(child)) walk(child, depth + 1);
        }
      }
    };
    const root = getNode(ROOT_ID);
    for (const child of root?.children || []) {
      if (isFolder(child)) walk(child, 0);
    }
    return out;
  }
  function revealFolder(folderId) {
    let changed = false;
    let node = getNode(getNode(folderId)?.parentId);
    while (node && node.id !== ROOT_ID) {
      if (state.collapsed.delete(node.id)) changed = true;
      node = getNode(node.parentId);
    }
    if (changed) persistCollapsed();
    return changed;
  }
  function persistCollapsed() {
    persist({ collapsedFolderIds: [...state.collapsed] });
  }
  function setCollapsed(folderId, collapsed) {
    const was = state.collapsed.has(folderId);
    if (was === collapsed) return;
    if (collapsed) state.collapsed.add(folderId);
    else state.collapsed.delete(folderId);
    persistCollapsed();
    renderTree();
  }
  function renderTree() {
    const visible = getVisibleFolders();
    const liveIds = /* @__PURE__ */ new Set();
    const wanted = visible.map(({ folder, depth }) => {
      liveIds.add(folder.id);
      return getRow(folder, depth);
    });
    for (const id of rowCache.keys()) {
      if (!liveIds.has(id)) rowCache.delete(id);
    }
    let cursor = treeEl.firstElementChild;
    for (const row of wanted) {
      if (cursor === row) cursor = cursor.nextElementSibling;
      else treeEl.insertBefore(row, cursor);
    }
    while (cursor) {
      const next = cursor.nextElementSibling;
      cursor.remove();
      cursor = next;
    }
    updateTreeClasses();
  }
  function getRow(folder, depth) {
    const expandable = hasSubfolders(folder);
    const open = expandable && !state.collapsed.has(folder.id);
    const editing = state.inlineEdit?.pane === "folders" && state.inlineEdit.id === folder.id;
    const signature = [folder.title, depth, expandable, open, editing].join("");
    const cached = rowCache.get(folder.id);
    if (cached && cached.signature === signature) return cached.row;
    const row = cached?.row || h("div.folder-row", { role: "treeitem" });
    row.dataset.id = folder.id;
    row.style.setProperty("--depth", depth);
    row.setAttribute("aria-level", String(depth + 1));
    if (expandable) row.setAttribute("aria-expanded", String(open));
    else row.removeAttribute("aria-expanded");
    const twisty = h("span.twisty", { className: [expandable && "expandable", open && "open"].filter(Boolean).join(" ") });
    if (expandable) twisty.append(icon("chevron-right"));
    const folderIconEl = h("span.item-icon.folder-icon", {}, icon(open ? "folder-open" : "folder"));
    const title = editing ? renderInlineInput(state.inlineEdit) : h("span.item-title", { dataset: { field: "title" } }, getDisplayTitle(folder));
    row.title = getDisplayTitle(folder);
    row.replaceChildren(twisty, folderIconEl, title);
    rowCache.set(folder.id, { row, signature });
    return row;
  }
  function updateTreeClasses() {
    for (const { row } of rowCache.values()) {
      const id = row.dataset.id;
      const active = id === state.currentFolderId && !state.searchText;
      row.classList.toggle("active-folder", active);
      row.classList.toggle("focused", id === state.treeFocusId);
      row.setAttribute("aria-selected", String(active));
    }
  }
  function getTreeRow(id) {
    return rowCache.get(id)?.row || null;
  }
  function scrollTreeRowIntoView(id) {
    getTreeRow(id)?.scrollIntoView({ block: "nearest" });
  }

  // src/toast.js
  var UNDO_DURATION_MS = 8e3;
  var MESSAGE_DURATION_MS = 2600;
  var hideTimer = null;
  var undoHandler = null;
  function initToast(onUndo) {
    undoHandler = onUndo;
    $("#undoButton").addEventListener("click", (event) => {
      event.stopPropagation();
      hideToast();
      undoHandler?.();
    });
    $("#toastCloseButton").addEventListener("click", (event) => {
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
    toast.classList.remove("is-visible");
    void toast.offsetWidth;
    toast.classList.add("is-visible");
    scheduleHide(duration ?? (withUndo ? UNDO_DURATION_MS : MESSAGE_DURATION_MS));
  }
  function scheduleHide(ms) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(hideToast, ms);
  }
  function hideToast() {
    clearTimeout(hideTimer);
    const toast = $("#toast");
    toast.classList.remove("is-visible");
    toast.hidden = true;
  }
  function showUndoToast(message) {
    show(message, { withUndo: true });
  }
  function showToast(message) {
    show(message);
  }
  function showErrorToast(message) {
    show(message, { tone: "error", duration: 4200 });
  }

  // src/undo.js
  var MAX_ENTRIES = 40;
  var stack = [];
  var busy = false;
  function pushUndo(label, revert, { toast = true } = {}) {
    stack.push({ label, revert });
    if (stack.length > MAX_ENTRIES) stack.shift();
    if (toast) showUndoToast(label);
  }
  async function undo() {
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

  // src/ops.js
  async function applyOrder(parentId, desiredIds) {
    const live = (await bookmarks.getChildren(parentId)).map((child) => child.id);
    for (let index = 0; index < desiredIds.length; index += 1) {
      const id = desiredIds[index];
      const currentIndex = live.indexOf(id);
      if (currentIndex === index) continue;
      await bookmarks.move(id, { parentId, index });
      if (currentIndex !== -1) live.splice(currentIndex, 1);
      live.splice(index, 0, id);
    }
  }
  async function moveIdsTo(ids, parentId, beforeId = null) {
    const moving = new Set(ids);
    const siblings = (await bookmarks.getChildren(parentId)).map((child) => child.id).filter((id) => !moving.has(id));
    let insertAt = beforeId ? siblings.indexOf(beforeId) : siblings.length;
    if (insertAt < 0) insertAt = siblings.length;
    siblings.splice(insertAt, 0, ...ids);
    await applyOrder(parentId, siblings);
  }
  async function restorePositions(records, ignoreIds = []) {
    const ignore = new Set(ignoreIds.map(resolveId));
    const byParent = /* @__PURE__ */ new Map();
    for (const record of records) {
      const id = resolveId(record.id);
      const parentId = resolveId(record.parentId);
      if (!await exists(id) || !await exists(parentId)) continue;
      if (!byParent.has(parentId)) byParent.set(parentId, []);
      byParent.get(parentId).push({ id, index: record.index ?? Number.MAX_SAFE_INTEGER });
    }
    for (const [parentId, items] of byParent) {
      const returning = new Set(items.map((item) => item.id));
      const live = (await bookmarks.getChildren(parentId)).map((child) => child.id).filter((id) => !returning.has(id));
      const order = live.filter((id) => !ignore.has(id));
      for (const item of items.sort((a, b) => a.index - b.index)) {
        order.splice(Math.min(item.index, order.length), 0, item.id);
      }
      await applyOrder(parentId, [...order, ...live.filter((id) => ignore.has(id))]);
    }
  }
  async function exists(id) {
    if (!id) return false;
    try {
      await chrome.bookmarks.get(id);
      return true;
    } catch {
      return false;
    }
  }
  async function removeIds(ids) {
    for (const id of [...ids].reverse()) {
      const liveId = resolveId(id);
      try {
        await bookmarks.removeTree(liveId);
      } catch {
      }
    }
  }
  var idRemap = /* @__PURE__ */ new Map();
  function resolveId(id) {
    let current2 = id;
    const seen = /* @__PURE__ */ new Set();
    while (idRemap.has(current2) && !seen.has(current2)) {
      seen.add(current2);
      current2 = idRemap.get(current2);
    }
    return current2;
  }
  async function restoreSnapshots(snapshots, fallbackParentId) {
    const sorted = [...snapshots].sort((a, b) => (a.index ?? 0) - (b.index ?? 0));
    const restoredIds = [];
    for (const snap of sorted) {
      const parentId = await exists(resolveId(snap.parentId)) ? resolveId(snap.parentId) : fallbackParentId;
      const created = await createFromSnapshotTracked(snap, parentId, snap.index);
      restoredIds.push(created.id);
    }
    return restoredIds;
  }
  async function createFromSnapshotTracked(snap, parentId, index) {
    const data = { parentId, title: snap.title };
    if (typeof index === "number") {
      const siblingCount = (await bookmarks.getChildren(parentId)).length;
      data.index = Math.min(index, siblingCount);
    }
    if (snap.url) data.url = snap.url;
    const created = await bookmarks.create(data);
    idRemap.set(snap.id, created.id);
    if (!snap.url) {
      for (const child of snap.children || []) await createFromSnapshotTracked(child, created.id);
    }
    return created;
  }

  // src/inline-edit.js
  function startInlineEdit(id, field = "title", pane = "content") {
    const node = getNode(id);
    if (!canModifyNode(node)) return false;
    if (field === "url" && isFolder(node)) field = "title";
    if (state.inlineEdit) commitInlineEdit();
    const original = field === "url" ? node.url || "" : node.title || "";
    state.inlineEdit = { id, field, pane, value: field === "url" ? original : getDisplayTitle(node), original, fresh: true, isNew: false };
    rerender(pane);
    return true;
  }
  function markInlineEditAsNew() {
    if (state.inlineEdit) state.inlineEdit.isNew = true;
  }
  function rerender(pane) {
    if (pane === "folders") renderTree();
    else renderContent();
  }
  function renderInlineInput(edit) {
    const input = h("input.inline-edit", {
      type: "text",
      value: edit.value,
      spellcheck: false,
      "aria-label": edit.field === "url" ? "Edit URL" : "Edit name"
    });
    input.addEventListener("input", () => {
      edit.value = input.value;
      input.classList.remove("invalid");
    });
    input.addEventListener("keydown", (event) => {
      event.stopPropagation();
      if (event.key === "Enter") {
        event.preventDefault();
        commitInlineEdit({ refocus: true });
      } else if (event.key === "Escape") {
        event.preventDefault();
        cancelInlineEdit({ refocus: true });
      } else if (event.key === "Tab" && edit.pane === "content") {
        const node = getNode(edit.id);
        if (node && !isFolder(node)) {
          event.preventDefault();
          const nextField = edit.field === "title" ? "url" : "title";
          commitInlineEdit().then((ok) => {
            if (ok) startInlineEdit(edit.id, nextField, "content");
          });
        }
      }
    });
    input.addEventListener("blur", () => {
      if (!input.isConnected || state.inlineEdit !== edit || !document.hasFocus()) return;
      commitInlineEdit();
    });
    for (const type of ["pointerdown", "mousedown", "click", "dblclick", "contextmenu"]) {
      input.addEventListener(type, (event) => event.stopPropagation());
    }
    requestAnimationFrame(() => {
      if (state.inlineEdit !== edit || !input.isConnected) return;
      input.focus({ preventScroll: false });
      if (edit.fresh) {
        edit.fresh = false;
        input.select();
      }
    });
    return input;
  }
  function cancelInlineEdit({ refocus = false } = {}) {
    const edit = state.inlineEdit;
    if (!edit) return;
    state.inlineEdit = null;
    rerender(edit.pane);
    if (refocus) focusPane(edit.pane);
  }
  function focusPane(pane) {
    (pane === "folders" ? getTreeElement() : getListElement()).focus({ preventScroll: true });
  }
  async function commitInlineEdit({ refocus = false } = {}) {
    const edit = state.inlineEdit;
    if (!edit) return true;
    const node = getNode(edit.id);
    if (!node) {
      cancelInlineEdit();
      return true;
    }
    let changes;
    if (edit.field === "url") {
      const url = normalizeUrl(edit.value);
      if (!url || !parseUrl(url)) {
        showErrorToast(url ? "That doesn't look like a valid URL." : "URL can't be empty.");
        const input = document.querySelector(".inline-edit");
        input?.classList.add("invalid");
        input?.focus();
        return false;
      }
      if (url === edit.original) {
        cancelInlineEdit({ refocus });
        return true;
      }
      changes = { url };
    } else {
      const title = edit.value.trim() || (isFolder(node) ? getDefaultFolderName(node) : "") || "";
      if (title === edit.original) {
        cancelInlineEdit({ refocus });
        return true;
      }
      changes = { title };
    }
    state.inlineEdit = null;
    const previous = edit.field === "url" ? { url: node.url } : { title: node.title };
    try {
      await batch(() => bookmarks.update(node.id, changes));
      if (!edit.isNew) {
        const label = edit.field === "url" ? "Edited URL" : `Renamed to \u201C${changes.title}\u201D`;
        pushUndo(label, () => bookmarks.update(resolveId(node.id), previous));
      }
    } catch {
      showErrorToast("Couldn't save that change.");
      rerender(edit.pane);
    }
    if (refocus) focusPane(edit.pane);
    return true;
  }

  // src/preview.js
  var MIN_ZOOM = 0.3;
  var MAX_ZOOM = 1.5;
  var ZOOM_STEP = 0.1;
  var DEBOUNCE_MS = 200;
  var SLOW_LOAD_MS = 8e3;
  var FIT_BASE_WIDTH = 1280;
  var PREVIEW_MIN_WIDTH = 260;
  var el = {};
  function initPreview() {
    for (const id of ["appShell", "previewPane", "previewResizer", "previewToggleButton", "previewTitle", "previewCard", "previewFavicon", "previewCardTitle", "previewCardUrl", "previewStatus", "previewViewport", "previewFrame", "previewLoading", "previewZoomLabel"]) {
      el[id] = $(`#${id}`);
    }
    const notice = $("#previewNotice");
    chrome.storage.local.get(["previewNoticeDismissed"]).then((saved) => {
      notice.hidden = saved.previewNoticeDismissed === true;
    }).catch(() => {
      notice.hidden = false;
    });
    $("#previewNoticeDismiss").addEventListener("click", () => {
      notice.hidden = true;
      persist({ previewNoticeDismissed: true });
    });
    el.previewToggleButton.addEventListener("click", () => setPreviewOpen(!state.preview.open));
    $("#previewCollapseButton").addEventListener("click", () => setPreviewOpen(false));
    $("#previewZoomOutButton").addEventListener("click", () => setZoom(state.preview.zoom - ZOOM_STEP));
    $("#previewZoomInButton").addEventListener("click", () => setZoom(state.preview.zoom + ZOOM_STEP));
    el.previewZoomLabel.addEventListener("click", () => setZoom(1));
    $("#previewFitButton").addEventListener("click", fitToPanel);
    $("#previewReloadButton").addEventListener("click", () => {
      const node = getNode(state.preview.nodeId);
      if (node) load(node, { force: true });
    });
    $("#previewOpenButton").addEventListener("click", openCurrent);
    el.previewCardUrl.addEventListener("click", (event) => {
      event.preventDefault();
      openCurrent();
    });
    el.previewFavicon.addEventListener("error", () => {
      el.previewFavicon.hidden = true;
    });
    el.previewFrame.addEventListener("load", () => {
      if (!state.preview.url || !el.previewFrame.getAttribute("src")) return;
      clearTimeout(state.preview.iframeTimer);
      el.previewLoading.hidden = true;
      setStatus("");
    });
  }
  function applyPreviewLayout() {
    const maxWidth = Math.max(PREVIEW_MIN_WIDTH, window.innerWidth - state.layout.folderPaneWidth - 320);
    state.preview.width = clamp(state.preview.width, PREVIEW_MIN_WIDTH, maxWidth, 380);
    el.appShell.style.setProperty("--preview-width", `${state.preview.width}px`);
    el.appShell.classList.toggle("preview-open", state.preview.open);
    el.previewPane.hidden = !state.preview.open;
    el.previewResizer.hidden = !state.preview.open;
    el.previewToggleButton.setAttribute("aria-pressed", String(state.preview.open));
    el.previewToggleButton.title = state.preview.open ? "Hide preview panel" : "Show preview panel";
    applyZoom();
  }
  function setPreviewOpen(open) {
    state.preview.open = !!open;
    persist({ previewOpen: state.preview.open });
    applyPreviewLayout();
    if (state.preview.open) schedulePreviewForSelection({ immediate: true });
    else unload();
  }
  function selectedBookmark() {
    if (state.selectionScope !== "content" || state.selection.size !== 1) return null;
    const node = getNode([...state.selection][0]);
    return node && !isFolder(node) ? node : null;
  }
  function schedulePreviewForSelection({ immediate = false } = {}) {
    if (!state.preview.open) return;
    clearTimeout(state.preview.debounceTimer);
    const node = selectedBookmark();
    if (!node) {
      if (state.selection.size > 1) showPreviewPlaceholder(`${state.selection.size} items selected.`);
      else if (!state.preview.nodeId || !getNode(state.preview.nodeId)) showPreviewPlaceholder();
      return;
    }
    if (node.id === state.preview.nodeId && node.url === state.preview.url) return;
    if (immediate) load(node);
    else state.preview.debounceTimer = setTimeout(() => load(node), DEBOUNCE_MS);
  }
  function showPreviewPlaceholder(message = "Pick a bookmark to preview it.") {
    if (!state.preview.open) return;
    unload();
    setStatus(message);
  }
  function unload() {
    clearTimeout(state.preview.debounceTimer);
    clearTimeout(state.preview.iframeTimer);
    state.preview.loadToken += 1;
    state.preview.nodeId = null;
    state.preview.url = "";
    el.previewTitle.textContent = "Preview";
    el.previewFrame.removeAttribute("src");
    el.previewViewport.hidden = true;
    el.previewCard.hidden = true;
    setStatus(state.preview.open ? "Pick a bookmark to preview it." : "");
  }
  function setStatus(message, action = null) {
    el.previewStatus.replaceChildren();
    el.previewStatus.hidden = !message;
    if (!message) return;
    el.previewStatus.append(h("div", {}, message));
    if (action) el.previewStatus.append(action);
  }
  function load(node, { force = false } = {}) {
    if (!state.preview.open || !node || isFolder(node)) return;
    if (!force && node.id === state.preview.nodeId && node.url === state.preview.url) return;
    state.preview.loadToken += 1;
    const token = state.preview.loadToken;
    clearTimeout(state.preview.iframeTimer);
    state.preview.nodeId = node.id;
    state.preview.url = node.url;
    el.previewTitle.textContent = getDisplayTitle(node);
    el.previewCardTitle.textContent = getDisplayTitle(node);
    el.previewCardUrl.textContent = node.url;
    el.previewCardUrl.href = isOpenableUrl(node.url) ? node.url : "#";
    el.previewCardUrl.title = node.url;
    const favicon = faviconUrl(node.url, 32);
    el.previewFavicon.hidden = !favicon;
    if (favicon) el.previewFavicon.src = favicon;
    el.previewCard.hidden = false;
    if (!isWebUrl(node.url)) {
      el.previewFrame.removeAttribute("src");
      el.previewViewport.hidden = true;
      setStatus("Only web pages (http and https) can be previewed here.", openButton());
      return;
    }
    setStatus("");
    el.previewViewport.hidden = false;
    el.previewLoading.hidden = false;
    el.previewFrame.removeAttribute("src");
    requestAnimationFrame(() => {
      if (token !== state.preview.loadToken) return;
      el.previewFrame.src = node.url;
      applyZoom();
    });
    state.preview.iframeTimer = setTimeout(() => {
      if (token !== state.preview.loadToken) return;
      el.previewLoading.hidden = true;
      setStatus("This page is taking a while, or the site doesn't allow previews.", openButton());
    }, SLOW_LOAD_MS);
  }
  function openButton() {
    return h("button.button", { type: "button", onclick: openCurrent }, icon("external-link"), h("span", {}, "Open in new tab"));
  }
  function openCurrent() {
    if (isOpenableUrl(state.preview.url)) chrome.tabs.create({ url: state.preview.url }).catch(() => {
    });
  }
  function setZoom(zoom, save = true) {
    state.preview.zoom = Math.round(clamp(zoom, MIN_ZOOM, MAX_ZOOM, 0.75) * 100) / 100;
    applyZoom();
    if (save) persist({ previewZoom: state.preview.zoom });
  }
  function fitToPanel() {
    const width = el.previewViewport.clientWidth || el.previewPane.clientWidth;
    setZoom(Math.min(1, width / FIT_BASE_WIDTH));
  }
  function applyZoom() {
    const zoom = state.preview.zoom;
    el.previewZoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    el.previewFrame.style.transform = `scale(${zoom})`;
    el.previewFrame.style.width = `${100 / zoom}%`;
    el.previewFrame.style.height = `${100 / zoom}%`;
  }
  function syncPreviewWithTree() {
    if (!state.preview.open || !state.preview.nodeId) return;
    const node = getNode(state.preview.nodeId);
    if (!node) {
      showPreviewPlaceholder();
      return;
    }
    if (node.url !== state.preview.url) {
      load(node, { force: true });
      return;
    }
    el.previewTitle.textContent = getDisplayTitle(node);
    el.previewCardTitle.textContent = getDisplayTitle(node);
  }

  // src/search.js
  var inputEl;
  var debounceTimer = null;
  function initSearch() {
    inputEl = $("#searchInput");
    const clearButton = $("#searchClearButton");
    inputEl.addEventListener("input", () => {
      clearButton.hidden = !inputEl.value;
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(applySearch, 90);
    });
    inputEl.addEventListener("keydown", (event) => {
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
  function clearSearch({ render = true } = {}) {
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
  function focusSearch() {
    inputEl.focus();
    inputEl.select();
  }

  // src/nav.js
  var historyIndex = 0;
  var historyMax = 0;
  function initNav() {
    $("#backButton").addEventListener("click", () => goBack());
    $("#forwardButton").addEventListener("click", () => goForward());
    $("#upButton").addEventListener("click", () => goUp());
    window.addEventListener("popstate", (event) => {
      const folderId = event.state?.folderId;
      if (typeof event.state?.idx === "number") historyIndex = event.state.idx;
      if (folderId && isFolder(getNode(folderId))) {
        navigateTo(folderId, { push: false });
      }
      updateNavButtons();
    });
  }
  function initHistoryEntry() {
    const existing = history.state;
    if (typeof existing?.idx === "number") {
      historyIndex = existing.idx;
      historyMax = existing.idx;
    }
    history.replaceState({ folderId: state.currentFolderId, idx: historyIndex }, "");
    updateNavButtons();
  }
  function goBack() {
    if (historyIndex > 0) history.back();
  }
  function goForward() {
    if (historyIndex < historyMax) history.forward();
  }
  function goUp() {
    if (state.searchText) {
      clearSearch();
      return;
    }
    const folder = getNode(state.currentFolderId);
    const parent = getNode(folder?.parentId);
    if (!parent || parent.id === ROOT_ID) return;
    navigateTo(parent.id, { select: [folder.id] });
  }
  function navigateTo(folderId, { push = true, select = [], focusList = false, keepSearch = false } = {}) {
    const folder = getNode(folderId);
    if (!isFolder(folder) || folder.id === ROOT_ID) return false;
    cancelInlineEdit();
    if (!keepSearch && state.searchText) clearSearch({ render: false });
    const changed = folder.id !== state.currentFolderId;
    state.currentFolderId = folder.id;
    persist({ selectedFolderId: folder.id });
    if (push && changed) {
      historyIndex += 1;
      historyMax = historyIndex;
      history.pushState({ folderId: folder.id, idx: historyIndex }, "");
    } else {
      history.replaceState({ folderId: folder.id, idx: historyIndex }, "");
    }
    const treeChanged = revealFolder(folder.id);
    if (treeChanged) renderTree();
    else updateTreeClasses();
    renderContent();
    if (changed) getListElement().scrollTop = 0;
    setSelection(select.filter((id) => getNode(id)), { preview: false });
    if (select.length) scrollRowIntoView(select[select.length - 1]);
    if (changed) showPreviewPlaceholder();
    scrollTreeRowIntoView(folder.id);
    if (focusList) getListElement().focus({ preventScroll: true });
    updateNavButtons();
    return true;
  }
  function updateNavButtons() {
    $("#backButton").disabled = historyIndex <= 0;
    $("#forwardButton").disabled = historyIndex >= historyMax;
    const folder = getNode(state.currentFolderId);
    $("#upButton").disabled = !state.searchText && (!folder?.parentId || folder.parentId === ROOT_ID);
  }
  function renderBreadcrumbs() {
    const container = $("#breadcrumbs");
    container.replaceChildren();
    if (state.searchText) {
      container.append(icon("search", "crumb-sep"), h("span.crumb-search", {}, `Results for \u201C${state.searchText}\u201D`));
      updateNavButtons();
      return;
    }
    const chain = getAncestors(getNode(state.currentFolderId)).filter((node) => node.id !== ROOT_ID);
    chain.forEach((node, index) => {
      if (index > 0) container.append(icon("chevron-right", "crumb-sep"));
      const current2 = index === chain.length - 1;
      const crumb = h("button.crumb", {
        type: "button",
        className: current2 ? "current" : "",
        title: getDisplayTitle(node),
        dataset: { id: node.id },
        "aria-current": current2 ? "location" : null,
        onclick: () => {
          if (!current2) navigateTo(node.id, { select: [chain[index + 1]?.id].filter(Boolean) });
        }
      }, getDisplayTitle(node));
      container.append(crumb);
    });
    updateNavButtons();
  }

  // src/list.js
  var rowCache2 = /* @__PURE__ */ new Map();
  var listEl;
  var emptyEl;
  function initList() {
    listEl = $("#contentList");
    emptyEl = h("div.empty-state");
  }
  function getListElement() {
    return listEl;
  }
  function isSearchMode() {
    return !!state.searchText;
  }
  function computeVisibleItems() {
    if (state.searchText) return searchBookmarks(state.searchText);
    return getNode(state.currentFolderId)?.children || [];
  }
  function searchBookmarks(query) {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    const results = [];
    for (const node of state.nodesById.values()) {
      if (node.id === "0" || node.parentId === "0") continue;
      const haystack = `${node.title || ""} ${node.url || ""}`.toLowerCase();
      if (terms.every((term) => haystack.includes(term))) results.push(node);
    }
    return results.sort((a, b) => {
      if (isFolder(a) !== isFolder(b)) return isFolder(a) ? -1 : 1;
      return getDisplayTitle(a).localeCompare(getDisplayTitle(b), void 0, { sensitivity: "base", numeric: true });
    });
  }
  function renderContent() {
    const items = computeVisibleItems();
    state.visibleItems = items;
    const search = isSearchMode();
    listEl.classList.toggle("is-search", search);
    const wanted = [];
    const liveIds = /* @__PURE__ */ new Set();
    for (const node of items) {
      liveIds.add(node.id);
      wanted.push(getRow2(node, search));
    }
    for (const id of rowCache2.keys()) {
      if (!liveIds.has(id)) rowCache2.delete(id);
    }
    let cursor = listEl.firstElementChild;
    for (const row of wanted) {
      if (cursor === row) {
        cursor = cursor.nextElementSibling;
      } else {
        listEl.insertBefore(row, cursor);
      }
    }
    while (cursor) {
      const next = cursor.nextElementSibling;
      cursor.remove();
      cursor = next;
    }
    if (items.length === 0) {
      renderEmptyState(search);
      listEl.append(emptyEl);
    }
    pruneSelection();
    updateSelectionClasses();
    renderBreadcrumbs();
    renderStatus();
  }
  function renderEmptyState(search) {
    emptyEl.replaceChildren();
    if (search) {
      emptyEl.append(icon("search"), h("div", {}, `No bookmarks match \u201C${state.searchText}\u201D.`), h("small", {}, "Search looks at titles and URLs in every folder."));
    } else {
      emptyEl.append(icon("folder-open"), h("div", {}, "This folder is empty."), h("small", {}, "Drag bookmarks here, paste a link, or right-click to add a folder."));
    }
  }
  function rowSignature(node, search) {
    const editing = state.inlineEdit?.pane === "content" && state.inlineEdit.id === node.id ? state.inlineEdit.field : "";
    const cut = state.clipboard?.mode === "cut" && state.clipboard.ids.includes(node.id);
    return [
      node.title,
      node.url || "",
      search ? state.searchText : "",
      search ? node.parentId : "",
      editing,
      cut ? "cut" : "",
      canModifyNode(node) ? "" : "locked"
    ].join("");
  }
  function getRow2(node, search) {
    const signature = rowSignature(node, search);
    const cached = rowCache2.get(node.id);
    if (cached && cached.signature === signature) return cached.row;
    const row = cached?.row || h("div.content-row", { role: "option" });
    row.dataset.id = node.id;
    row.className = "content-row";
    row.classList.toggle("folder-item", isFolder(node));
    row.classList.toggle("cut", signature.includes("cut"));
    row.title = isFolder(node) ? getDisplayTitle(node) : `${getDisplayTitle(node)}
${node.url}`;
    const children = [isFolder(node) ? folderIcon() : bookmarkIcon(node, cached?.row)];
    children.push(fieldCell(node, "title", search));
    if (!isFolder(node)) children.push(fieldCell(node, "url", search));
    if (search) {
      const parent = getNode(node.parentId);
      children.push(h("span.item-path", { title: parent ? getNodePath(parent) : "" }, parent ? getDisplayTitle(parent) : ""));
    }
    row.replaceChildren(...children);
    rowCache2.set(node.id, { row, signature });
    return row;
  }
  function fieldCell(node, field, search) {
    const edit = state.inlineEdit;
    if (edit?.pane === "content" && edit.id === node.id && edit.field === field) {
      return renderInlineInput(edit);
    }
    const text = field === "url" ? node.url || "" : getDisplayTitle(node);
    const cell = h(`span.item-${field}`, { dataset: { field } });
    appendHighlighted(cell, text, search ? state.searchText : "");
    return cell;
  }
  function appendHighlighted(parent, text, query) {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) {
      parent.textContent = text;
      return;
    }
    const lower = text.toLowerCase();
    const ranges = [];
    for (const term of terms) {
      let index = lower.indexOf(term);
      while (index !== -1) {
        ranges.push([index, index + term.length]);
        index = lower.indexOf(term, index + term.length);
      }
    }
    ranges.sort((a, b) => a[0] - b[0]);
    let position = 0;
    for (const [start, end] of ranges) {
      if (start < position) continue;
      if (start > position) parent.append(text.slice(position, start));
      parent.append(h("mark", {}, text.slice(start, end)));
      position = end;
    }
    if (position < text.length) parent.append(text.slice(position));
  }
  function folderIcon() {
    return h("span.item-icon.folder-icon", {}, icon("folder"));
  }
  function faviconUrl(url, size = 32) {
    if (!isWebUrl(url)) return "";
    return `${chrome.runtime.getURL("/_favicon/")}?pageUrl=${encodeURIComponent(url)}&size=${size}`;
  }
  function bookmarkIcon(node, previousRow = null) {
    const wrapper = h("span.item-icon.bookmark-icon");
    const src = faviconUrl(node.url);
    const previousImg = previousRow?.querySelector(".bookmark-icon img");
    if (previousImg && previousImg.getAttribute("src") === src) {
      wrapper.append(previousImg);
    } else if (src && !state.failedFavicons.has(src)) {
      const img = h("img", { alt: "", decoding: "async", draggable: false });
      img.addEventListener("error", () => {
        state.failedFavicons.add(src);
        img.remove();
      }, { once: true });
      img.src = src;
      wrapper.append(img);
    }
    wrapper.append(icon(isWebUrl(node.url) ? "globe" : "bookmark"));
    return wrapper;
  }
  function getRowElement(id) {
    return rowCache2.get(id)?.row || null;
  }
  function flashRows(ids) {
    for (const id of ids) {
      const row = getRowElement(id);
      if (!row) continue;
      row.classList.remove("is-new");
      void row.offsetWidth;
      row.classList.add("is-new");
      row.addEventListener("animationend", () => row.classList.remove("is-new"), { once: true });
    }
  }
  function renderStatus() {
    const status = $("#statusText");
    if (isSearchMode()) {
      status.textContent = plural(state.visibleItems.length, "result");
      return;
    }
    const folders = state.visibleItems.filter(isFolder).length;
    const links = state.visibleItems.length - folders;
    const parts = [];
    if (folders) parts.push(plural(folders, "folder"));
    parts.push(plural(links, "bookmark"));
    status.textContent = parts.join(" \xB7 ");
  }
  function selectedIdsInOrder() {
    return state.visibleItems.map((node) => node.id).filter((id) => state.selection.has(id));
  }
  function getSelectedNodes() {
    if (state.selectionScope !== "content") return [];
    return selectedIdsInOrder().map(getNode).filter(Boolean);
  }
  function pruneSelection() {
    if (state.selectionScope !== "content") return;
    const visible = new Set(state.visibleItems.map((node) => node.id));
    for (const id of state.selection) {
      if (!visible.has(id)) state.selection.delete(id);
    }
    if (state.anchorId && !visible.has(state.anchorId)) state.anchorId = null;
    if (state.focusId && !visible.has(state.focusId)) state.focusId = null;
  }
  function setSelection(ids, { anchor = ids[ids.length - 1] ?? null, focus = anchor, preview = true } = {}) {
    state.selectionScope = "content";
    state.selection = new Set(ids);
    state.anchorId = anchor;
    state.focusId = focus;
    updateSelectionClasses();
    if (preview) schedulePreviewForSelection();
  }
  function clearSelection() {
    if (state.selection.size === 0 && !state.focusId) return;
    setSelection([], { anchor: null, focus: null });
  }
  function selectOnly(id) {
    setSelection([id], { anchor: id, focus: id });
  }
  function toggleSelected(id) {
    const ids = new Set(state.selection);
    if (ids.has(id)) ids.delete(id);
    else ids.add(id);
    setSelection([...ids], { anchor: id, focus: id });
  }
  function selectRangeTo(id, additive = false) {
    const order = state.visibleItems.map((node) => node.id);
    const anchor = state.anchorId && order.includes(state.anchorId) ? state.anchorId : order[0];
    const from = order.indexOf(anchor);
    const to = order.indexOf(id);
    if (from === -1 || to === -1) return selectOnly(id);
    const [start, end] = from < to ? [from, to] : [to, from];
    const ids = new Set(additive ? state.selection : []);
    for (let index = start; index <= end; index += 1) ids.add(order[index]);
    setSelection([...ids], { anchor, focus: id });
  }
  function selectAll() {
    const ids = state.visibleItems.map((node) => node.id);
    setSelection(ids, { anchor: ids[0] ?? null, focus: ids[ids.length - 1] ?? null, preview: false });
  }
  function updateSelectionClasses() {
    for (const { row } of rowCache2.values()) {
      const id = row.dataset.id;
      const selected = state.selectionScope === "content" && state.selection.has(id);
      row.classList.toggle("selected", selected);
      row.classList.toggle("focused", state.focusId === id);
      row.setAttribute("aria-selected", String(selected));
    }
    const count = state.selectionScope === "content" ? state.selection.size : 0;
    const label = $("#selectionCount");
    label.hidden = count < 2;
    label.textContent = `${count} selected`;
  }
  function scrollRowIntoView(id) {
    getRowElement(id)?.scrollIntoView({ block: "nearest" });
  }
  function moveFocus(delta, { extend = false, toggle = false } = {}) {
    const order = state.visibleItems.map((node) => node.id);
    if (!order.length) return;
    const current2 = order.indexOf(state.focusId);
    let next;
    if (delta === "first") next = 0;
    else if (delta === "last") next = order.length - 1;
    else if (current2 === -1) next = delta > 0 ? 0 : order.length - 1;
    else next = Math.max(0, Math.min(order.length - 1, current2 + delta));
    const id = order[next];
    if (extend) selectRangeTo(id);
    else if (toggle) {
      state.focusId = id;
      updateSelectionClasses();
    } else selectOnly(id);
    scrollRowIntoView(id);
  }
  function pageSize() {
    const rowHeight = listEl.firstElementChild?.offsetHeight || 26;
    return Math.max(1, Math.floor(listEl.clientHeight / rowHeight) - 1);
  }
  var typeBuffer = "";
  var typeTimer = null;
  function typeAhead(char) {
    clearTimeout(typeTimer);
    typeBuffer += char.toLowerCase();
    typeTimer = setTimeout(() => {
      typeBuffer = "";
    }, 700);
    const order = state.visibleItems;
    if (!order.length) return;
    const start = Math.max(0, order.findIndex((node) => node.id === state.focusId));
    const single = typeBuffer.length > 1 && [...typeBuffer].every((c) => c === typeBuffer[0]);
    const needle = single ? typeBuffer[0] : typeBuffer;
    const offset = typeBuffer.length === 1 || single ? 1 : 0;
    for (let step = 0; step < order.length; step += 1) {
      const node = order[(start + offset + step) % order.length];
      if (getDisplayTitle(node).toLowerCase().startsWith(needle)) {
        selectOnly(node.id);
        scrollRowIntoView(node.id);
        return;
      }
    }
  }

  // src/shortcuts.js
  var key = (event) => String(event.key || "").toLowerCase();
  var plainMod = (event) => isPrimaryModifier(event) && !event.altKey;
  var matches = {
    copy: (event) => plainMod(event) && !event.shiftKey && key(event) === "c",
    cut: (event) => plainMod(event) && !event.shiftKey && key(event) === "x",
    paste: (event) => plainMod(event) && !event.shiftKey && key(event) === "v",
    selectAll: (event) => plainMod(event) && !event.shiftKey && key(event) === "a",
    undo: (event) => plainMod(event) && !event.shiftKey && key(event) === "z",
    search: (event) => plainMod(event) && !event.shiftKey && key(event) === "f",
    preview: (event) => plainMod(event) && event.shiftKey && key(event) === "p",
    duplicate: (event) => plainMod(event) && !event.shiftKey && key(event) === "d",
    delete: (event) => !event.ctrlKey && !event.metaKey && !event.altKey && (event.key === "Delete" || isMac() && event.key === "Backspace"),
    rename: (event) => event.key === "F2" && !event.ctrlKey && !event.metaKey && !event.altKey,
    up: (event) => event.altKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowUp",
    back: (event) => event.altKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowLeft",
    forward: (event) => event.altKey && !event.ctrlKey && !event.metaKey && event.key === "ArrowRight"
  };
  function shortcutLabel(action) {
    const mac = isMac();
    const mod = mac ? "\u2318" : "Ctrl+";
    const labels = {
      copy: `${mod}C`,
      cut: `${mod}X`,
      paste: `${mod}V`,
      selectAll: `${mod}A`,
      undo: `${mod}Z`,
      search: `${mod}F`,
      preview: mac ? "\u21E7\u2318P" : "Ctrl+Shift+P",
      duplicate: `${mod}D`,
      delete: mac ? "\u232B" : "Delete",
      rename: "F2",
      open: "Enter"
    };
    return labels[action] || "";
  }
  function keys(...parts) {
    return h("span.help-shortcut-keys", {}, parts.map((part) => h("kbd", {}, part)));
  }
  function renderHelpShortcuts() {
    const mac = isMac();
    const mod = mac ? "\u2318" : "Ctrl";
    const shift = mac ? "\u21E7" : "Shift";
    const alt = mac ? "\u2325" : "Alt";
    const rows = [
      ["Open selected bookmark", keys("Enter")],
      ["Rename selected item", keys("F2")],
      ["Copy", keys(mod, "C")],
      ["Cut", keys(mod, "X")],
      ["Paste (or paste a URL to add it)", keys(mod, "V")],
      ["Duplicate", keys(mod, "D")],
      ["Delete", keys(mac ? "\u232B" : "Delete")],
      ["Undo", keys(mod, "Z")],
      ["Select all", keys(mod, "A")],
      ["Search", keys(mod, "F")],
      ["Toggle preview", keys(mod, shift, "P")],
      ["Back / forward", keys(alt, "\u2190"), keys(alt, "\u2192")],
      ["Up to parent folder", keys(alt, "\u2191")],
      ["Switch between panels", keys("Tab")],
      ["Context menu for selection", mac ? keys("Ctrl", "click") : keys("Shift", "F10")],
      ["Cancel / close", keys("Esc")]
    ];
    const container = $("#helpShortcutList");
    container.replaceChildren(...rows.map(([label, ...keyGroups]) => h("div.help-shortcut-row", {}, h("span", {}, label), h("span.help-shortcut-keys", {}, keyGroups))));
    for (const el2 of document.querySelectorAll(".mod-key")) el2.textContent = mac ? "\u2318" : "Ctrl";
  }

  // src/menu.js
  var menuEl;
  var current = null;
  function initMenu() {
    menuEl = $("#menu");
    menuEl.tabIndex = -1;
    document.addEventListener("pointerdown", (event) => {
      if (!current) return;
      if (menuEl.contains(event.target)) return;
      if (current.anchor?.contains(event.target)) return;
      closeMenu();
    }, true);
    window.addEventListener("blur", () => closeMenu());
    window.addEventListener("resize", () => closeMenu());
    document.addEventListener("scroll", (event) => {
      if (current && !menuEl.contains(event.target)) closeMenu();
    }, true);
    menuEl.addEventListener("keydown", handleKeydown);
    menuEl.addEventListener("contextmenu", (event) => event.preventDefault());
  }
  function isMenuOpen() {
    return !!current;
  }
  function toggleDropdown(anchor, getItems) {
    if (current?.anchor === anchor) {
      closeMenu();
      return;
    }
    const rect = anchor.getBoundingClientRect();
    openMenu(getItems(), { x: rect.left, y: rect.bottom + 2, anchor, flipY: rect.top });
  }
  function openContextMenu(event, items, { keyboard = false, onClose = null } = {}) {
    event.preventDefault();
    let x = event.clientX;
    let y = event.clientY;
    if (keyboard || !x && !y) {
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
    const hasIcons = cleaned.some((item) => item !== "-" && (item.icon || "checked" in item));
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
        role: item.checked !== void 0 ? "menuitemradio" : "menuitem",
        className: [item.danger && "danger", item.checked && "checked"].filter(Boolean).join(" "),
        disabled: !!item.disabled,
        "aria-checked": item.checked !== void 0 ? String(!!item.checked) : null,
        tabindex: "-1"
      }, iconEl, h("span.menu-item-label", {}, item.label));
      const shortcut = item.shortcut ? shortcutLabel(item.shortcut) : "";
      if (shortcut) button.append(h("span.menu-shortcut", {}, shortcut));
      button.addEventListener("click", (event) => {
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
    if (focusFirst || anchor) focusItem(0);
    else menuEl.focus({ preventScroll: true });
  }
  function closeMenu({ restoreFocus = false } = {}) {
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

  // src/dialogs.js
  function confirmDialog({ title, message, confirmLabel = "Delete", danger = true }) {
    const dialog = $("#confirmDialog");
    $("#confirmTitle").textContent = title;
    $("#confirmMessage").textContent = message;
    const accept = $("#confirmAcceptButton");
    accept.textContent = confirmLabel;
    accept.className = `button ${danger ? "button-danger" : "button-primary"}`;
    dialog.returnValue = "";
    dialog.showModal();
    accept.focus();
    return new Promise((resolve) => {
      dialog.addEventListener("close", () => resolve(dialog.returnValue === "confirm"), { once: true });
    });
  }
  var pending = null;
  function initDialogs() {
    const dialog = $("#editDialog");
    $("#cancelButton").addEventListener("click", () => dialog.close());
    $("#editForm").addEventListener("submit", (event) => {
      event.preventDefault();
      submit();
    });
    $("#urlField").addEventListener("input", () => {
      $("#urlField").classList.remove("invalid");
      $("#urlError").hidden = true;
    });
    dialog.addEventListener("close", () => {
      const current2 = pending;
      pending = null;
      current2?.resolve(null);
    });
    for (const el2 of document.querySelectorAll("dialog")) {
      el2.addEventListener("pointerdown", (event) => {
        if (event.target === el2) {
          const rect = el2.getBoundingClientRect();
          const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
          if (!inside) el2.close("cancel");
        }
      });
    }
  }
  function openEditor({ title, name = null, url = null, folderId = null, excludeIds = [], submitLabel = "Save" }) {
    const dialog = $("#editDialog");
    $("#dialogTitle").textContent = title;
    $("#saveButton").textContent = submitLabel;
    $("#titleLabel").hidden = name === null;
    $("#titleField").value = name ?? "";
    $("#urlLabel").hidden = url === null;
    $("#urlField").value = url ?? "";
    $("#urlField").classList.remove("invalid");
    $("#urlError").hidden = true;
    $("#folderLabel").hidden = folderId === null;
    if (folderId !== null) fillFolderSelect(folderId, excludeIds);
    dialog.showModal();
    const focusTarget = name !== null ? $("#titleField") : url !== null ? $("#urlField") : $("#folderSelect");
    focusTarget.focus();
    focusTarget.select?.();
    return new Promise((resolve) => {
      pending = { resolve, needsUrl: url !== null, needsFolder: folderId !== null };
    });
  }
  function submit() {
    if (!pending) return;
    const result = {};
    if (pending.needsUrl) {
      const url = normalizeUrl($("#urlField").value);
      if (!url || !parseUrl(url)) {
        $("#urlField").classList.add("invalid");
        $("#urlError").textContent = url ? "Enter a valid URL, like example.com." : "A URL is required.";
        $("#urlError").hidden = false;
        $("#urlField").focus();
        return;
      }
      result.url = url;
    }
    if (!$("#titleLabel").hidden) result.title = $("#titleField").value.trim();
    if (pending.needsFolder) result.folderId = $("#folderSelect").value;
    const { resolve } = pending;
    pending = null;
    $("#editDialog").close();
    resolve(result);
  }
  function fillFolderSelect(selectedId, excludeIds) {
    const select = $("#folderSelect");
    select.replaceChildren();
    const excluded = new Set(excludeIds);
    const walk = (folder, depth) => {
      if (excluded.has(folder.id)) return;
      if (canAddInto(folder)) {
        select.append(h("option", { value: folder.id }, `${"\xA0\xA0\xA0".repeat(depth)}${getDisplayTitle(folder)}`));
      }
      for (const child of folder.children || []) {
        if (isFolder(child)) walk(child, depth + 1);
      }
    };
    for (const top of getNode(ROOT_ID)?.children || []) walk(top, 0);
    select.value = selectedId;
    if (select.selectedIndex === -1) select.selectedIndex = 0;
  }
  function promptAddBookmark(defaults = {}) {
    return openEditor({ title: "Add bookmark", name: defaults.title || "", url: defaults.url || "", submitLabel: "Add" });
  }
  function promptAddFolder() {
    return openEditor({ title: "Add folder", name: "New folder", submitLabel: "Add" });
  }
  function promptEditBookmark(node) {
    return openEditor({ title: "Edit bookmark", name: node.title || "", url: node.url || "" });
  }
  function promptMove(nodes) {
    const folderIds = nodes.filter(isFolder).map((node) => node.id);
    const excludeIds = state.folders.filter((folder) => folderIds.some((id) => folder.id === id || isDescendant(folder.id, id))).map((folder) => folder.id);
    const label = nodes.length === 1 ? `Move \u201C${getDisplayTitle(nodes[0])}\u201D` : `Move ${nodes.length} items`;
    return openEditor({ title: label, folderId: nodes[0].parentId, excludeIds, submitLabel: "Move" });
  }

  // src/resize.js
  var FOLDER_MIN = 160;
  var FOLDER_MAX = 520;
  function applyFolderPaneWidth() {
    const max = Math.min(FOLDER_MAX, Math.max(FOLDER_MIN, window.innerWidth - 420));
    state.layout.folderPaneWidth = clamp(state.layout.folderPaneWidth, FOLDER_MIN, max, 255);
    $("#appShell").style.setProperty("--folder-pane-width", `${state.layout.folderPaneWidth}px`);
  }
  function makeResizer(handle, { onMove: onMove2, onEnd, onReset }) {
    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
      handle.classList.add("is-dragging");
      document.body.classList.add("is-resizing");
      const startX = event.clientX;
      let frame = null;
      let lastX = startX;
      const move = (moveEvent) => {
        lastX = moveEvent.clientX;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = null;
          onMove2(lastX - startX);
        });
      };
      const up = () => {
        cancelAnimationFrame(frame);
        onMove2(lastX - startX);
        handle.classList.remove("is-dragging");
        document.body.classList.remove("is-resizing");
        handle.removeEventListener("pointermove", move);
        handle.removeEventListener("pointerup", up);
        handle.removeEventListener("pointercancel", up);
        onEnd();
      };
      onMove2.start?.();
      handle.addEventListener("pointermove", move);
      handle.addEventListener("pointerup", up);
      handle.addEventListener("pointercancel", up);
    });
    handle.addEventListener("dblclick", onReset);
  }
  function initResizers() {
    let folderStart = 0;
    const folderMove = (delta) => {
      state.layout.folderPaneWidth = folderStart + delta;
      applyFolderPaneWidth();
    };
    folderMove.start = () => {
      folderStart = state.layout.folderPaneWidth;
    };
    makeResizer($("#folderResizer"), {
      onMove: folderMove,
      onEnd: () => persist({ folderPaneWidth: state.layout.folderPaneWidth }),
      onReset: () => {
        state.layout.folderPaneWidth = 255;
        applyFolderPaneWidth();
        persist({ folderPaneWidth: 255 });
      }
    });
    let previewStart = 0;
    const previewMove = (delta) => {
      state.preview.width = Math.max(PREVIEW_MIN_WIDTH, previewStart - delta);
      applyPreviewLayout();
    };
    previewMove.start = () => {
      previewStart = state.preview.width;
    };
    makeResizer($("#previewResizer"), {
      onMove: previewMove,
      onEnd: () => persist({ previewWidth: state.preview.width }),
      onReset: () => {
        state.preview.width = 380;
        applyPreviewLayout();
        persist({ previewWidth: 380 });
      }
    });
    window.addEventListener("resize", () => {
      applyFolderPaneWidth();
      if (state.preview.open) applyPreviewLayout();
    });
  }

  // src/actions.js
  function modifiable(nodes) {
    return getTopLevelNodes(nodes.filter(canModifyNode));
  }
  function describe(nodes) {
    if (nodes.length === 1) return `\u201C${getDisplayTitle(nodes[0])}\u201D`;
    return plural(nodes.length, "item");
  }
  function positions(nodes) {
    return nodes.map((node) => ({ id: node.id, parentId: node.parentId, index: node.index }));
  }
  function currentFolder() {
    return getNode(state.currentFolderId);
  }
  function selectResult(ids) {
    const visible = new Set(state.visibleItems.map((node) => node.id));
    const shown = ids.filter((id) => visible.has(id));
    if (!shown.length) return;
    setSelection(shown, { preview: false });
    scrollRowIntoView(shown[shown.length - 1]);
    flashRows(shown);
  }
  function collectUrls(nodes) {
    const urls = [];
    const walk = (node) => {
      if (!node) return;
      if (!isFolder(node)) {
        if (isOpenableUrl(node.url)) urls.push(node.url);
        return;
      }
      for (const child of node.children || []) walk(child);
    };
    nodes.forEach(walk);
    return urls;
  }
  async function openUrls(urls, mode = "tab") {
    if (!urls.length) return;
    if (urls.length > 15) {
      const ok = await confirmDialog({
        title: `Open ${urls.length} tabs?`,
        message: "That's a lot of tabs at once. Do you want to continue?",
        confirmLabel: "Open all",
        danger: false
      });
      if (!ok) return;
    }
    try {
      if (mode === "window") {
        await chrome.windows.create({ url: urls, focused: true });
      } else if (mode === "incognito") {
        await chrome.windows.create({ url: urls, incognito: true });
      } else {
        const active = mode === "tab" && urls.length === 1;
        for (const url of urls) await chrome.tabs.create({ url, active });
      }
    } catch {
      showErrorToast(mode === "incognito" ? "Allow this extension in Incognito to open incognito windows." : "Couldn't open that link.");
    }
  }
  function openNode(node, { background = false } = {}) {
    if (!node) return;
    if (isFolder(node)) {
      navigateTo(node.id, { focusList: true });
      return;
    }
    if (!isOpenableUrl(node.url)) {
      showErrorToast("This bookmark can't be opened from the extension.");
      return;
    }
    chrome.tabs.create({ url: node.url, active: !background }).catch(() => showErrorToast("Couldn't open that link."));
  }
  function openSelection(nodes) {
    if (nodes.length === 1) {
      openNode(nodes[0]);
      return;
    }
    openUrls(collectUrls(nodes.filter((node) => !isFolder(node))));
  }
  async function copyLinkAddresses(nodes) {
    const urls = collectUrls(nodes);
    if (!urls.length) return;
    try {
      await navigator.clipboard.writeText(urls.join("\n"));
      showToast(urls.length === 1 ? "Link address copied." : `${urls.length} link addresses copied.`);
    } catch {
      showErrorToast("Couldn't write to the clipboard.");
    }
  }
  function showInFolder(node) {
    if (!node?.parentId) return;
    navigateTo(node.parentId, { select: [node.id], focusList: true });
  }
  function clipboardText(nodes) {
    const urls = collectUrls(nodes);
    return urls.length ? urls.join("\n") : nodes.map(getDisplayTitle).join("\n");
  }
  async function writeSystemClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
    }
  }
  function copyNodes(nodes) {
    const targets = getTopLevelNodes(nodes);
    if (!targets.length) return;
    const text = clipboardText(targets);
    state.clipboard = { mode: "copy", snapshots: targets.map(snapshot), text };
    writeSystemClipboard(text);
    refreshCutStyles();
    showToast(`Copied ${describe(targets)}.`);
  }
  function cutNodes(nodes) {
    const targets = modifiable(nodes);
    if (!targets.length) return;
    const text = clipboardText(targets);
    state.clipboard = { mode: "cut", ids: targets.map((node) => node.id), text };
    writeSystemClipboard(text);
    refreshCutStyles();
    showToast(`Cut ${describe(targets)}. Paste to move ${targets.length === 1 ? "it" : "them"}.`);
  }
  function refreshCutStyles() {
    renderContent();
  }
  function canPasteInto(folder) {
    if (!canAddInto(folder) || !state.clipboard) return false;
    if (state.clipboard.mode === "copy") return state.clipboard.snapshots.length > 0;
    return state.clipboard.ids.some((id) => {
      const node = getNode(id);
      return canModifyNode(node) && !(isFolder(node) && (node.id === folder.id || isDescendant(folder.id, node.id)));
    });
  }
  function getPasteTarget() {
    const selected = getSelectedNodes();
    if (selected.length === 1 && isFolder(selected[0]) && canAddInto(selected[0])) return selected[0];
    return currentFolder();
  }
  function insertionPoint(folder) {
    if (folder.id !== state.currentFolderId || state.searchText) return null;
    const selected = getSelectedNodes().filter((node) => node.parentId === folder.id);
    if (!selected.length) return null;
    const last = selected[selected.length - 1];
    return (folder.children || [])[last.index + 1]?.id ?? null;
  }
  async function pasteInto(folder = getPasteTarget(), systemText = null) {
    if (!canAddInto(folder)) return;
    const clip = state.clipboard;
    if (systemText && (!clip || systemText.trim() !== clip.text.trim())) {
      const urls = extractUrls(systemText);
      if (urls.length) {
        await createBookmarks(folder, urls.map((url) => ({ url })));
        return;
      }
    }
    if (!clip || !canPasteInto(folder)) return;
    const beforeId = insertionPoint(folder);
    if (clip.mode === "cut") {
      const nodes = modifiable(clip.ids.map(getNode).filter(Boolean)).filter((node) => !(isFolder(node) && (node.id === folder.id || isDescendant(folder.id, node.id))));
      if (!nodes.length) return;
      const records = positions(nodes);
      try {
        await batch(() => moveIdsTo(nodes.map((node) => node.id), folder.id, beforeId));
      } catch {
        showErrorToast("Paste failed. Nothing was moved.");
        return;
      }
      state.clipboard = null;
      renderContent();
      selectResult(nodes.map((node) => node.id));
      pushUndo(`Moved ${describe(nodes)}`, () => restorePositions(records));
      return;
    }
    const created = [];
    try {
      await batch(async () => {
        const names = new Set((folder.children || []).map(getDisplayTitle));
        let index = beforeId ? (folder.children || []).findIndex((child) => child.id === beforeId) : void 0;
        for (const snap of clip.snapshots) {
          const title = uniqueTitle(names, snap.title || (snap.url ? "" : "New folder"));
          names.add(title);
          const node = await createCopy(snap, folder.id, index, title);
          created.push(node.id);
          if (typeof index === "number") index += 1;
        }
      });
    } catch {
      await batch(() => removeIds(created));
      showErrorToast("Paste failed. Nothing was added.");
      return;
    }
    selectResult(created);
    pushUndo(`Pasted ${plural(created.length, "item")}`, () => removeIds(created));
  }
  async function createCopy(snap, parentId, index, title) {
    const data = { parentId, title };
    if (typeof index === "number") data.index = index;
    if (snap.url) data.url = snap.url;
    const node = await bookmarks.create(data);
    if (!snap.url) {
      for (const child of snap.children || []) await createCopy(child, node.id, void 0, child.title);
    }
    return node;
  }
  function uniqueTitle(existing, title) {
    if (!existing.has(title) || !title) return title;
    let counter = 1;
    while (existing.has(`(${counter}) ${title}`)) counter += 1;
    return `(${counter}) ${title}`;
  }
  function extractUrls(text) {
    return String(text || "").split(/\s+/).map((part) => part.trim()).filter((part) => /^(https?|ftp|file):\/\/\S+$/i.test(part) || /^www\.[^\s/]+\.[a-z]{2,}(\/\S*)?$/i.test(part)).map(normalizeUrl).filter((url) => parseUrl(url));
  }
  async function createBookmarks(folder, entries, beforeId = null) {
    if (!canAddInto(folder) || !entries.length) return [];
    const created = [];
    let index = beforeId ? (folder.children || []).findIndex((child) => child.id === beforeId) : -1;
    try {
      await batch(async () => {
        for (const entry of entries) {
          const data = { parentId: folder.id, title: entry.title || titleFromUrl(entry.url), url: entry.url };
          if (index >= 0) data.index = index++;
          created.push((await bookmarks.create(data)).id);
        }
      });
    } catch {
      showErrorToast("Couldn't add that bookmark.");
      return created;
    }
    if (folder.id !== state.currentFolderId || state.searchText) navigateTo(folder.id);
    selectResult(created);
    pushUndo(created.length === 1 ? `Added \u201C${getDisplayTitle(getNode(created[0]))}\u201D` : `Added ${created.length} bookmarks`, () => removeIds(created));
    return created;
  }
  function titleFromUrl(url) {
    const parsed = parseUrl(url);
    if (!parsed) return url;
    const path = parsed.pathname.replace(/\/$/, "");
    return getDomain(url) + (path && path.length < 40 ? path : "");
  }
  async function addBookmarkViaDialog(folder = currentFolder()) {
    if (!canAddInto(folder)) return;
    const result = await promptAddBookmark();
    if (!result) return;
    await createBookmarks(folder, [{ title: result.title, url: result.url }]);
  }
  async function createFolderIn(folder = currentFolder(), { beforeId = null, atTop = true } = {}) {
    if (!canAddInto(folder)) return;
    const names = new Set((folder.children || []).filter(isFolder).map(getDisplayTitle));
    let title = "New folder";
    for (let counter = 2; names.has(title); counter += 1) title = `New folder ${counter}`;
    let created;
    try {
      await batch(async () => {
        const data = { parentId: folder.id, title };
        if (beforeId) data.index = Math.max(0, (folder.children || []).findIndex((child) => child.id === beforeId));
        else if (atTop) data.index = 0;
        created = await bookmarks.create(data);
      });
    } catch {
      showErrorToast("Couldn't create a folder here.");
      return;
    }
    if (folder.id !== state.currentFolderId || state.searchText) navigateTo(folder.id);
    pushUndo(`Created \u201C${title}\u201D`, () => removeIds([created.id]), { toast: false });
    setSelection([created.id], { preview: false });
    scrollRowIntoView(created.id);
    startInlineEdit(created.id, "title", "content");
    markInlineEditAsNew();
  }
  async function addFolderViaDialog(folder = currentFolder()) {
    if (!canAddInto(folder)) return;
    const result = await promptAddFolder();
    if (!result) return;
    let created;
    try {
      await batch(async () => {
        created = await bookmarks.create({ parentId: folder.id, title: result.title || "New folder" });
      });
    } catch {
      showErrorToast("Couldn't create that folder.");
      return;
    }
    if (folder.id === state.currentFolderId) selectResult([created.id]);
    pushUndo(`Created \u201C${getDisplayTitle(created)}\u201D`, () => removeIds([created.id]));
  }
  async function createFolderWithSelection(nodes) {
    const items = modifiable(nodes);
    if (!items.length) return;
    const parent = getNode(items[0].parentId);
    if (!canAddInto(parent)) return;
    const records = positions(items);
    const names = new Set((parent.children || []).filter(isFolder).map(getDisplayTitle));
    let title = "New folder";
    for (let counter = 2; names.has(title); counter += 1) title = `New folder ${counter}`;
    let folder;
    try {
      await batch(async () => {
        const firstIndex = Math.min(...items.filter((node) => node.parentId === parent.id).map((node) => node.index));
        folder = await bookmarks.create({ parentId: parent.id, title, index: Number.isFinite(firstIndex) ? firstIndex : void 0 });
        for (const node of items) await bookmarks.move(node.id, { parentId: folder.id });
      });
    } catch {
      showErrorToast("Couldn't create a folder with the selection.");
      return;
    }
    pushUndo(`Grouped ${plural(items.length, "item")} into a folder`, async () => {
      await restorePositions(records, [folder.id]);
      await removeIds([folder.id]);
    });
    if (parent.id !== state.currentFolderId) navigateTo(parent.id);
    setSelection([folder.id], { preview: false });
    startInlineEdit(folder.id, "title", "content");
    markInlineEditAsNew();
  }
  async function editBookmarkViaDialog(node) {
    if (!canModifyNode(node) || isFolder(node)) return;
    const result = await promptEditBookmark(node);
    if (!result) return;
    const previous = { title: node.title, url: node.url };
    const changes = { title: result.title, url: result.url };
    if (changes.title === previous.title && changes.url === previous.url) return;
    try {
      await batch(() => bookmarks.update(node.id, changes));
    } catch {
      showErrorToast("Couldn't save that bookmark.");
      return;
    }
    pushUndo(`Edited \u201C${getDisplayTitle(node)}\u201D`, () => bookmarks.update(resolveId(node.id), previous));
  }
  async function moveViaDialog(nodes) {
    const items = modifiable(nodes);
    if (!items.length) return;
    const result = await promptMove(items);
    if (!result) return;
    await moveNodes(items, result.folderId, null);
  }
  async function moveNodes(nodes, parentId, beforeId) {
    const target = getNode(parentId);
    const items = modifiable(nodes).filter((node) => !(isFolder(node) && (node.id === parentId || isDescendant(parentId, node.id))));
    if (!items.length || !canAddInto(target)) return false;
    const ids = items.map((node) => node.id);
    const before = (target.children || []).map((child) => child.id);
    const records = positions(items);
    try {
      await batch(() => moveIdsTo(ids, parentId, beforeId));
    } catch {
      showErrorToast("Move failed. Nothing was changed.");
      return false;
    }
    const after = (getNode(parentId)?.children || []).map((child) => child.id);
    if (before.join() === after.join()) return false;
    const sameParent = items.every((node) => node.parentId === parentId);
    const verb = sameParent ? "Reordered" : `Moved ${describe(items)} to \u201C${getDisplayTitle(target)}\u201D`;
    pushUndo(sameParent ? `${verb} ${describe(items)}` : verb, () => restorePositions(records));
    if (parentId === state.currentFolderId && !state.searchText) selectResult(ids);
    return true;
  }
  async function duplicateNodes(nodes) {
    const items = modifiable(nodes);
    if (!items.length) return;
    const created = [];
    try {
      await batch(async () => {
        for (const node of [...items].sort((a, b) => b.index - a.index)) {
          const parent = getNode(node.parentId);
          const names = new Set((parent?.children || []).map(getDisplayTitle));
          const copy = await createCopy(snapshot(node), node.parentId, node.index + 1, uniqueTitle(names, getDisplayTitle(node)));
          created.unshift(copy.id);
        }
      });
    } catch {
      await batch(() => removeIds(created));
      showErrorToast("Duplicate failed.");
      return;
    }
    selectResult(created);
    pushUndo(`Duplicated ${describe(items)}`, () => removeIds(created));
  }
  async function deleteNodes(nodes) {
    const items = modifiable(nodes);
    if (!items.length) return;
    const nested = items.filter(isFolder).reduce((sum, folder) => sum + countDescendants(folder), 0);
    if (nested > 0) {
      const ok = await confirmDialog({
        title: items.length === 1 ? `Delete \u201C${getDisplayTitle(items[0])}\u201D?` : `Delete ${items.length} items?`,
        message: `This also deletes ${plural(nested, "item")} inside ${items.filter(isFolder).length === 1 ? "the folder" : "these folders"}. You can undo this right after.`,
        confirmLabel: "Delete"
      });
      if (!ok) return;
    }
    const order = state.visibleItems.map((node) => node.id);
    const deletedIds = new Set(items.map((node) => node.id));
    const lastIndex = Math.max(...items.map((node) => order.indexOf(node.id)));
    const nextFocus = order.slice(lastIndex + 1).find((id) => !deletedIds.has(id)) || [...order.slice(0, lastIndex)].reverse().find((id) => !deletedIds.has(id));
    const snapshots = items.map(snapshot);
    const fallback = items[0].parentId;
    const currentWasDeleted = items.some((node) => node.id === state.currentFolderId || isDescendant(state.currentFolderId, node.id));
    try {
      await batch(async () => {
        for (const node of items) {
          if (isFolder(node)) await bookmarks.removeTree(node.id);
          else await bookmarks.remove(node.id);
        }
      });
    } catch {
      showErrorToast("Delete failed. Please try again.");
      return;
    }
    if (currentWasDeleted) navigateTo(fallback, { push: false });
    else if (nextFocus && getNode(nextFocus)) setSelection([nextFocus]);
    pushUndo(`Deleted ${describe(items)}`, async () => {
      const restored = await restoreSnapshots(snapshots, fallback);
      return () => selectResult(restored);
    });
  }
  var SORT_OPTIONS = [
    { id: "name-asc", label: "Name (A to Z)" },
    { id: "name-desc", label: "Name (Z to A)" },
    "-",
    { id: "url-asc", label: "URL (A to Z)" },
    { id: "domain-asc", label: "Domain (A to Z)" },
    "-",
    { id: "date-newest", label: "Newest first" },
    { id: "date-oldest", label: "Oldest first" },
    "-",
    { id: "folders-first", label: "Folders first" },
    { id: "bookmarks-first", label: "Bookmarks first" }
  ];
  var collator = new Intl.Collator(void 0, { sensitivity: "base", numeric: true });
  var byTitle = (a, b) => collator.compare(getDisplayTitle(a).trim(), getDisplayTitle(b).trim());
  var foldersFirst = (a, b) => isFolder(a) === isFolder(b) ? 0 : isFolder(a) ? -1 : 1;
  function comparator(type) {
    switch (type) {
      case "name-asc":
        return byTitle;
      case "name-desc":
        return (a, b) => -byTitle(a, b);
      case "url-asc":
        return (a, b) => foldersFirst(a, b) || (isFolder(a) ? byTitle(a, b) : collator.compare(a.url, b.url));
      case "domain-asc":
        return (a, b) => foldersFirst(a, b) || (isFolder(a) ? byTitle(a, b) : collator.compare(getDomain(a.url), getDomain(b.url)) || byTitle(a, b));
      case "date-newest":
        return (a, b) => (b.dateAdded || 0) - (a.dateAdded || 0);
      case "date-oldest":
        return (a, b) => (a.dateAdded || 0) - (b.dateAdded || 0);
      case "folders-first":
        return (a, b) => foldersFirst(a, b) || byTitle(a, b);
      case "bookmarks-first":
        return (a, b) => -foldersFirst(a, b) || byTitle(a, b);
      default:
        return () => 0;
    }
  }
  function canSort() {
    const folder = currentFolder();
    return !state.searchText && canAddInto(folder) && (folder.children || []).length > 1;
  }
  async function sortCurrentFolder(type) {
    const folder = currentFolder();
    if (!canSort()) return;
    const items = folder.children || [];
    const previous = items.map((node) => node.id);
    const compare = comparator(type);
    const sorted = items.map((node, index) => ({ node, index })).sort((a, b) => compare(a.node, b.node) || a.index - b.index).map((entry) => entry.node.id);
    if (sorted.join() === previous.join()) {
      showToast("Already in that order.");
      return;
    }
    try {
      await batch(() => applyOrder(folder.id, sorted));
    } catch {
      showErrorToast("Sort failed. The folder was refreshed.");
      return;
    }
    const label = SORT_OPTIONS.find((option) => option.id === type)?.label || "Sorted";
    pushUndo(`Sorted: ${label}`, async () => {
      const folderId = resolveId(folder.id);
      const live = (await bookmarks.getChildren(folderId)).map((child) => child.id);
      const restored = previous.map(resolveId).filter((id) => live.includes(id));
      await applyOrder(folderId, [...restored, ...live.filter((id) => !restored.includes(id))]);
    });
  }

  // src/dnd.js
  var DRAG_THRESHOLD = 5;
  var AUTO_EXPAND_MS = 600;
  var EDGE = 32;
  var drag = null;
  var lastDragEndedAt = 0;
  var lineEl = null;
  var highlighted = null;
  function justFinishedDrag() {
    return Date.now() - lastDragEndedAt < 80;
  }
  function isDragging() {
    return !!drag?.active;
  }
  function trackPotentialDrag(event, id, pane) {
    if (event.button !== 0 || drag) return;
    drag = {
      active: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: event.clientX,
      y: event.clientY,
      originId: id,
      pane,
      nodes: [],
      target: null,
      frame: null,
      expandTimer: null,
      expandId: null
    };
    document.addEventListener("pointermove", onPointerMove, true);
    document.addEventListener("pointerup", onPointerUp, true);
    document.addEventListener("pointercancel", cancelDrag, true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("blur", cancelDrag);
  }
  function onPointerMove(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (!drag.active) {
      if (Math.hypot(drag.x - drag.startX, drag.y - drag.startY) < DRAG_THRESHOLD) return;
      if (!activate()) {
        teardown();
        return;
      }
    }
    event.preventDefault();
    positionGhost();
    if (!drag.frame) drag.frame = requestAnimationFrame(tick);
  }
  function activate() {
    const origin = getNode(drag.originId);
    if (!canModifyNode(origin)) return false;
    let nodes;
    if (drag.pane === "content") {
      if (!state.selection.has(origin.id) || state.selectionScope !== "content") selectOnly(origin.id);
      nodes = getTopLevelNodes(getSelectedNodes().filter(canModifyNode));
    } else {
      nodes = [origin];
    }
    if (!nodes.length) return false;
    commitInlineEdit();
    closeMenu();
    drag.nodes = nodes;
    drag.ids = new Set(nodes.map((node) => node.id));
    drag.onlyBookmarks = nodes.every((node) => !isFolder(node));
    drag.active = true;
    drag.ghost = buildGhost(nodes);
    document.body.append(drag.ghost);
    document.body.classList.add("is-dragging");
    for (const node of nodes) {
      (drag.pane === "content" ? getRowElement(node.id) : getTreeRow(node.id))?.classList.add("dragging");
    }
    return true;
  }
  function buildGhost(nodes) {
    const first = nodes[0];
    return h(
      "div.drag-ghost",
      {},
      h("span.item-icon", { className: isFolder(first) ? "folder-icon" : "" }, icon(isFolder(first) ? "folder" : "bookmark")),
      h("span.drag-ghost-label", {}, getDisplayTitle(first)),
      nodes.length > 1 ? h("span.drag-ghost-count", {}, String(nodes.length)) : null
    );
  }
  function positionGhost() {
    drag.ghost.style.transform = `translate(${drag.x + 14}px, ${drag.y + 12}px)`;
  }
  function tick() {
    if (!drag?.active) return;
    drag.frame = null;
    const scrolled = autoScroll();
    updateTarget(computeTarget(drag.x, drag.y, drag));
    if (scrolled) drag.frame = requestAnimationFrame(tick);
  }
  function autoScroll() {
    for (const container of [getListElement(), getTreeElement()]) {
      const rect = container.getBoundingClientRect();
      if (drag.x < rect.left || drag.x > rect.right || drag.y < rect.top - 10 || drag.y > rect.bottom + 10) continue;
      let delta = 0;
      if (drag.y < rect.top + EDGE) delta = -Math.ceil((rect.top + EDGE - drag.y) / 3);
      else if (drag.y > rect.bottom - EDGE) delta = Math.ceil((drag.y - (rect.bottom - EDGE)) / 3);
      if (delta) {
        const before = container.scrollTop;
        container.scrollTop += delta;
        return container.scrollTop !== before;
      }
    }
    return false;
  }
  function computeTarget(x, y, context) {
    const hit = document.elementFromPoint(x, y);
    if (!hit) return null;
    const crumb = hit.closest(".crumb");
    if (crumb && !crumb.classList.contains("current")) {
      return finalize({ mode: "inside", node: getNode(crumb.dataset.id), el: crumb }, context);
    }
    const contentRow = hit.closest(".content-row");
    if (contentRow && getListElement().contains(contentRow)) {
      const node = getNode(contentRow.dataset.id);
      if (!node) return null;
      const rel = relativeY(contentRow, y);
      if (isSearchMode()) return isFolder(node) ? finalize({ mode: "inside", node, el: contentRow }, context) : null;
      let mode;
      if (isFolder(node)) mode = rel < 0.25 ? "before" : rel > 0.75 ? "after" : "inside";
      else mode = rel < 0.5 ? "before" : "after";
      return finalize({ mode, node, el: contentRow, pane: "content" }, context);
    }
    const treeRow = hit.closest(".folder-row");
    if (treeRow) {
      const node = getNode(treeRow.dataset.id);
      if (!node) return null;
      const rel = relativeY(treeRow, y);
      let mode = rel < 0.25 ? "before" : rel > 0.75 ? "after" : "inside";
      if (context.onlyBookmarks || node.parentId === ROOT_ID) mode = "inside";
      return finalize({ mode, node, el: treeRow, pane: "folders" }, context);
    }
    if (hit.closest("#contentList") && !isSearchMode()) {
      return finalize({ mode: "inside", node: getNode(state.currentFolderId), el: getListElement(), pane: "content", append: true }, context);
    }
    return null;
  }
  function relativeY(el2, y) {
    const rect = el2.getBoundingClientRect();
    return (y - rect.top) / rect.height;
  }
  function finalize(target, context) {
    const { node, mode } = target;
    if (!node) return null;
    const parent = mode === "inside" ? node : getNode(node.parentId);
    target.parentId = parent?.id;
    if (mode === "before") target.beforeId = node.id;
    else if (mode === "after") {
      const siblings = parent?.children || [];
      const index = siblings.findIndex((child) => child.id === node.id);
      target.beforeId = siblings.slice(index + 1).find((child) => !context.ids?.has(child.id))?.id ?? null;
    } else {
      target.beforeId = null;
    }
    target.valid = isValidDrop(target, parent, context);
    return target;
  }
  function isValidDrop(target, parent, context) {
    if (!canAddInto(parent) || parent.id === ROOT_ID) return false;
    if (!context.nodes) return true;
    if (context.ids.has(target.node.id) && target.mode === "inside") return false;
    for (const node of context.nodes) {
      if (isFolder(node) && (node.id === parent.id || isDescendant(parent.id, node.id))) return false;
    }
    return true;
  }
  function updateTarget(target) {
    drag.target = target;
    showIndicator(target);
    document.body.classList.toggle("drop-invalid", !!target && !target.valid);
    scheduleAutoExpand(target);
  }
  function showIndicator(target) {
    if (highlighted) highlighted.classList.remove("drop-inside");
    highlighted = null;
    if (!target || !target.valid) {
      lineEl?.remove();
      return;
    }
    if (target.mode === "inside") {
      lineEl?.remove();
      target.el.classList.add("drop-inside");
      highlighted = target.el;
      return;
    }
    const rect = target.el.getBoundingClientRect();
    let left = rect.left + 8;
    if (target.pane === "folders") {
      const title = target.el.querySelector(".folder-icon");
      if (title) left = title.getBoundingClientRect().left;
    }
    lineEl ||= h("div.drop-line");
    if (!lineEl.isConnected) document.body.append(lineEl);
    lineEl.style.left = `${left}px`;
    lineEl.style.width = `${Math.max(20, rect.right - left - 8)}px`;
    lineEl.style.top = `${(target.mode === "before" ? rect.top : rect.bottom) - 1}px`;
  }
  function scheduleAutoExpand(target) {
    const id = target?.valid && target.mode === "inside" && target.pane === "folders" ? target.node.id : null;
    if (id === drag.expandId) return;
    clearTimeout(drag.expandTimer);
    drag.expandId = id;
    if (!id || !state.collapsed.has(id)) return;
    drag.expandTimer = setTimeout(() => {
      if (!drag?.active) return;
      setCollapsed(id, false);
      for (const node of drag.nodes) getTreeRow(node.id)?.classList.add("dragging");
      updateTarget(computeTarget(drag.x, drag.y, drag));
    }, AUTO_EXPAND_MS);
  }
  async function onPointerUp(event) {
    if (!drag || event.pointerId !== drag.pointerId) return;
    const finished = drag;
    if (!finished.active) {
      teardown();
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    cancelAnimationFrame(finished.frame);
    const target = computeTarget(finished.x, finished.y, finished);
    teardown();
    lastDragEndedAt = Date.now();
    if (target?.valid) {
      await moveNodes(finished.nodes, target.parentId, target.beforeId);
    }
  }
  function onKeyDown(event) {
    if (event.key === "Escape" && drag) {
      event.preventDefault();
      event.stopPropagation();
      const wasActive = drag.active;
      cancelDrag();
      if (wasActive) lastDragEndedAt = Date.now();
    }
  }
  function cancelDrag() {
    teardown();
  }
  function teardown() {
    if (!drag) return;
    cancelAnimationFrame(drag.frame);
    clearTimeout(drag.expandTimer);
    drag.ghost?.remove();
    document.querySelectorAll(".dragging").forEach((el2) => el2.classList.remove("dragging"));
    document.body.classList.remove("is-dragging", "drop-invalid");
    showIndicator(null);
    document.removeEventListener("pointermove", onPointerMove, true);
    document.removeEventListener("pointerup", onPointerUp, true);
    document.removeEventListener("pointercancel", cancelDrag, true);
    document.removeEventListener("keydown", onKeyDown, true);
    window.removeEventListener("blur", cancelDrag);
    drag = null;
  }
  function initExternalDrops() {
    const context = { nodes: null, ids: /* @__PURE__ */ new Set(), onlyBookmarks: true };
    const zones = [getListElement(), getTreeElement(), document.getElementById("breadcrumbs")];
    const accepts = (event) => !drag && [...event.dataTransfer?.types || []].some((type) => type === "text/uri-list" || type === "text/plain");
    for (const zone of zones) {
      zone.addEventListener("dragover", (event) => {
        if (!accepts(event)) return;
        const target = computeTarget(event.clientX, event.clientY, context);
        showIndicator(target);
        if (target?.valid) {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }
      });
      zone.addEventListener("dragleave", (event) => {
        if (!zone.contains(event.relatedTarget)) showIndicator(null);
      });
      zone.addEventListener("drop", async (event) => {
        const target = computeTarget(event.clientX, event.clientY, context);
        showIndicator(null);
        if (!target?.valid) return;
        const entries = readDroppedLinks(event.dataTransfer);
        if (!entries.length) return;
        event.preventDefault();
        await createBookmarks(getNode(target.parentId), entries, target.beforeId);
      });
    }
  }
  function readDroppedLinks(dataTransfer) {
    const uriList = dataTransfer.getData("text/uri-list");
    let urls = uriList.split(/\r?\n/).map((line) => line.trim()).filter((line) => line && !line.startsWith("#"));
    if (!urls.length) urls = extractUrls(dataTransfer.getData("text/plain"));
    let title = "";
    const html = dataTransfer.getData("text/html");
    if (html && urls.length === 1) {
      const doc = new DOMParser().parseFromString(html, "text/html");
      title = doc.querySelector("a")?.textContent?.trim() || doc.body.textContent.trim();
    }
    return urls.filter((url) => extractUrls(url).length).map((url) => ({ url, title: title.slice(0, 200) }));
  }

  // src/marquee.js
  var THRESHOLD = 5;
  var EDGE2 = 28;
  var marquee = null;
  var lastFinishedAt = 0;
  function justFinishedMarquee() {
    return Date.now() - lastFinishedAt < 80;
  }
  function startMarquee(event, additive) {
    const list = getListElement();
    const rect = list.getBoundingClientRect();
    if (event.clientX > rect.left + list.clientWidth) return;
    commitInlineEdit();
    closeMenu();
    marquee = {
      pointerId: event.pointerId,
      startX: event.clientX - rect.left + list.scrollLeft,
      startY: event.clientY - rect.top + list.scrollTop,
      x: event.clientX,
      y: event.clientY,
      active: false,
      base: additive ? new Set(state.selection) : /* @__PURE__ */ new Set(),
      box: null,
      frame: null
    };
    list.setPointerCapture(event.pointerId);
    list.addEventListener("pointermove", onMove);
    list.addEventListener("pointerup", onUp);
    list.addEventListener("pointercancel", onCancel);
    document.addEventListener("keydown", onKey, true);
  }
  function onMove(event) {
    if (!marquee || event.pointerId !== marquee.pointerId) return;
    marquee.x = event.clientX;
    marquee.y = event.clientY;
    if (!marquee.active) {
      const list = getListElement();
      const rect = list.getBoundingClientRect();
      const dx = marquee.x - rect.left + list.scrollLeft - marquee.startX;
      const dy = marquee.y - rect.top + list.scrollTop - marquee.startY;
      if (Math.hypot(dx, dy) < THRESHOLD) return;
      marquee.active = true;
      marquee.box = h("div.selection-box");
      document.body.append(marquee.box);
      document.body.classList.add("is-marquee");
    }
    if (!marquee.frame) marquee.frame = requestAnimationFrame(update);
  }
  function update() {
    if (!marquee) return;
    marquee.frame = null;
    const list = getListElement();
    const rect = list.getBoundingClientRect();
    let scrolled = false;
    if (marquee.y < rect.top + EDGE2) {
      const before = list.scrollTop;
      list.scrollTop -= Math.ceil((rect.top + EDGE2 - marquee.y) / 3);
      scrolled = list.scrollTop !== before;
    } else if (marquee.y > rect.bottom - EDGE2) {
      const before = list.scrollTop;
      list.scrollTop += Math.ceil((marquee.y - (rect.bottom - EDGE2)) / 3);
      scrolled = list.scrollTop !== before;
    }
    const curX = Math.max(0, Math.min(list.clientWidth, marquee.x - rect.left)) + list.scrollLeft;
    const curY = Math.max(0, Math.min(list.clientHeight, marquee.y - rect.top)) + list.scrollTop;
    const left = Math.min(marquee.startX, curX);
    const right = Math.max(marquee.startX, curX);
    const top = Math.min(marquee.startY, curY);
    const bottom = Math.max(marquee.startY, curY);
    const visibleTop = Math.max(top, list.scrollTop);
    const visibleBottom = Math.min(bottom, list.scrollTop + list.clientHeight);
    Object.assign(marquee.box.style, {
      left: `${rect.left + left - list.scrollLeft}px`,
      top: `${rect.top + visibleTop - list.scrollTop}px`,
      width: `${right - left}px`,
      height: `${Math.max(0, visibleBottom - visibleTop)}px`
    });
    const ids = new Set(marquee.base);
    let last = null;
    for (const node of state.visibleItems) {
      const row = getRowElement(node.id);
      if (!row) continue;
      const rowTop = row.offsetTop;
      const rowBottom = rowTop + row.offsetHeight;
      if (rowBottom > top && rowTop < bottom) {
        ids.add(node.id);
        last = node.id;
      }
    }
    setSelection([...ids], { anchor: last ?? state.anchorId, focus: last ?? state.focusId, preview: false });
    if (scrolled) marquee.frame = requestAnimationFrame(update);
  }
  function onUp(event) {
    if (!marquee || event.pointerId !== marquee.pointerId) return;
    const wasActive = marquee.active;
    const additive = marquee.base.size > 0;
    if (marquee.frame) {
      cancelAnimationFrame(marquee.frame);
      update();
    }
    finish();
    if (wasActive) lastFinishedAt = Date.now();
    else if (!additive) clearSelection();
  }
  function onCancel() {
    finish();
  }
  function onKey(event) {
    if (event.key !== "Escape" || !marquee) return;
    event.preventDefault();
    event.stopPropagation();
    const base = marquee.base;
    finish();
    setSelection([...base]);
  }
  function finish() {
    if (!marquee) return;
    const list = getListElement();
    cancelAnimationFrame(marquee.frame);
    marquee.box?.remove();
    document.body.classList.remove("is-marquee");
    list.removeEventListener("pointermove", onMove);
    list.removeEventListener("pointerup", onUp);
    list.removeEventListener("pointercancel", onCancel);
    document.removeEventListener("keydown", onKey, true);
    try {
      list.releasePointerCapture(marquee.pointerId);
    } catch {
    }
    marquee = null;
  }

  // src/ai.js
  var ai = null;
  var validateTimer = null;
  function initAi() {
    $("#aiCopyPromptButton").addEventListener("click", copyPrompt);
    $("#aiApplyButton").addEventListener("click", apply);
    $("#aiImportField").addEventListener("input", () => {
      clearTimeout(validateTimer);
      $("#aiApplyButton").disabled = true;
      validateTimer = setTimeout(validate, 250);
    });
    $("#aiOrganizeDialog").addEventListener("close", () => {
      clearTimeout(validateTimer);
      if (!ai?.applying) ai = null;
    });
  }
  function exportNode(node) {
    const out = {
      id: node.id,
      type: isFolder(node) ? "folder" : "bookmark",
      title: getDisplayTitle(node),
      parentId: node.parentId || null
    };
    if (isFolder(node)) out.children = (node.children || []).map(exportNode);
    else out.url = node.url || "";
    return out;
  }
  function collectIds(items, ids = /* @__PURE__ */ new Set()) {
    for (const item of items) {
      ids.add(item.id);
      if (item.children) collectIds(item.children, ids);
    }
    return ids;
  }
  function countExport(items, counts = { folders: 0, bookmarks: 0 }) {
    for (const item of items) {
      if (item.type === "folder") {
        counts.folders += 1;
        countExport(item.children || [], counts);
      } else counts.bookmarks += 1;
    }
    return counts;
  }
  function buildPrompt(exportData) {
    return [
      "You are helping organize browser bookmarks.",
      "Return strict JSON only. Do not wrap it in markdown.",
      "Use this exact shape:",
      '{"version":1,"summary":"Short summary","foldersToCreate":[{"tempId":"folder-tech","title":"Tech","parentId":"CURRENT_FOLDER_ID_OR_EXISTING_FOLDER_ID_OR_TEMP_FOLDER_ID","index":0}],"moves":[{"id":"bookmark-or-folder-id-from-export","targetParentId":"existing-folder-id-or-temp-folder-id","index":0}],"unchanged":["bookmark-or-folder-id-from-export"]}',
      "Rules: use only original bookmark/folder IDs from the export for moves and unchanged. Do not invent bookmarks or URLs. Do not delete or rename bookmarks. Create folders only through foldersToCreate. Use CURRENT_FOLDER_ID for the current folder if needed. Preserve useful order with index values.",
      "",
      "Bookmark export to organize:",
      JSON.stringify(exportData, null, 2)
    ].join("\n");
  }
  function openAiOrganize(inputNodes, folderId = null) {
    const baseFolderId = folderId || state.currentFolderId;
    const baseFolder = getNode(baseFolderId);
    const nodes = getTopLevelNodes((inputNodes || []).filter(canModifyNode));
    if (!baseFolder || !nodes.length) {
      showToast("There's nothing here to organize yet.");
      return;
    }
    const exportData = {
      version: 1,
      currentFolderId: baseFolder.id,
      currentFolderTitle: getDisplayTitle(baseFolder),
      currentFolderPath: getNodePath(baseFolder),
      items: nodes.map(exportNode)
    };
    ai = { exportData, exportIds: collectIds(exportData.items), validation: null, tree: null, applying: false };
    const counts = countExport(exportData.items);
    $("#aiScope").textContent = `Organizing ${plural(counts.bookmarks, "bookmark")}${counts.folders ? ` and ${plural(counts.folders, "folder")}` : ""} in \u201C${exportData.currentFolderPath}\u201D.`;
    $("#aiExportStats").textContent = `${(buildPrompt(exportData).length / 1e3).toFixed(1)}k characters`;
    $("#aiPromptField").value = buildPrompt(exportData);
    $("#aiImportField").value = "";
    $("#aiApplyButton").disabled = true;
    setMessage("");
    renderEmpty();
    $("#aiOrganizeDialog").showModal();
    $("#aiCopyPromptButton").focus();
  }
  async function copyPrompt() {
    const button = $("#aiCopyPromptButton");
    try {
      await navigator.clipboard.writeText($("#aiPromptField").value);
      const label = button.querySelector("span");
      label.textContent = "Copied!";
      setTimeout(() => {
        label.textContent = "Copy prompt";
      }, 1500);
      $("#aiImportField").focus();
    } catch {
      showErrorToast("Couldn't copy. Open \u201CShow prompt\u201D and copy it manually.");
    }
  }
  function extractJson(input) {
    const trimmed = String(input || "").trim();
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    const candidate = fenced ? fenced[1].trim() : trimmed;
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    return start >= 0 && end > start ? candidate.slice(start, end + 1) : candidate;
  }
  function unwrap(parsed) {
    const candidates = [parsed, parsed?.result, parsed?.organization, parsed?.proposal, parsed?.data];
    return candidates.find((c) => c && typeof c === "object" && !Array.isArray(c) && (Array.isArray(c.moves) || Array.isArray(c.foldersToCreate))) || parsed;
  }
  function setMessage(text, tone = "") {
    const el2 = $("#aiValidationMessage");
    el2.replaceChildren();
    el2.className = `ai-validation-message${tone ? ` is-${tone}` : ""}`;
    if (!text) return;
    if (tone) el2.append(icon(tone === "error" ? "triangle-alert" : "check"));
    el2.append(text);
  }
  function isExistingFolder(id) {
    return isFolder(getNode(id)) && id !== "0";
  }
  function validate() {
    if (!ai) return;
    ai.validation = null;
    const raw = $("#aiImportField").value;
    if (!raw.trim()) {
      setMessage("");
      renderEmpty();
      return;
    }
    let parsed;
    try {
      parsed = unwrap(JSON.parse(extractJson(raw)));
    } catch {
      return showErrors(["The reply isn't valid JSON yet. Make sure you copied the whole thing."]);
    }
    if (parsed?.items && parsed?.currentFolderId && !parsed.moves) {
      return showErrors(["This looks like the export itself, not the AI's reply. Paste the JSON the assistant sent back."]);
    }
    const errors = [];
    const warnings = [];
    const currentId = ai.exportData.currentFolderId;
    const normalize = (id) => typeof id === "string" && id.startsWith("CURRENT_FOLDER_ID") ? currentId : id;
    const folders = Array.isArray(parsed.foldersToCreate) ? parsed.foldersToCreate : [];
    const moves = Array.isArray(parsed.moves) ? parsed.moves : null;
    const unchanged = Array.isArray(parsed.unchanged) ? parsed.unchanged : [];
    if (!moves) errors.push("The reply needs a \u201Cmoves\u201D list.");
    if (errors.length) return showErrors(errors);
    const tempIds = /* @__PURE__ */ new Set();
    for (const folder of folders) {
      if (!folder.tempId || typeof folder.tempId !== "string") errors.push("Every new folder needs a tempId.");
      else if (tempIds.has(folder.tempId)) errors.push(`Duplicate new folder ID: ${folder.tempId}`);
      else tempIds.add(folder.tempId);
      if (!folder.title || typeof folder.title !== "string") errors.push(`New folder ${folder.tempId || ""} needs a title.`);
    }
    const parentOf = /* @__PURE__ */ new Map();
    for (const folder of folders) {
      const parentId = normalize(folder.parentId || currentId);
      if (!isExistingFolder(parentId) && !tempIds.has(parentId)) errors.push(`New folder \u201C${folder.title}\u201D has an unknown parent folder.`);
      parentOf.set(folder.tempId, parentId);
    }
    for (const tempId of tempIds) {
      const seen = /* @__PURE__ */ new Set([tempId]);
      let cursor = parentOf.get(tempId);
      while (tempIds.has(cursor)) {
        if (seen.has(cursor)) {
          errors.push(`New folders form a loop at \u201C${tempId}\u201D.`);
          break;
        }
        seen.add(cursor);
        cursor = parentOf.get(cursor);
      }
    }
    const existingAncestor = (tempId) => {
      let cursor = parentOf.get(tempId);
      const seen = /* @__PURE__ */ new Set();
      while (tempIds.has(cursor) && !seen.has(cursor)) {
        seen.add(cursor);
        cursor = parentOf.get(cursor);
      }
      return cursor;
    };
    const moveIds = /* @__PURE__ */ new Set();
    const cleanMoves = [];
    for (const move of moves) {
      const node = getNode(move.id);
      const target = normalize(move.targetParentId);
      if (!move.id || !ai.exportIds.has(move.id) || !node) {
        errors.push(`A move refers to an unknown item: ${move.id || "(blank)"}`);
        continue;
      }
      if (moveIds.has(move.id)) {
        warnings.push(`\u201C${getDisplayTitle(node)}\u201D was moved twice; using the first.`);
        continue;
      }
      moveIds.add(move.id);
      if (!isExistingFolder(target) && !tempIds.has(target)) {
        errors.push(`\u201C${getDisplayTitle(node)}\u201D is moved to an unknown folder.`);
        continue;
      }
      if (isFolder(node)) {
        const real = tempIds.has(target) ? existingAncestor(target) : target;
        if (real === node.id || isDescendant(real, node.id)) {
          errors.push(`Folder \u201C${getDisplayTitle(node)}\u201D can't be moved inside itself.`);
          continue;
        }
      }
      cleanMoves.push({ id: move.id, targetParentId: target, index: Number.isInteger(move.index) ? move.index : void 0 });
    }
    if (errors.length) return showErrors(errors);
    ai.validation = {
      summary: typeof parsed.summary === "string" ? parsed.summary : "",
      folders: folders.map((folder) => ({ tempId: folder.tempId, title: folder.title.trim(), parentId: parentOf.get(folder.tempId), index: Number.isInteger(folder.index) ? folder.index : void 0 })),
      moves: cleanMoves,
      unchanged
    };
    ai.tree = buildPreviewTree(ai.validation);
    setMessage(warnings.length ? `Looks good, with ${plural(warnings.length, "warning")}: ${warnings[0]}` : "Looks good. Review the changes, then apply.", "success");
    renderPreview();
  }
  function showErrors(errors) {
    ai.validation = null;
    ai.tree = null;
    $("#aiApplyButton").disabled = true;
    setMessage(errors[0], "error");
    const output = $("#aiPreviewOutput");
    output.replaceChildren(h("div.ai-preview-error", {}, "The reply can't be applied:", h("ul", {}, errors.slice(0, 12).map((error) => h("li", {}, error)))));
  }
  function previewNode(source) {
    return {
      id: source.id,
      type: source.type,
      title: source.title,
      url: source.url || "",
      children: (source.children || []).map(previewNode),
      status: "unchanged",
      checked: false,
      expanded: true
    };
  }
  function buildPreviewTree(validation) {
    const exportData = ai.exportData;
    const root = { id: exportData.currentFolderId, type: "folder", title: exportData.currentFolderTitle, children: exportData.items.map(previewNode), status: "root", expanded: true };
    const map = /* @__PURE__ */ new Map();
    const index = (node) => {
      map.set(node.id, node);
      node.children?.forEach((child) => {
        child.parent = node;
        index(child);
      });
    };
    index(root);
    const parentNode = (id) => {
      if (map.has(id)) return map.get(id);
      const placeholder = { id, type: "folder", title: getDisplayTitle(getNode(id)), children: [], status: "target", expanded: true, parent: root };
      map.set(id, placeholder);
      root.children.push(placeholder);
      return placeholder;
    };
    const insert = (parent, child, position) => {
      child.parent = parent;
      const at = Number.isInteger(position) ? Math.max(0, Math.min(position, parent.children.length)) : parent.children.length;
      parent.children.splice(at, 0, child);
    };
    for (const folder of validation.folders) {
      map.set(folder.tempId, { id: folder.tempId, type: "folder", title: folder.title, children: [], status: "new", checked: true, expanded: true, spec: folder });
    }
    for (const folder of validation.folders) insert(parentNode(folder.parentId), map.get(folder.tempId), folder.index);
    for (const move of validation.moves) {
      const node = map.get(move.id);
      if (!node) continue;
      if (node.parent) node.parent.children = node.parent.children.filter((child) => child !== node);
      node.status = "moved";
      node.checked = true;
      node.spec = move;
      insert(parentNode(move.targetParentId), node, move.index);
    }
    return root;
  }
  function actionable(node) {
    return node.status === "new" || node.status === "moved";
  }
  function subtreeActionable(node) {
    return (node.children || []).flatMap((child) => [...actionable(child) ? [child] : [], ...subtreeActionable(child)]);
  }
  function computePlan() {
    const tempMap = new Map(ai.validation.folders.map((folder) => [folder.tempId, folder]));
    const moves = [];
    const needed = /* @__PURE__ */ new Set();
    const required = /* @__PURE__ */ new Set();
    const walk = (node) => {
      if (node.status === "moved" && node.checked) {
        moves.push(node.spec);
        let cursor = node.spec.targetParentId;
        while (tempMap.has(cursor)) {
          needed.add(cursor);
          required.add(cursor);
          cursor = tempMap.get(cursor).parentId;
        }
      }
      if (node.status === "new" && node.checked) {
        needed.add(node.id);
        let cursor = node.spec.parentId;
        while (tempMap.has(cursor)) {
          needed.add(cursor);
          required.add(cursor);
          cursor = tempMap.get(cursor).parentId;
        }
      }
      node.children?.forEach(walk);
    };
    walk(ai.tree);
    const folders = ai.validation.folders.filter((folder) => needed.has(folder.tempId));
    return { folders, moves, required, total: ai.validation.folders.length + ai.validation.moves.length };
  }
  function renderEmpty() {
    $("#aiPreviewOutput").replaceChildren(h("div.ai-preview-empty", {}, icon("list-tree"), h("div", {}, "Paste the AI's reply to see the proposed changes here.")));
  }
  function renderPreview() {
    const plan = computePlan();
    const selected = plan.folders.length + plan.moves.length;
    $("#aiApplyButton").disabled = selected === 0;
    $("#aiApplyButton").textContent = selected ? `Apply ${plural(selected, "change")}` : "Apply changes";
    const setAll = (checked) => {
      const walk = (node) => {
        if (actionable(node)) node.checked = checked;
        node.children?.forEach(walk);
      };
      walk(ai.tree);
      renderPreview();
    };
    const counts = h(
      "div.ai-preview-counts",
      {},
      h("span", {}, `${selected} of ${plan.total} changes selected \xB7 ${plural(plan.folders.length, "new folder")} \xB7 ${plural(plan.moves.length, "move")}`),
      h("button.link-button", { type: "button", onclick: () => setAll(true) }, "All"),
      h("button.link-button", { type: "button", onclick: () => setAll(false) }, "None")
    );
    const children = [];
    if (ai.validation.summary) children.push(h("p.ai-preview-summary", {}, ai.validation.summary));
    children.push(counts, renderRow(ai.tree, 0, plan));
    const output = $("#aiPreviewOutput");
    const scroll = output.scrollTop;
    output.replaceChildren(...children);
    output.scrollTop = scroll;
  }
  function renderRow(node, depth, plan) {
    const wrapper = h("div");
    const hasChildren = node.type === "folder" && node.children.length > 0;
    const toggle = hasChildren ? h("button.ai-preview-toggle", {
      type: "button",
      "aria-expanded": String(node.expanded),
      onclick: () => {
        node.expanded = !node.expanded;
        renderPreview();
      }
    }, icon("chevron-right")) : h("span.ai-preview-toggle-spacer");
    const descendants = subtreeActionable(node);
    const selfActionable = actionable(node);
    const checkbox = h("input.ai-preview-checkbox", { type: "checkbox" });
    const group = selfActionable ? [node, ...node.status === "new" ? descendants : []] : descendants;
    if (!group.length) checkbox.disabled = true;
    const checkedCount = group.filter((item) => item.checked).length;
    checkbox.checked = group.length > 0 && checkedCount === group.length;
    checkbox.indeterminate = checkedCount > 0 && checkedCount < group.length;
    checkbox.setAttribute("aria-label", `Approve ${node.title}`);
    checkbox.addEventListener("change", () => {
      const value = checkbox.checked;
      for (const item of group) item.checked = value;
      renderPreview();
    });
    const iconEl = node.type === "folder" ? h("span.item-icon.folder-icon", {}, icon("folder")) : h("span.item-icon.bookmark-icon", {}, faviconUrl(node.url) ? h("img", { src: faviconUrl(node.url), alt: "" }) : null, icon("globe"));
    const badges = h("span.ai-preview-badges");
    if (node.status === "new") badges.append(h("span.badge.badge-new", {}, "New folder"));
    if (node.status === "moved") badges.append(h("span.badge.badge-move", { className: node.checked ? "" : "badge-skipped" }, node.checked ? "Move" : "Skipped"));
    if (node.status === "new" && !node.checked && plan.required.has(node.id)) badges.append(h("span.badge.badge-required", {}, "Required"));
    if (node.status === "target") badges.append(h("span.badge", {}, "Existing folder"));
    const row = h("div.ai-preview-row", {
      style: { "--depth": depth },
      className: node.status === "unchanged" ? "is-muted" : ""
    }, toggle, checkbox, iconEl, h("span.ai-preview-title", { title: node.url || node.title }, node.title), badges);
    wrapper.append(row);
    if (hasChildren && node.expanded) {
      for (const child of node.children) wrapper.append(renderRow(child, depth + 1, plan));
    }
    return wrapper;
  }
  async function apply() {
    if (!ai?.validation || ai.applying) return;
    const plan = computePlan();
    if (!plan.folders.length && !plan.moves.length) return;
    ai.applying = true;
    $("#aiApplyButton").disabled = true;
    const records = plan.moves.map((move) => getNode(move.id)).filter(Boolean).map((node) => ({ id: node.id, parentId: node.parentId, index: node.index }));
    const tempToReal = /* @__PURE__ */ new Map();
    const created = [];
    const baseFolderId = ai.exportData.currentFolderId;
    try {
      await batch(async () => {
        const pending2 = [...plan.folders];
        while (pending2.length) {
          const next = pending2.findIndex((folder2) => !pending2.some((other) => other.tempId === folder2.parentId));
          if (next === -1) throw new Error("Unresolvable folder order");
          const [folder] = pending2.splice(next, 1);
          const parentId = tempToReal.get(folder.parentId) || folder.parentId;
          const data = { parentId, title: folder.title };
          if (typeof folder.index === "number") {
            const count = (await bookmarks.getChildren(parentId)).length;
            data.index = Math.min(folder.index, count);
          }
          const node = await bookmarks.create(data);
          tempToReal.set(folder.tempId, node.id);
          created.push(node.id);
        }
        for (const move of plan.moves) {
          const parentId = tempToReal.get(move.targetParentId) || move.targetParentId;
          const data = { parentId };
          if (typeof move.index === "number") {
            const count = (await bookmarks.getChildren(parentId)).length;
            data.index = Math.min(move.index, count);
          }
          await bookmarks.move(move.id, data);
        }
      });
    } catch {
      ai.applying = false;
      showErrorToast("AI organize stopped partway. Use Undo to revert what was applied.");
      pushUndo("AI organize (partial)", async () => {
        await restorePositions(records, created);
        await removeEmpty(created);
      }, { toast: false });
      $("#aiOrganizeDialog").close();
      return;
    }
    ai.applying = false;
    $("#aiOrganizeDialog").close();
    navigateTo(baseFolderId, { push: false });
    pushUndo(`AI organize: ${plural(created.length, "folder")} created, ${plural(plan.moves.length, "item")} moved`, async () => {
      await restorePositions(records, created);
      await removeEmpty(created);
    });
  }
  async function removeEmpty(ids) {
    for (const id of [...ids].reverse()) {
      try {
        const children = await bookmarks.getChildren(id);
        if (!children.length) await removeIds([id]);
      } catch {
      }
    }
  }

  // src/contextmenus.js
  function openItems(urls, { single = null } = {}) {
    const count = urls.length;
    const many = count > 1;
    return [
      single ? { label: "Open in new tab", icon: "external-link", shortcut: "open", action: () => openNode(single) } : { label: many ? `Open all (${count}) in new tabs` : "Open in new tab", icon: "external-link", disabled: !count, action: () => openUrls(urls, "tab") },
      { label: many ? "Open all in new window" : "Open in new window", icon: "app-window", disabled: !count, action: () => openUrls(urls, "window") },
      { label: many ? "Open all in incognito window" : "Open in incognito window", disabled: !count, action: () => openUrls(urls, "incognito") }
    ];
  }
  function editItems(nodes) {
    const pasteTarget = getPasteTarget();
    const modifiable2 = nodes.some(canModifyNode);
    return [
      { label: "Cut", icon: "scissors", shortcut: "cut", disabled: !modifiable2, action: () => cutNodes(nodes) },
      { label: "Copy", icon: "copy", shortcut: "copy", disabled: !nodes.length, action: () => copyNodes(nodes) },
      { label: "Paste", icon: "clipboard-paste", shortcut: "paste", disabled: !canPasteInto(pasteTarget), action: () => pasteInto(pasteTarget) },
      { label: "Duplicate", icon: "copy-plus", shortcut: "duplicate", disabled: !modifiable2, action: () => duplicateNodes(nodes) }
    ];
  }
  function getItemMenu(node) {
    const nodes = state.selection.has(node.id) ? getSelectedNodes() : [node];
    const single = nodes.length === 1 ? nodes[0] : null;
    const urls = collectUrls(nodes);
    const bookmarksOnly = nodes.filter((item) => !isFolder(item));
    const items = [];
    if (single && isFolder(single)) {
      items.push({ label: "Open folder", icon: "folder-open", action: () => navigateTo(single.id, { focusList: true }) });
      items.push(...openItems(urls).map((item) => ({ ...item, label: item.label.replace("Open in new tab", "Open all in new tabs") })));
    } else {
      items.push(...openItems(urls, { single: single && !isFolder(single) ? single : null }));
    }
    if (isSearchMode() && single) {
      items.push({ label: "Show in folder", icon: "folder-input", action: () => showInFolder(single) });
    }
    items.push("-", ...editItems(nodes), "-");
    if (single) {
      items.push({ label: "Rename", icon: "pencil", shortcut: "rename", disabled: !canModifyNode(single), action: () => startInlineEdit(single.id, "title", "content") });
      if (!isFolder(single)) {
        items.push({ label: "Edit URL", disabled: !canModifyNode(single), action: () => startInlineEdit(single.id, "url", "content") });
        items.push({ label: "Edit\u2026", disabled: !canModifyNode(single), action: () => editBookmarkViaDialog(single) });
      }
    }
    if (urls.length) items.push({ label: urls.length > 1 ? "Copy link addresses" : "Copy link address", icon: "link", action: () => copyLinkAddresses(nodes) });
    items.push({ label: "Move to\u2026", icon: "folder-input", disabled: !nodes.some(canModifyNode), action: () => moveViaDialog(nodes) });
    items.push("-");
    if (single && isFolder(single)) {
      items.push({ label: "New folder inside", icon: "folder-plus", disabled: !canAddInto(single), action: () => createFolderIn(single) });
    }
    if (bookmarksOnly.length && !isSearchMode()) {
      items.push({ label: "Create folder with selection", icon: "folder-plus", action: () => createFolderWithSelection(nodes) });
    }
    items.push({ label: single && isFolder(single) ? "AI organize folder" : "AI organize selection", icon: "sparkles", disabled: !nodes.some(canModifyNode), action: () => openAiOrganize(single && isFolder(single) ? single.children || [] : nodes, single && isFolder(single) ? single.id : null) });
    items.push("-", { label: "Delete", icon: "trash-2", shortcut: "delete", danger: true, disabled: !nodes.some(canModifyNode), action: () => deleteNodes(nodes) });
    return items;
  }
  function getTreeMenu(folder) {
    const urls = collectUrls([folder]);
    const modifiable2 = canModifyNode(folder);
    return [
      { label: "Open folder", icon: "folder-open", action: () => navigateTo(folder.id, { focusList: true }) },
      ...openItems(urls).map((item) => ({ ...item, label: item.label.replace("Open in new tab", "Open all in new tabs") })),
      "-",
      { label: "New folder inside", icon: "folder-plus", disabled: !canAddInto(folder), action: () => createFolderIn(folder) },
      { label: "Add bookmark here\u2026", icon: "bookmark-plus", disabled: !canAddInto(folder), action: () => addBookmarkViaDialog(folder) },
      "-",
      { label: "Cut", icon: "scissors", shortcut: "cut", disabled: !modifiable2, action: () => cutNodes([folder]) },
      { label: "Copy", icon: "copy", shortcut: "copy", disabled: !modifiable2, action: () => copyNodes([folder]) },
      { label: "Paste", icon: "clipboard-paste", shortcut: "paste", disabled: !canPasteInto(folder), action: () => pasteInto(folder) },
      { label: "Duplicate", icon: "copy-plus", disabled: !modifiable2, action: () => duplicateNodes([folder]) },
      "-",
      { label: "Rename", icon: "pencil", shortcut: "rename", disabled: !modifiable2, action: () => startInlineEdit(folder.id, "title", "folders") },
      { label: "Move to\u2026", icon: "folder-input", disabled: !modifiable2, action: () => moveViaDialog([folder]) },
      { label: "AI organize folder", icon: "sparkles", disabled: !(folder.children || []).length, action: () => openAiOrganize(folder.children || [], folder.id) },
      "-",
      { label: "Delete", icon: "trash-2", shortcut: "delete", danger: true, disabled: !modifiable2, action: () => deleteNodes([folder]) }
    ];
  }
  function getBlankMenu() {
    const folder = currentFolder();
    const search = isSearchMode();
    return [
      { label: "New folder", icon: "folder-plus", disabled: search || !canAddInto(folder), action: () => createFolderIn(folder) },
      { label: "Add bookmark\u2026", icon: "bookmark-plus", disabled: search || !canAddInto(folder), action: () => addBookmarkViaDialog(folder) },
      "-",
      { label: "Paste", icon: "clipboard-paste", shortcut: "paste", disabled: search || !canPasteInto(folder), action: () => pasteInto(folder) },
      { label: "Select all", icon: "square-mouse-pointer", shortcut: "selectAll", disabled: !state.visibleItems.length, action: () => selectAll() },
      "-",
      { label: "Open all in new tabs", icon: "external-link", disabled: !collectUrls(state.visibleItems).length, action: () => openUrls(collectUrls(state.visibleItems.filter((node) => !isFolder(node))), "tab") },
      "-",
      { heading: "Sort this folder" },
      ...getSortItems(),
      "-",
      { label: "AI organize this folder", icon: "sparkles", disabled: search || !(folder?.children || []).length, action: () => openAiOrganize(folder.children || [], folder.id) }
    ];
  }
  function getSortItems() {
    const disabled = !canSort();
    return SORT_OPTIONS.map((option) => option === "-" ? "-" : { label: option.label, disabled, action: () => sortCurrentFolder(option.id) });
  }
  function getOrganizeMenu() {
    const nodes = getSelectedNodes();
    const single = nodes.length === 1 ? nodes[0] : null;
    const folder = currentFolder();
    const search = isSearchMode();
    const pasteTarget = getPasteTarget();
    return [
      { label: "Add bookmark\u2026", icon: "bookmark-plus", disabled: search || !canAddInto(folder), action: () => addBookmarkViaDialog(folder) },
      { label: "Add folder\u2026", icon: "folder-plus", disabled: search || !canAddInto(folder), action: () => addFolderViaDialog(folder) },
      "-",
      { label: "Rename", icon: "pencil", shortcut: "rename", disabled: !single || !canModifyNode(single), action: () => startInlineEdit(single.id, "title", "content") },
      { label: "Edit bookmark\u2026", disabled: !single || isFolder(single) || !canModifyNode(single), action: () => editBookmarkViaDialog(single) },
      { label: "Cut", icon: "scissors", shortcut: "cut", disabled: !nodes.some(canModifyNode), action: () => cutNodes(nodes) },
      { label: "Copy", icon: "copy", shortcut: "copy", disabled: !nodes.length, action: () => copyNodes(nodes) },
      { label: "Paste", icon: "clipboard-paste", shortcut: "paste", disabled: !canPasteInto(pasteTarget), action: () => pasteInto(pasteTarget) },
      { label: "Duplicate", icon: "copy-plus", shortcut: "duplicate", disabled: !nodes.some(canModifyNode), action: () => duplicateNodes(nodes) },
      { label: "Move selected to\u2026", icon: "folder-input", disabled: !nodes.some(canModifyNode), action: () => moveViaDialog(nodes) },
      { label: "Create folder with selection", disabled: search || !nodes.some(canModifyNode), action: () => createFolderWithSelection(nodes) },
      "-",
      { label: "Select all", icon: "square-mouse-pointer", shortcut: "selectAll", disabled: !state.visibleItems.length, action: () => selectAll() },
      "-",
      { label: nodes.length > 1 ? `Delete ${nodes.length} items` : "Delete", icon: "trash-2", shortcut: "delete", danger: true, disabled: !nodes.some(canModifyNode), action: () => deleteNodes(nodes) }
    ];
  }
  function getFoldersMenu() {
    const folder = currentFolder();
    const modifiable2 = canModifyNode(folder);
    return [
      { label: "New folder", icon: "folder-plus", disabled: !canAddInto(folder), action: () => createFolderIn(folder) },
      { label: "Add bookmark\u2026", icon: "bookmark-plus", disabled: !canAddInto(folder), action: () => addBookmarkViaDialog(folder) },
      "-",
      { label: "Rename current folder", icon: "pencil", disabled: !modifiable2, action: () => startInlineEdit(folder.id, "title", "folders") },
      { label: "Move current folder to\u2026", icon: "folder-input", disabled: !modifiable2, action: () => moveViaDialog([folder]) },
      { label: "Delete current folder", icon: "trash-2", danger: true, disabled: !modifiable2, action: () => deleteNodes([folder]) },
      "-",
      { label: "Expand all", action: () => expandAll(true) },
      { label: "Collapse all", action: () => expandAll(false) }
    ];
  }
  function expandAll(expand) {
    state.collapsed = expand ? /* @__PURE__ */ new Set() : new Set(state.folders.filter((folder) => hasSubfolders(folder) && folder.id !== ROOT_ID).map((folder) => folder.id));
    persistCollapsed();
    renderTree();
  }

  // src/interactions.js
  var deferredSelectId = null;
  var keyboardMenu = false;
  function anyDialogOpen() {
    return !!document.querySelector("dialog[open]");
  }
  function bindList() {
    const list = getListElement();
    list.addEventListener("pointerdown", (event) => {
      if (event.target.closest(".inline-edit")) return;
      if (event.button === 1) {
        event.preventDefault();
        return;
      }
      if (event.button !== 0) return;
      const row = event.target.closest(".content-row");
      const toggle = isPrimaryModifier(event);
      if (!row) {
        startMarquee(event, toggle || event.shiftKey);
        return;
      }
      const id = row.dataset.id;
      const soleSelected = state.selectionScope === "content" && state.selection.size === 1 && state.selection.has(id);
      deferredSelectId = null;
      if (toggle) toggleSelected(id);
      else if (event.shiftKey) selectRangeTo(id);
      else if (state.selectionScope === "content" && state.selection.has(id) && state.selection.size > 1) deferredSelectId = id;
      else if (!soleSelected) selectOnly(id);
      else {
        state.focusId = id;
        updateSelectionClasses();
      }
      if (!toggle && !event.shiftKey) trackPotentialDrag(event, id, "content");
    });
    list.addEventListener("pointerup", (event) => {
      if (event.button !== 0) return;
      if (justFinishedDrag() || justFinishedMarquee()) {
        deferredSelectId = null;
        return;
      }
      if (deferredSelectId) {
        selectOnly(deferredSelectId);
        deferredSelectId = null;
      }
    });
    list.addEventListener("dblclick", (event) => {
      const row = event.target.closest(".content-row");
      if (!row || event.target.closest(".inline-edit") || event.shiftKey || isPrimaryModifier(event)) return;
      const node = getNode(row.dataset.id);
      const field = event.target.closest("[data-field]")?.dataset.field;
      if (field && canModifyNode(node)) {
        window.getSelection()?.removeAllRanges();
        startInlineEdit(node.id, field, "content");
        return;
      }
      openNode(node);
    });
    list.addEventListener("auxclick", (event) => {
      if (event.button !== 1) return;
      const node = getNode(event.target.closest(".content-row")?.dataset.id);
      if (!node) return;
      event.preventDefault();
      if (isFolder(node)) navigateTo(node.id);
      else openNode(node, { background: true });
    });
    list.addEventListener("contextmenu", (event) => {
      if (event.target.closest(".inline-edit")) return;
      const fromKeyboard = keyboardMenu;
      keyboardMenu = false;
      const row = fromKeyboard ? null : event.target.closest(".content-row");
      if (row) {
        const id = row.dataset.id;
        if (!(state.selectionScope === "content" && state.selection.has(id))) selectOnly(id);
        openContextMenu(event, getItemMenu(getNode(id)));
        return;
      }
      const focused = getNode(state.focusId);
      if (fromKeyboard && focused && state.selection.size) {
        openContextMenu(event, getItemMenu(focused), { keyboard: true });
        return;
      }
      openContextMenu(event, getBlankMenu(), { keyboard: fromKeyboard });
    });
    list.addEventListener("keydown", handleListKeydown);
    list.addEventListener("focus", () => {
      if (state.selectionScope !== "content") {
        state.selectionScope = "content";
        updateSelectionClasses();
      }
    });
  }
  function handleListKeydown(event) {
    if (isTextField(event.target)) return;
    const extend = event.shiftKey;
    const ctrlOnly = isPrimaryModifier(event) && !event.shiftKey;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp":
        if (event.altKey) return;
        event.preventDefault();
        moveFocus(event.key === "ArrowDown" ? 1 : -1, { extend, toggle: ctrlOnly });
        return;
      case "Home":
      case "End":
        event.preventDefault();
        moveFocus(event.key === "Home" ? "first" : "last", { extend });
        return;
      case "PageDown":
      case "PageUp":
        event.preventDefault();
        moveFocus((event.key === "PageDown" ? 1 : -1) * pageSize(), { extend });
        return;
      case " ":
        if (ctrlOnly && state.focusId) {
          event.preventDefault();
          toggleSelected(state.focusId);
        }
        return;
      case "Enter": {
        const nodes = getSelectedNodes();
        if (!nodes.length) return;
        event.preventDefault();
        if (event.shiftKey && nodes.length === 1 && !isFolder(nodes[0])) openNode(nodes[0], { background: true });
        else openSelection(nodes);
        return;
      }
      case "Backspace":
        if (!isMac() && !event.ctrlKey && !event.altKey) {
          event.preventDefault();
          goUp();
        }
        return;
      case "Escape":
        if (state.selection.size) {
          event.preventDefault();
          clearSelection();
        }
        return;
      case "ArrowLeft":
        if (!event.altKey && !event.ctrlKey && !event.metaKey) {
          event.preventDefault();
          getTreeElement().focus();
        }
        return;
      default:
        break;
    }
    if (matches.selectAll(event)) {
      event.preventDefault();
      selectAll();
      return;
    }
    if (matches.rename(event)) {
      const [node] = getSelectedNodes();
      if (node && state.selection.size === 1) {
        event.preventDefault();
        startInlineEdit(node.id, "title", "content");
      }
      return;
    }
    if (matches.delete(event)) {
      const nodes = getSelectedNodes();
      if (nodes.length) {
        event.preventDefault();
        deleteNodes(nodes);
      }
      return;
    }
    if (matches.copy(event)) {
      const nodes = getSelectedNodes();
      if (nodes.length) {
        event.preventDefault();
        copyNodes(nodes);
      }
      return;
    }
    if (matches.cut(event)) {
      const nodes = getSelectedNodes().filter(canModifyNode);
      if (nodes.length) {
        event.preventDefault();
        cutNodes(nodes);
      }
      return;
    }
    if (matches.duplicate(event)) {
      const nodes = getSelectedNodes().filter(canModifyNode);
      event.preventDefault();
      if (nodes.length) duplicateNodes(nodes);
      return;
    }
    if (event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== " ") {
      typeAhead(event.key);
    }
  }
  var lastTreeKeyNavAt = 0;
  function bindTree() {
    const tree = getTreeElement();
    tree.addEventListener("pointerdown", (event) => {
      if (event.target.closest(".inline-edit")) return;
      const row = event.target.closest(".folder-row");
      if (!row || event.button !== 0) return;
      const id = row.dataset.id;
      if (event.target.closest(".twisty.expandable")) {
        event.preventDefault();
        setCollapsed(id, !state.collapsed.has(id));
        return;
      }
      trackPotentialDrag(event, id, "folders");
    });
    tree.addEventListener("click", (event) => {
      const row = event.target.closest(".folder-row");
      if (!row || justFinishedDrag() || event.target.closest(".inline-edit, .twisty.expandable")) return;
      navigateTo(row.dataset.id);
    });
    tree.addEventListener("dblclick", (event) => {
      const row = event.target.closest(".folder-row");
      if (!row || event.target.closest(".twisty, .inline-edit")) return;
      const folder = getNode(row.dataset.id);
      if (event.target.closest("[data-field]") && canModifyNode(folder)) {
        window.getSelection()?.removeAllRanges();
        startInlineEdit(folder.id, "title", "folders");
        return;
      }
      if (hasSubfolders(folder)) setCollapsed(folder.id, !state.collapsed.has(folder.id));
    });
    tree.addEventListener("contextmenu", (event) => {
      if (event.target.closest(".inline-edit")) return;
      const fromKeyboard = keyboardMenu;
      keyboardMenu = false;
      const row = fromKeyboard ? getTreeRow(state.currentFolderId) : event.target.closest(".folder-row");
      const folder = getNode(row?.dataset.id);
      if (!folder) {
        event.preventDefault();
        return;
      }
      state.treeFocusId = folder.id;
      updateTreeClasses();
      openContextMenu(event, getTreeMenu(folder), {
        keyboard: fromKeyboard,
        onClose: () => {
          state.treeFocusId = null;
          updateTreeClasses();
        }
      });
    });
    tree.addEventListener("keydown", handleTreeKeydown);
    tree.addEventListener("focus", () => {
      scrollTreeRowIntoView(state.currentFolderId);
    });
  }
  function treeNavigate(id) {
    const push = Date.now() - lastTreeKeyNavAt > 1200;
    lastTreeKeyNavAt = Date.now();
    navigateTo(id, { push });
    scrollTreeRowIntoView(id);
  }
  function handleTreeKeydown(event) {
    if (isTextField(event.target)) return;
    const visible = getVisibleFolders().map((entry) => entry.folder);
    const index = visible.findIndex((folder2) => folder2.id === state.currentFolderId);
    const folder = getNode(state.currentFolderId);
    switch (event.key) {
      case "ArrowDown":
      case "ArrowUp": {
        if (event.altKey) return;
        event.preventDefault();
        const next = visible[Math.max(0, Math.min(visible.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)))];
        if (next) treeNavigate(next.id);
        return;
      }
      case "Home":
      case "End": {
        event.preventDefault();
        const next = event.key === "Home" ? visible[0] : visible[visible.length - 1];
        if (next) treeNavigate(next.id);
        return;
      }
      case "ArrowRight":
        event.preventDefault();
        if (hasSubfolders(folder)) {
          if (state.collapsed.has(folder.id)) setCollapsed(folder.id, false);
          else treeNavigate(folder.children.find(isFolder).id);
        } else {
          getListElement().focus();
        }
        return;
      case "ArrowLeft":
        event.preventDefault();
        if (hasSubfolders(folder) && !state.collapsed.has(folder.id)) setCollapsed(folder.id, true);
        else if (folder?.parentId && folder.parentId !== ROOT_ID) treeNavigate(folder.parentId);
        return;
      case "Enter":
        event.preventDefault();
        getListElement().focus();
        if (!state.selection.size) moveFocus("first");
        return;
      default:
        break;
    }
    if (matches.rename(event)) {
      event.preventDefault();
      startInlineEdit(folder.id, "title", "folders");
    } else if (matches.delete(event)) {
      event.preventDefault();
      deleteNodes([folder]);
    } else if (matches.copy(event)) {
      event.preventDefault();
      copyNodes([folder]);
    } else if (matches.cut(event)) {
      event.preventDefault();
      cutNodes([folder]);
    }
  }
  function bindToolbar() {
    $("#organizeButton").addEventListener("click", (event) => toggleDropdown(event.currentTarget, getOrganizeMenu));
    $("#foldersMenuButton").addEventListener("click", (event) => toggleDropdown(event.currentTarget, getFoldersMenu));
    $("#sortButton").addEventListener("click", (event) => toggleDropdown(event.currentTarget, getSortItems));
    $("#aiOrganizeButton").addEventListener("click", () => {
      const selected = getSelectedNodes();
      const folder = currentFolder();
      if (selected.length) openAiOrganize(selected, null);
      else openAiOrganize(folder?.children || [], folder?.id);
    });
  }
  function bindGlobal() {
    document.addEventListener("keydown", (event) => {
      if (event.key === "ContextMenu" || event.shiftKey && event.key === "F10") {
        keyboardMenu = true;
        setTimeout(() => {
          keyboardMenu = false;
        }, 300);
        return;
      }
      if (anyDialogOpen() || isMenuOpen()) return;
      if (matches.search(event)) {
        event.preventDefault();
        focusSearch();
        return;
      }
      if (matches.preview(event)) {
        event.preventDefault();
        setPreviewOpen(!state.preview.open);
        return;
      }
      if (isTextField(event.target)) return;
      if (matches.undo(event)) {
        event.preventDefault();
        undo();
        return;
      }
      if (matches.up(event)) {
        event.preventDefault();
        goUp();
        return;
      }
      if (event.target === document.body && ["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
        getListElement().focus();
        handleListKeydown(event);
      }
    });
    document.addEventListener("paste", (event) => {
      if (anyDialogOpen() || isTextField(event.target)) return;
      const text = event.clipboardData?.getData("text/plain") || "";
      const inTree = getTreeElement().contains(event.target);
      const target = inTree ? currentFolder() : getPasteTarget();
      if (!state.clipboard && !text.trim()) return;
      event.preventDefault();
      pasteInto(target, text);
    });
    document.addEventListener("mouseup", (event) => {
      if (event.button === 3 && $("#backButton").disabled || event.button === 4 && $("#forwardButton").disabled) {
        event.preventDefault();
      }
    });
  }
  function initInteractions() {
    bindList();
    bindTree();
    bindToolbar();
    bindGlobal();
  }

  // src/tip.js
  var SHOW_AFTER_MS = 5 * 60 * 1e3;
  var TICK_MS = 15 * 1e3;
  var ACTIVE_WINDOW_MS = 60 * 1e3;
  var usageMs = 0;
  var lastInteraction = 0;
  var timer = null;
  async function initTipPrompt() {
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
    timer = setInterval(tick2, TICK_MS);
  }
  function tick2() {
    const active = document.visibilityState === "visible" && document.hasFocus() && Date.now() - lastInteraction < ACTIVE_WINDOW_MS;
    if (!active) return;
    usageMs += TICK_MS;
    persist({ usageMs });
    if (usageMs >= SHOW_AFTER_MS && isQuietMoment()) show2();
  }
  function isQuietMoment() {
    return !state.inlineEdit && !isDragging() && !isMenuOpen() && !document.querySelector("dialog[open]") && !document.body.classList.contains("is-marquee");
  }
  function show2() {
    clearInterval(timer);
    persist({ tipPromptShown: true });
    const close = () => {
      card.classList.remove("is-visible");
      setTimeout(() => card.remove(), 200);
    };
    const card = h(
      "aside.tip-card",
      { role: "complementary", "aria-label": "Support Bookmarks Explorer" },
      h("span.tip-card-icon", {}, icon("heart")),
      h(
        "div.tip-card-body",
        {},
        h("strong", {}, "Enjoying Bookmarks Explorer?"),
        h("p", {}, "It's free and always will be. If it's saving you time, you can leave an optional tip for its maker, Skrabek."),
        h(
          "div.tip-card-actions",
          {},
          h("button.button.button-primary", {
            type: "button",
            onclick: () => {
              chrome.tabs.create({ url: DONATE_URL }).catch(() => {
              });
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

  // src/main.js
  async function loadSettings() {
    try {
      return await chrome.storage.local.get(["selectedFolderId", "collapsedFolderIds", "previewOpen", "previewWidth", "previewZoom", "folderPaneWidth"]);
    } catch {
      return {};
    }
  }
  function defaultFolderId() {
    const root = getNode(ROOT_ID) || state.tree?.[0];
    return root?.children?.find(isFolder)?.id || null;
  }
  function handleTreeReloaded() {
    if (!isFolder(getNode(state.currentFolderId)) || state.currentFolderId === ROOT_ID) {
      navigateTo(defaultFolderId(), { push: false });
      return;
    }
    if (state.clipboard?.mode === "cut") {
      state.clipboard.ids = state.clipboard.ids.filter((id) => getNode(id));
      if (!state.clipboard.ids.length) state.clipboard = null;
    }
    if (state.inlineEdit && !getNode(state.inlineEdit.id)) state.inlineEdit = null;
    renderTree();
    renderContent();
    syncPreviewWithTree();
  }
  function applyBranding() {
    document.title = APP_NAME;
    $("#appTitle").textContent = APP_NAME;
    $("#helpTitle").textContent = `${APP_NAME} Help`;
    for (const link of [$("#creatorCreditLink"), $("#helpCreatorLink")]) {
      link.href = CREATOR_URL;
      link.addEventListener("click", (event) => {
        event.preventDefault();
        chrome.tabs.create({ url: CREATOR_URL }).catch(() => {
        });
      });
    }
    for (const link of [$("#supportLink"), $("#helpSupportLink")]) {
      link.href = DONATE_URL;
      link.addEventListener("click", (event) => {
        event.preventDefault();
        chrome.tabs.create({ url: DONATE_URL }).catch(() => {
        });
      });
    }
    $("#helpButton").addEventListener("click", () => $("#helpDialog").showModal());
  }
  async function init() {
    hydrateIcons();
    applyBranding();
    renderHelpShortcuts();
    initToast(() => undo());
    initMenu();
    initDialogs();
    initList();
    initTree();
    initNav();
    initSearch();
    initPreview();
    initResizers();
    initInteractions();
    initExternalDrops();
    initAi();
    const settings = await loadSettings();
    state.collapsed = new Set(Array.isArray(settings.collapsedFolderIds) ? settings.collapsedFolderIds : []);
    state.layout.folderPaneWidth = clamp(settings.folderPaneWidth, 160, 520, 255);
    state.preview.open = settings.previewOpen === true;
    state.preview.width = clamp(settings.previewWidth, 260, 2e3, 380);
    applyFolderPaneWidth();
    setZoom(clamp(settings.previewZoom, 0.3, 1.5, 0.75), false);
    applyPreviewLayout();
    try {
      await loadTree();
    } catch {
      showErrorToast("Couldn't load your bookmarks.");
      return;
    }
    const candidates = [history.state?.folderId, settings.selectedFolderId, defaultFolderId()];
    state.currentFolderId = candidates.find((id) => id && id !== ROOT_ID && isFolder(getNode(id))) || null;
    revealFolder(state.currentFolderId);
    renderTree();
    renderContent();
    renderBreadcrumbs();
    initHistoryEntry();
    showPreviewPlaceholder();
    setReloadHandler(handleTreeReloaded);
    listenForExternalChanges();
    initTipPrompt();
    $("#contentList").focus({ preventScroll: true });
  }
  init();
})();
/*! Bundled license information:

lucide/dist/esm/icons/app-window.mjs:
lucide/dist/esm/icons/arrow-left.mjs:
lucide/dist/esm/icons/arrow-right.mjs:
lucide/dist/esm/icons/arrow-up-down.mjs:
lucide/dist/esm/icons/arrow-up.mjs:
lucide/dist/esm/icons/bookmark-plus.mjs:
lucide/dist/esm/icons/bookmark.mjs:
lucide/dist/esm/icons/check.mjs:
lucide/dist/esm/icons/chevron-down.mjs:
lucide/dist/esm/icons/chevron-right.mjs:
lucide/dist/esm/icons/circle-question-mark.mjs:
lucide/dist/esm/icons/clipboard-paste.mjs:
lucide/dist/esm/icons/copy-plus.mjs:
lucide/dist/esm/icons/copy.mjs:
lucide/dist/esm/icons/external-link.mjs:
lucide/dist/esm/icons/eye.mjs:
lucide/dist/esm/icons/folder-input.mjs:
lucide/dist/esm/icons/folder-open.mjs:
lucide/dist/esm/icons/folder-plus.mjs:
lucide/dist/esm/icons/folder.mjs:
lucide/dist/esm/icons/globe.mjs:
lucide/dist/esm/icons/heart.mjs:
lucide/dist/esm/icons/info.mjs:
lucide/dist/esm/icons/keyboard.mjs:
lucide/dist/esm/icons/link.mjs:
lucide/dist/esm/icons/list-tree.mjs:
lucide/dist/esm/icons/maximize-2.mjs:
lucide/dist/esm/icons/mouse-pointer-click.mjs:
lucide/dist/esm/icons/move.mjs:
lucide/dist/esm/icons/panel-right-close.mjs:
lucide/dist/esm/icons/panel-right.mjs:
lucide/dist/esm/icons/pencil.mjs:
lucide/dist/esm/icons/rotate-cw.mjs:
lucide/dist/esm/icons/scissors.mjs:
lucide/dist/esm/icons/search.mjs:
lucide/dist/esm/icons/sparkles.mjs:
lucide/dist/esm/icons/square-mouse-pointer.mjs:
lucide/dist/esm/icons/trash.mjs:
lucide/dist/esm/icons/triangle-alert.mjs:
lucide/dist/esm/icons/undo-2.mjs:
lucide/dist/esm/icons/x.mjs:
lucide/dist/esm/icons/zoom-in.mjs:
lucide/dist/esm/icons/zoom-out.mjs:
lucide/dist/esm/lucide.mjs:
  (**
   * @license lucide v1.48.0 - ISC
   *
   * This source code is licensed under the ISC license.
   * See the LICENSE file in the root directory of this source tree.
   *)
*/
