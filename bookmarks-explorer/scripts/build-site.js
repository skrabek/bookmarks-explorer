// Syncs the marketing website with the extension:
//  1. Copies the built app (manager.html/css/js) into marketing-site/playground so the
//     live demo on the website is always the real extension, running on sample bookmarks.
//  2. Generates marketing-site/assets/icons.js with just the Lucide icons the site uses.
// Run with `npm run site` (it builds the extension first).
const fs = require("node:fs");
const path = require("node:path");
const lucide = require("lucide");

const extensionDir = path.resolve(__dirname, "..");
const siteDir = path.resolve(extensionDir, "..", "marketing-site");
const playgroundDir = path.join(siteDir, "playground");

// ---------- Playground ----------
fs.mkdirSync(playgroundDir, { recursive: true });
fs.copyFileSync(path.join(extensionDir, "manager.css"), path.join(playgroundDir, "manager.css"));
fs.copyFileSync(path.join(extensionDir, "manager.js"), path.join(playgroundDir, "manager.js"));

const stamp = Date.now().toString(36);
const html = fs.readFileSync(path.join(extensionDir, "manager.html"), "utf8")
  .replace("<title>Bookmarks Explorer</title>", "<title>Bookmarks Explorer — live demo</title>\n  <meta name=\"robots\" content=\"noindex\">")
  .replace('<link rel="icon" href="icons/icon32.png">', '<link rel="icon" href="../assets/icons/app-icon.svg" type="image/svg+xml">')
  .replace('href="manager.css"', `href="manager.css?v=${stamp}"`)
  .replace('<script src="manager.js"></script>', `<script src="mock-chrome.js?v=${stamp}"></script>\n  <script src="manager.js?v=${stamp}"></script>`);
fs.writeFileSync(path.join(playgroundDir, "index.html"), html);

// ---------- Changelog page (from CHANGELOG.md) ----------
const GROUP_ICONS = {
  "changed-behaviour": "repeat",
  new: "circle-plus",
  "smoother-and-faster": "zap",
  fixed: "wrench",
  "under-the-hood": "cog"
};
const slug = text => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const escapeHtml = text => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = text => escapeHtml(text)
  .replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
  .replace(/\*([^*]+)\*/g, "<em>$1</em>")
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

function changelogToHtml(markdown) {
  const out = [];
  let listDepth = 0;
  let inGroup = false;
  let inRelease = false;
  const closeLists = (to = 0) => {
    while (listDepth > to) {
      out.push("</li></ul>");
      listDepth -= 1;
    }
  };
  for (const raw of markdown.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line.trim() || line.startsWith("# ")) continue;
    const item = line.match(/^(\s*)- (.*)$/);
    if (line.startsWith("## ")) {
      closeLists();
      if (inGroup) out.push("</section>");
      if (inRelease) out.push("</section>");
      inGroup = false;
      inRelease = true;
      const [version, date] = line.slice(3).split(" — ");
      out.push(`<section class="release"><header class="release-header"><h2>Version ${escapeHtml(version)}</h2>${date ? `<time>${escapeHtml(date)}</time>` : ""}</header>`);
    } else if (line.startsWith("### ")) {
      closeLists();
      if (inGroup) out.push("</section>");
      inGroup = true;
      const title = line.slice(4);
      const id = slug(title);
      out.push(`<section class="cl-group" data-group="${id}"><h3><i data-icon="${GROUP_ICONS[id] || "dot"}"></i>${escapeHtml(title)}</h3>`);
    } else if (item) {
      const depth = item[1].length / 2 + 1;
      if (depth > listDepth) {
        while (listDepth < depth) {
          out.push("<ul><li>");
          listDepth += 1;
        }
      } else {
        closeLists(depth);
        out.push("</li><li>");
      }
      out.push(inline(item[2]));
    } else {
      closeLists();
      out.push(`<p>${inline(line.trim())}</p>`);
    }
  }
  closeLists();
  if (inGroup) out.push("</section>");
  if (inRelease) out.push("</section>");
  return out.join("\n");
}

const changelogPage = path.join(siteDir, "changelog.html");
const changelogHtml = changelogToHtml(fs.readFileSync(path.join(extensionDir, "CHANGELOG.md"), "utf8"));
fs.writeFileSync(changelogPage, fs.readFileSync(changelogPage, "utf8").replace(
  /<!-- CHANGELOG:START -->[\s\S]*<!-- CHANGELOG:END -->/,
  `<!-- CHANGELOG:START -->\n${changelogHtml}\n<!-- CHANGELOG:END -->`
));

// ---------- Site icons ----------
const pascal = name => name.split("-").map(part => part[0].toUpperCase() + part.slice(1)).join("");
const names = new Set();
for (const file of fs.readdirSync(siteDir)) {
  if (!/\.(html|js)$/.test(file)) continue;
  const text = fs.readFileSync(path.join(siteDir, file), "utf8");
  for (const match of text.matchAll(/data-icon="([a-z0-9-]+)"/g)) names.add(match[1]);
  for (const match of text.matchAll(/icon\("([a-z0-9-]+)"/g)) names.add(match[1]);
}
const data = {};
for (const name of [...names].sort()) {
  const node = lucide[pascal(name)];
  if (!node) throw new Error(`Unknown Lucide icon "${name}"`);
  data[name] = node;
}
fs.writeFileSync(
  path.join(siteDir, "assets", "icons.js"),
  `// Generated by ${path.basename(extensionDir)}/scripts/build-site.js from Lucide (https://lucide.dev, ISC license).\nwindow.SITE_ICONS = ${JSON.stringify(data)};\n`
);

console.log(`Playground synced to ${path.relative(extensionDir, playgroundDir)}; ${names.size} site icons written.`);
