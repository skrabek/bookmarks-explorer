// Drives the real app (running on the website's sample bookmarks) into each screenshot's state.
// The generator loads stage.html?scene=<id> and waits for window.__sceneReady.
const SCENES = {
  overview: {
    headline: "Organize your bookmarks like files",
    sub: "A folder tree, a clean list, and everything a good file manager does.",
    async run(app) {
      app.openFolder("10");
      await app.sleep(150);
      app.click(app.row("Lucide icons"));
    }
  },
  drag: {
    headline: "Drag and drop that just works",
    sub: "Move one bookmark or fifty. A clear highlight shows exactly where they'll land.",
    async run(app) {
      app.openFolder("13");
      await app.sleep(150);
      app.click(app.row("CSS grid complete guide"));
      for (const title of ["Accessible menu patterns", "JavaScript event loop explained", "Color contrast checker"]) {
        app.click(app.row(title), { ctrlKey: true });
      }
      await app.sleep(100);
      const target = app.d.querySelector('.folder-row[data-id="12"]');
      await app.dragHold(app.row("JavaScript event loop explained"), target);
    }
  },
  menu: {
    headline: "Everything is a right-click away",
    sub: "Open, copy, move, duplicate, rename — or double-click any name or URL to edit it in place.",
    async run(app) {
      app.openFolder("12");
      await app.sleep(150);
      const row = app.row("MDN Web Docs");
      app.click(row);
      await app.sleep(50);
      const rect = row.getBoundingClientRect();
      row.dispatchEvent(new app.w.MouseEvent("contextmenu", { bubbles: true, cancelable: true, button: 2, clientX: rect.left + 210, clientY: rect.top + rect.height / 2 }));
    }
  },
  ai: {
    headline: "Let AI suggest folders. You approve every change.",
    sub: "Works with ChatGPT, Claude or any assistant. Nothing is shared unless you paste it.",
    async run(app) {
      app.w.__playground.fillAiReply();
      await app.sleep(900);
      const skip = [...app.d.querySelectorAll(".ai-preview-row")].find(row => row.textContent.includes("JavaScript event loop"));
      skip?.querySelector("input")?.click();
      await app.sleep(100);
      const output = app.d.getElementById("aiPreviewOutput");
      output.scrollTop = 0;
    }
  },
  undo: {
    headline: "Undo anything. Day or night.",
    sub: "Step back through deletes, moves, renames and sorts — with a built-in dark mode.",
    async run(app) {
      app.openFolder("13");
      await app.sleep(150);
      app.click(app.row("Roast chicken, the simple way"));
      await app.sleep(50);
      app.key("Delete");
      await app.sleep(400);
      app.click(app.row("Weeknight pasta recipes"));
    }
  },
  raw: {
    raw: true,
    async run(app) {
      app.openFolder("10");
      await app.sleep(150);
      app.click(app.row("Lucide icons"));
    }
  }
};

function createApp(frame) {
  const w = frame.contentWindow;
  const d = frame.contentDocument;
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  const pointer = (type, target, x, y, extra = {}) => target.dispatchEvent(new w.PointerEvent(type, {
    bubbles: true,
    cancelable: true,
    clientX: x,
    clientY: y,
    pointerId: 1,
    isPrimary: true,
    button: 0,
    buttons: type === "pointerup" ? 0 : 1,
    ...extra
  }));
  const center = el => {
    const rect = el.getBoundingClientRect();
    return { x: rect.left + Math.min(60, rect.width / 2), y: rect.top + rect.height / 2 };
  };
  return {
    w,
    d,
    sleep,
    openFolder(id) {
      d.querySelector(`.folder-row[data-id="${id}"]`).click();
    },
    row(title) {
      const found = [...d.querySelectorAll("#contentList .content-row")].find(row => row.querySelector(".item-title")?.textContent === title);
      if (!found) throw new Error(`Row not found: ${title}`);
      return found;
    },
    click(el, modifiers = {}) {
      const { x, y } = center(el);
      pointer("pointerdown", el, x, y, modifiers);
      pointer("pointerup", el, x, y, modifiers);
      pointer("pointerup", d, x, y, modifiers);
      d.getElementById("contentList").focus({ preventScroll: true });
    },
    key(key, modifiers = {}) {
      d.activeElement.dispatchEvent(new w.KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...modifiers }));
    },
    // Start a drag and leave it hovering over the target so the ghost and highlight show.
    async dragHold(source, target) {
      const from = center(source);
      const rect = target.getBoundingClientRect();
      // Hover the upper-middle of the folder row so the ghost sits clear of its label.
      const to = { x: rect.left + 150, y: rect.top + rect.height * 0.3 };
      pointer("pointerdown", source, from.x, from.y);
      for (let step = 1; step <= 12; step += 1) {
        const t = step / 12;
        pointer("pointermove", d, from.x + (to.x - from.x) * t, from.y + (to.y - from.y) * t);
        await sleep(20);
      }
      await sleep(120);
    }
  };
}

async function runScene() {
  const params = new URLSearchParams(location.search);
  const scene = SCENES[params.get("scene")] || SCENES.overview;
  document.body.classList.toggle("raw", !!scene.raw);
  document.getElementById("headline").textContent = scene.headline || "";
  document.getElementById("sub").textContent = scene.sub || "";

  const frame = document.getElementById("app");
  if (!frame.contentDocument?.querySelector("#contentList .content-row")) {
    await new Promise(resolve => frame.addEventListener("load", resolve, { once: true }));
  }
  const app = createApp(frame);
  // Wait for the app to finish its first render.
  for (let i = 0; i < 50 && !app.d.querySelector("#contentList .content-row"); i += 1) await app.sleep(50);
  // Let the demo take focus (it holds back focus until the visitor interacts).
  app.w.dispatchEvent(new app.w.PointerEvent("pointerdown"));
  await scene.run(app);
  await app.sleep(350);
  // Focusing inside the frame can scroll the stage; keep the caption in view.
  window.scrollTo(0, 0);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  window.__sceneReady = true;
}

runScene().catch(error => {
  window.__sceneError = String(error?.stack || error);
});
