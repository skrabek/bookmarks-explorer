// Lucide icons (https://lucide.dev). Only the icons imported here end up in the bundle.
import {
  AppWindow,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Bookmark,
  BookmarkPlus,
  Check,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  ClipboardPaste,
  Copy,
  CopyPlus,
  ExternalLink,
  Eye,
  Folder,
  FolderInput,
  FolderOpen,
  FolderPlus,
  Globe,
  Heart,
  Info,
  Keyboard,
  Link,
  ListTree,
  Maximize2,
  MousePointerClick,
  Move,
  PanelRight,
  PanelRightClose,
  Pencil,
  RotateCw,
  Scissors,
  Search,
  Sparkles,
  SquareMousePointer,
  Trash2,
  TriangleAlert,
  Undo2,
  X,
  ZoomIn,
  ZoomOut
} from "lucide";

const ICONS = {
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
  "circle-help": CircleHelp,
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
  "trash-2": Trash2,
  "triangle-alert": TriangleAlert,
  "undo-2": Undo2,
  x: X,
  "zoom-in": ZoomIn,
  "zoom-out": ZoomOut
};

const SVG_NS = "http://www.w3.org/2000/svg";

export function icon(name, className = "") {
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
    for (const [key, value] of Object.entries(attrs)) child.setAttribute(key, value);
    svg.append(child);
  }
  return svg;
}

// Replace every <i data-icon="name"> placeholder in static markup with its SVG.
export function hydrateIcons(root = document) {
  for (const placeholder of root.querySelectorAll("i[data-icon]")) {
    placeholder.replaceWith(icon(placeholder.dataset.icon, placeholder.className));
  }
}
