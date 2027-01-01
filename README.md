<div align="center">

<img src="bookmarks-explorer/icons/icon128.png" width="88" height="88" alt="">

# Bookmarks Explorer

A file-manager-style Chrome extension for browsing, editing, sorting, moving, copying and organizing bookmarks — with drag and drop, double-click editing, multi-level undo, search, dark mode and optional AI-assisted organizing.

**[Try the live demo](https://projects.skrabek.com/bookmarks-explorer/)** · [Add to Chrome](https://chromewebstore.google.com/detail/bookmarks-explorer/bfjogedkckcnhiodamhckllnmcmlmaee) · [More projects](https://projects.skrabek.com/) · Made by [Skrabek](https://skrabek.com/)

<a href="https://projects.skrabek.com/bookmarks-explorer/"><img src=".github/readme/bookmarks-move.gif" alt="Dragging a bookmark into a folder, opening the folder, then undoing the move"></a>

</div>

<details>
<summary><b>Search every folder, and sort one</b></summary>
<br>

<img src=".github/readme/bookmarks-find.gif" alt="Searching for the word recipe across all folders, then sorting a folder from A to Z">

</details>

Free, private, and runs entirely in your browser. If it saves you time, you can [leave an optional tip](https://buy.stripe.com/8x24gB1M92LG2hneyU8Zq00).

## Repository layout

| Folder | What's in it |
|---|---|
| `bookmarks-explorer/` | The extension (Manifest V3). Source in `src/`, bundled to `manager.js` with esbuild. |
| `marketing-site/` | The static website, including a live demo that runs the real extension on sample bookmarks. |
| `store-assets/` | Chrome Web Store screenshots, promo tiles and listing text (`2.0/`). |

## Development

```bash
cd bookmarks-explorer
npm install
npm run build          # bundle src/ into manager.js
npm run site           # build, then sync the website's live demo, changelog page and icons
npm run store-assets   # regenerate Web Store screenshots and promo tiles (needs Chrome installed)
npm run package        # build the Web Store upload zip
```

Load the extension in Chrome from `chrome://extensions` → **Developer mode** → **Load unpacked** → select `bookmarks-explorer/`.

To try the interface without installing it, run `npm run harness`, serve the `bookmarks-explorer/` folder with any static server, and open `/dev/harness.html`.

See [`bookmarks-explorer/CHANGELOG.md`](bookmarks-explorer/CHANGELOG.md) for what's new.
