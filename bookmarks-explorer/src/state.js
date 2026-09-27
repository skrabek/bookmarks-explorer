export const APP_NAME = "Bookmarks Explorer";
// Bookmarks Explorer was designed by Skrabek.
export const CREATOR_NAME = "Skrabek";
export const CREATOR_URL = "https://Skrabek.com";
// Optional tip link (Stripe). Voluntary, never unlocks features, and is only ever opened
// when the user clicks it — no prompts or reminders, per Chrome Web Store policy.
export const DONATE_URL = "https://buy.stripe.com/8x24gB1M92LG2hneyU8Zq00";

export const ROOT_ID = "0";

export const state = {
  tree: null,
  nodesById: new Map(),
  folders: [],

  currentFolderId: null,
  searchText: "",
  treeFocusId: null,
  visibleItems: [],

  // Selection lives in exactly one pane at a time: "content" or "folders".
  selection: new Set(),
  anchorId: null,
  focusId: null,
  selectionScope: "content",

  collapsed: new Set(),
  clipboard: null,
  inlineEdit: null,
  drag: null,
  marquee: null,
  failedFavicons: new Set(),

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

export function indexTree(tree) {
  state.tree = tree;
  state.nodesById = new Map();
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

export function getNode(id) {
  return id == null ? undefined : state.nodesById.get(id);
}

export function isFolder(node) {
  return !!node && !node.url;
}

export function isRootFolder(node) {
  return !!node && (node.id === ROOT_ID || node.parentId === ROOT_ID);
}

export function canModifyNode(node) {
  return !!node && node.id !== ROOT_ID && !node.unmodifiable && node.parentId !== ROOT_ID;
}

export function canMoveNode(node) {
  return canModifyNode(node);
}

export function canAddInto(folder) {
  return isFolder(folder) && folder.id !== ROOT_ID && !folder.unmodifiable;
}

export function getDefaultFolderName(node) {
  if (node.id === ROOT_ID) return "Bookmarks";
  if (node.folderType === "bookmarks-bar" || node.id === "1") return "Bookmarks bar";
  if (node.folderType === "other" || node.id === "2") return "Other bookmarks";
  if (node.folderType === "mobile" || node.id === "3") return "Mobile bookmarks";
  return isFolder(node) ? "Untitled folder" : "";
}

export function getDisplayTitle(node) {
  if (!node) return "";
  return node.title || getDefaultFolderName(node) || node.url || "Untitled";
}

export function isDescendant(possibleChildId, ancestorId) {
  let node = getNode(possibleChildId);
  while (node?.parentId) {
    if (node.parentId === ancestorId) return true;
    node = getNode(node.parentId);
  }
  return false;
}

export function getAncestors(node) {
  const chain = [];
  let current = node;
  while (current) {
    chain.unshift(current);
    current = current.parentId ? getNode(current.parentId) : null;
  }
  return chain;
}

export function getNodePath(node) {
  return getAncestors(node)
    .filter(item => item.id !== ROOT_ID)
    .map(getDisplayTitle)
    .join(" / ") || "Bookmarks";
}

export function countDescendants(node) {
  let count = 0;
  for (const child of node?.children || []) {
    count += 1 + countDescendants(child);
  }
  return count;
}

// Drop any node whose ancestor is also in the list, and keep a stable visual order.
export function getTopLevelNodes(nodes) {
  const ids = new Set(nodes.map(node => node.id));
  return nodes.filter(node => {
    let parentId = node.parentId;
    while (parentId) {
      if (ids.has(parentId)) return false;
      parentId = getNode(parentId)?.parentId;
    }
    return true;
  });
}

export function parseUrl(url) {
  try {
    return new URL(url);
  } catch {
    return null;
  }
}

export function isWebUrl(url) {
  const parsed = parseUrl(url);
  return parsed?.protocol === "http:" || parsed?.protocol === "https:";
}

export function isOpenableUrl(url) {
  const parsed = parseUrl(url);
  return !!parsed && !["javascript:", "data:"].includes(parsed.protocol);
}

export function getDomain(url) {
  return parseUrl(url)?.hostname.replace(/^www\./i, "") || "";
}

export function normalizeUrl(value) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  if (/^[a-z][a-z\d+.-]*:/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function clamp(value, min, max, fallback = min) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.max(min, Math.min(max, number));
}

export function persist(values) {
  chrome.storage.local.set(values).catch(() => {});
}

export function plural(count, word, pluralWord = `${word}s`) {
  return `${count} ${count === 1 ? word : pluralWord}`;
}
