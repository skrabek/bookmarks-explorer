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

> Bookmarks Explorer gives your Chrome bookmarks a proper file-manager home. Browse folders in a tree, work with bookmarks in a clean list, and organize everything the way you already organize files.
>
> WHAT'S NEW IN 2.0
> A ground-up rebuild: same classic look, much smoother, and far easier to use.
> • Back, Forward and Up buttons, plus a clickable folder path
> • Multi-level undo for deletes, moves, renames, sorting and more
> • Rebuilt drag and drop with clear drop indicators
> • Paste a URL or drag in a link to bookmark it instantly
> • Dark mode that follows your system
>
> FEATURES
> • Folder tree with expand/collapse and keyboard navigation
> • Drag and drop one bookmark or many, into folders or to reorder
> • Double-click any name or URL to edit it in place
> • Copy, cut, paste and duplicate bookmarks and whole folders
> • Search every folder at once, with highlighted matches
> • Sort a folder by name, URL, domain, date added, or type
> • Select like a desktop: Shift-click, Ctrl/⌘-click, or drag a box
> • Open one or many bookmarks in tabs, a new window, or incognito
> • Optional preview panel (many sites don't allow embedded previews)
> • Full keyboard shortcuts
>
> AI ORGANIZE — YOU STAY IN CONTROL
> Copy a ready-made prompt into ChatGPT, Claude or any AI assistant, paste its reply back, and approve each suggested folder and move with checkboxes. The extension never sends your bookmarks anywhere by itself.
>
> PRIVATE BY DESIGN
> Everything happens locally in your browser. No account, no ads, no analytics, no tracking.
>
> FREE
> Every feature is free. An optional "Support the project" link lets you leave a tip for the developer, Skrabek, via Stripe. Tips don't unlock anything.
>
> Try it live before installing: https://Skrabek.com/bookmarks-explorer

Replace the last line's URL with the website's final address.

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
