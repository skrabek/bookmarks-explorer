# Changelog

## 2.0 — 2026-09-26

A ground-up rebuild of Bookmarks Explorer. Same classic look, now much smoother, easier to use, and far less buggy.

### Changed behaviour

- **More ways to edit.** Double-click still edits any name or URL in place. **F2** and new **Rename** / **Edit URL** menu items now start an edit too, **Tab** switches between a bookmark's name and URL while editing, and editable text shows a soft highlight on hover.
- **Clicking away from a rename saves it** instead of throwing it away. **Esc** still cancels.
- **"Open" opens a new tab.** It used to replace the Bookmarks Explorer tab itself with the bookmark.
- **New folders open straight into rename mode** right where they're created, instead of opening a separate dialog.
- **Pasting keeps original names** unless a same-named item is already in the folder. Only then is a "(1)" prefix added.
- **AI organize is simpler.** It's now one "Copy prompt" step (the prompt already contains your bookmarks), and the reply is checked automatically as you paste. The separate Validate and Preview buttons are gone.

### New

- **Back, Forward and Up buttons** in the toolbar, plus a **clickable folder path** so you can jump to any parent folder. The browser's back/forward buttons, mouse side buttons, **Alt+←/→** and **Alt+↑** all work.
- **Multi-level undo:** press the undo shortcut repeatedly to step back through recent changes. Undo now also covers renames, URL edits, new folders, new bookmarks and duplicates.
- **Paste a URL to bookmark it:** copy a link from anywhere, then paste into the list to add it to the current folder.
- **Drag links in** from a web page or the address bar to create bookmarks.
- **Search improvements:** matching text is highlighted, each result shows the folder it lives in, you can search multiple words, and **Show in folder** jumps to where a result lives.
- **Dark mode** that follows your system setting.
- **Resizable folder panel.** Drag the divider between panels; double-click a divider to reset it.
- **More keyboard support:**
  - Arrow keys, Home/End and Page Up/Down in both panels.
  - **Enter** opens the selection; type a letter to jump to the next matching item.
  - **Ctrl/⌘+D** duplicates; **Backspace** (Windows/Linux) goes up a folder.
  - **Shift+F10** or the Menu key opens the right-click menu.
- **Keyboard navigation in menus:** arrow keys, Enter and Esc.
- **More right-click options:**
  - Open in new window, and Open in incognito window.
  - Copy link address, and Edit URL.
  - Move to…, and New folder inside.
  - Expand all / Collapse all (from the Folders menu).
- **Confirmation before opening more than 15 tabs** at once.
- **Optional tip link.** A "Support the project" link in the footer and Help lets you leave a tip for the developer via Stripe. After about five minutes of use, a small one-time card also mentions it; dismiss it and it never returns. Everything stays free, and nothing is locked behind it.
- **Status bar** showing how many folders and bookmarks are in the current folder, or how many search results there are.
- **Preview panel:** a one-time notice explaining that most websites block embedded previews and the panel is a quick-look utility, plus a loading indicator, a clickable page link in the header, click the zoom level to reset it to 100%, and clearer messages when a site can't be previewed.

### Smoother and faster

- **No more flicker:** clicking or selecting no longer redraws the whole list, so favicons stop flashing and large folders stay responsive.
- **Faster bulk changes:** sorting, pasting, undo and AI organize now apply everything in one go instead of redrawing after every single move.
- **Rebuilt drag and drop:**
  - A clear drop line and folder highlight show where items will land.
  - A count badge appears when dragging several items.
  - The list scrolls automatically near its edges, and collapsed folders open when you hover over them.
  - **Esc** cancels a drag.
- **Rubber-band selection** scrolls the list automatically and stays lined up while scrolling.
- **Resizing the preview panel** no longer "drops" the divider when the mouse moves quickly.
- **Refreshed icons** throughout, now using [Lucide](https://lucide.dev).

### Fixed

- **Undo:**
  - Info messages (like "Copied") no longer cancel a pending undo.
  - Undoing a move, sort, AI organize or "Create folder with selection" now puts items back in exactly their original position.
- **Help page:**
  - The keyboard shortcut list now displays properly.
  - The help text now matches how the app actually behaves.
- **Menus and layout:**
  - Right-click and dropdown menus no longer run off the edge of the screen.
  - Toolbar buttons no longer get squeezed off-screen when the preview panel is open.
- **Keyboard:**
  - **Alt+↑** (go to parent folder) now works.
  - Arrow keys now navigate the folder tree.
- **Folders:**
  - Folder names in the Move dialog are indented correctly again.
- **URLs and root folders:**
  - URLs typed without `https://` (like `example.com`) are accepted everywhere.
  - The root folders (Bookmarks bar, Other bookmarks, Mobile bookmarks) can no longer be picked for rename, move or delete. Chrome doesn't allow those changes.
- **AI organize preview:** the preview now shows the correct name for the folder being organized.
- **Preview panel:** sites in the preview can no longer navigate the Bookmarks Explorer tab away.
- **Icons:** the extension icon is now properly square at every size, so it no longer looks squashed in the toolbar and on the extensions page.

### Under the hood

- The single 4,800-line script is now organized into focused modules in `src/`, built with esbuild (`npm run build`).
- Replaced the `@dnd-kit` drag-and-drop library with a small built-in implementation; the built script shrank from 446 KB to 160 KB.
- Added `dev/`, a test page with a mock Chrome bookmarks API for trying the interface in a normal browser tab (`npm run harness`).
- The 1.0.5 source is kept in `legacy/` for reference.
- No new permissions. The tip link opens Stripe in a new tab only when clicked; the extension never handles payment details.

## 1.0.5

Previous release.
