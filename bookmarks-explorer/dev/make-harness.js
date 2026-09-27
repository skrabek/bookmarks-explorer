// Builds dev/harness.html from manager.html with a mock chrome.* API, so the UI can be
// tried in a normal browser tab: `npm run build && npm run harness`, then serve the
// extension folder (e.g. `python -m http.server`) and open /dev/harness.html.
const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const html = fs.readFileSync(path.join(root, "manager.html"), "utf8")
  .replace('href="manager.css"', 'href="../manager.css?v=' + Date.now() + '"')
  .replace('href="icons/icon32.png"', 'href="../icons/icon32.png"')
  .replace('<script src="manager.js"></script>', '<script src="mock-chrome.js"></script>\n  <script src="../manager.js?v=' + Date.now() + '"></script>');
fs.writeFileSync(path.join(__dirname, "harness.html"), html);
console.log("Wrote dev/harness.html");
