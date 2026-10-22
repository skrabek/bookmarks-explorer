# Chrome Web Store assets — Bookmarks Explorer 2.0

Generated from the real 2.0 interface (running on the website demo's sample bookmarks).
To regenerate after UI changes, run `npm run store-assets` in `bookmarks-explorer`.

## Files and where they go

| File | Size | Store dashboard field |
|---|---|---|
| `store-icon-128x128.png` | 128×128 | Store listing → Icon (96px artwork, 16px transparent padding) |
| `screenshot-1-overview.png` | 1280×800 | Screenshots (upload in this order) |
| `screenshot-2-drag-and-drop.png` | 1280×800 | Screenshots |
| `screenshot-3-right-click-menu.png` | 1280×800 | Screenshots |
| `screenshot-4-ai-organize.png` | 1280×800 | Screenshots |
| `screenshot-5-undo-dark-mode.png` | 1280×800 | Screenshots |
| `small-promo-tile-440x280.png` | 440×280 | Small promo tile |
| `marquee-promo-tile-1400x560.png` | 1400×560 | Marquee promo tile |

`source/app-ui-1280x800.png` is an uncaptioned capture used inside the marquee; it isn't uploaded.

All screenshots and tiles are 24-bit PNGs without transparency, as the store requires.

## Listing text

**Name:** Bookmarks Explorer

**Summary** (store limit 132 characters):

> Organize Chrome bookmarks like files: drag and drop, double-click editing, search, sorting, undo, dark mode and AI organizing.

**Description:**

> Bookmarks Explorer is a clean, file-manager-style bookmark manager for Chrome.
>
> Browse your bookmarks in a familiar folder-tree layout, search across every folder, edit names and URLs inline, move things with drag and drop, and undo mistakes — with an optional AI-assisted workflow for organizing large collections.
>
> NEW IN 2.0
> • Rebuilt from the ground up: smoother, faster, no flicker
> • Multi-level undo — step back through deletes, moves, renames, sorts and more
> • Back, Forward and Up buttons, plus a clickable folder path
> • Paste a URL or drag in a link from a web page to bookmark it instantly
> • Dark mode that follows your system setting
>
> FEATURES
> • Folder tree and bookmark list side by side, with resizable panels
> • Search titles and URLs across every folder, with highlighted matches
> • Double-click any bookmark name, URL or folder name to edit it in place
> • Drag and drop bookmarks and folders into folders, or drop between items to reorder
> • Select like a desktop: Shift-click, Ctrl/⌘-click, or drag a box
> • Copy, cut, paste and duplicate bookmarks or entire folders, including everything inside
> • Create a new folder from selected bookmarks
> • Sort the current folder by name, URL, domain, date added, folders first or bookmarks first
> • Open bookmarks in new tabs, a new window or an incognito window — or open a whole folder at once
> • Keyboard shortcuts on Windows, Linux and macOS, plus mouse back and forward buttons
> • Optional preview panel for a quick look at a bookmark (many websites don't allow embedded previews; "Open in new tab" always works)
>
> AI ORGANIZE — OPTIONAL AND YOU'RE IN CONTROL
> Copy a ready-made prompt into the AI assistant of your choice (like ChatGPT or Claude), paste its reply back, preview the proposed folders and moves, approve changes with checkboxes, and apply only what you select. One undo reverts it all.
> Bookmarks Explorer never sends bookmark data to any AI service by itself. You choose what to copy and where to paste it.
>
> PRIVATE BY DESIGN
> Everything runs locally in your browser. No account, no ads, no analytics, no tracking.
>
> FREE
> Every feature is free. An optional "Support the project" link, and a one-time message after a few minutes of use, let you leave a tip for the developer via Stripe. Tips are entirely optional and don't unlock anything.
>
> Bookmarks Explorer is for people who want a faster, more visual, more controllable way to manage large bookmark collections.

**Category:** Productivity (Tools also fits)

## Privacy practices tab (for reference)

- **Single purpose:** Browse, edit and organize the user's Chrome bookmarks in a file-manager-style interface.
- **Permissions:**
  - `bookmarks`: read and change the user's bookmarks, which is the core function.
  - `favicon`: show site icons from Chrome's local icon cache.
  - `tabs`: open bookmarks in tabs or windows when the user asks.
  - `storage`: remember interface settings on the device.
- **Remote code:** No.
- **Data usage:** The extension doesn't collect or transmit user data. Tick nothing in the data-collection list, and certify the three disclosures.
- **Privacy policy URL:** the website's `privacy.html`.
- **Support URL:** the website's `support.html`. Contact email: hello@skrabek.com.
