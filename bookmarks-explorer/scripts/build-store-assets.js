// Generates Chrome Web Store assets from the real app (via the website's live demo):
//   5 screenshots (1280x800), small promo tile (440x280), marquee (1400x560), store icon.
// Run with `npm run store-assets`. Uses your installed Chrome through puppeteer-core.
const fs = require("node:fs");
const http = require("node:http");
const path = require("node:path");
const puppeteer = require("puppeteer-core");

const extensionDir = path.resolve(__dirname, "..");
const projectRoot = path.resolve(extensionDir, "..");
const outDir = path.join(projectRoot, "store-assets", "2.0");
// Works whatever the extension folder is called.
const stageBase = `/${path.basename(extensionDir)}/scripts/store-assets`;

const SCREENSHOTS = [
  { scene: "overview", file: "screenshot-1-overview.png" },
  { scene: "drag", file: "screenshot-2-drag-and-drop.png" },
  { scene: "menu", file: "screenshot-3-right-click-menu.png" },
  { scene: "ai", file: "screenshot-4-ai-organize.png" },
  { scene: "undo", file: "screenshot-5-undo-dark-mode.png", dark: true }
];

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    path.join(process.env.LOCALAPPDATA || "", "Google\\Chrome\\Application\\chrome.exe"),
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome"
  ].filter(Boolean);
  const found = candidates.find(candidate => fs.existsSync(candidate));
  if (!found) throw new Error("Chrome not found. Set CHROME_PATH to your Chrome executable.");
  return found;
}

const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };

function startServer() {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
    const filePath = path.join(projectRoot, urlPath);
    if (!filePath.startsWith(projectRoot) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { "Content-Type": TYPES[path.extname(filePath)] || "application/octet-stream", "Cache-Control": "no-store" });
    fs.createReadStream(filePath).pipe(res);
  });
  return new Promise(resolve => server.listen(0, "127.0.0.1", () => resolve(server)));
}

async function capture(browser, url, { width, height, dark = false, waitForScene = false }, file) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }]);
  await page.goto(url, { waitUntil: "networkidle0" });
  if (waitForScene) {
    await page.waitForFunction("window.__sceneReady || window.__sceneError", { timeout: 20000 });
    const error = await page.evaluate("window.__sceneError");
    if (error) throw new Error(`Scene failed (${url}):\n${error}`);
  }
  await page.evaluate(() => document.fonts.ready);
  await new Promise(resolve => setTimeout(resolve, 250));
  await page.screenshot({ path: file, type: "png", omitBackground: false });
  await page.close();
  console.log(`  ${path.relative(projectRoot, file)}`);
}

(async () => {
  fs.mkdirSync(path.join(outDir, "source"), { recursive: true });
  const server = await startServer();
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await puppeteer.launch({
    executablePath: findChrome(),
    headless: true,
    args: ["--hide-scrollbars", "--font-render-hinting=none"]
  });
  try {
    console.log("Screenshots (1280x800):");
    for (const shot of SCREENSHOTS) {
      await capture(browser, `${origin}${stageBase}/stage.html?scene=${shot.scene}`, { width: 1280, height: 800, dark: shot.dark, waitForScene: true }, path.join(outDir, shot.file));
    }

    console.log("Promo tiles:");
    const rawShot = path.join(outDir, "source", "app-ui-1280x800.png");
    await capture(browser, `${origin}${stageBase}/stage.html?scene=raw`, { width: 1280, height: 800, waitForScene: true }, rawShot);
    await capture(browser, `${origin}${stageBase}/promo.html?tile=small`, { width: 440, height: 280 }, path.join(outDir, "small-promo-tile-440x280.png"));
    await capture(browser, `${origin}${stageBase}/promo.html?tile=marquee&shot=/store-assets/2.0/source/app-ui-1280x800.png`, { width: 1400, height: 560 }, path.join(outDir, "marquee-promo-tile-1400x560.png"));

    fs.copyFileSync(path.join(extensionDir, "icons", "icon128.png"), path.join(outDir, "store-icon-128x128.png"));
    console.log(`  ${path.relative(projectRoot, path.join(outDir, "store-icon-128x128.png"))}`);
  } finally {
    await browser.close();
    server.close();
  }
})().catch(error => {
  console.error(error);
  process.exit(1);
});
