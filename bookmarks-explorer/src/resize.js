import { $ } from "./dom.js";
import { clamp, persist, state } from "./state.js";
import { applyPreviewLayout, PREVIEW_MIN_WIDTH } from "./preview.js";

const FOLDER_MIN = 160;
const FOLDER_MAX = 520;

export function applyFolderPaneWidth() {
  const max = Math.min(FOLDER_MAX, Math.max(FOLDER_MIN, window.innerWidth - 420));
  state.layout.folderPaneWidth = clamp(state.layout.folderPaneWidth, FOLDER_MIN, max, 255);
  $("#appShell").style.setProperty("--folder-pane-width", `${state.layout.folderPaneWidth}px`);
}

// Pointer-captured drag so fast mouse movement never "drops" the divider.
function makeResizer(handle, { onMove, onEnd, onReset }) {
  handle.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    handle.classList.add("is-dragging");
    document.body.classList.add("is-resizing");
    const startX = event.clientX;
    let frame = null;
    let lastX = startX;
    const move = moveEvent => {
      lastX = moveEvent.clientX;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = null;
        onMove(lastX - startX);
      });
    };
    const up = () => {
      cancelAnimationFrame(frame);
      onMove(lastX - startX);
      handle.classList.remove("is-dragging");
      document.body.classList.remove("is-resizing");
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      onEnd();
    };
    onMove.start?.();
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
  });
  handle.addEventListener("dblclick", onReset);
}

export function initResizers() {
  let folderStart = 0;
  const folderMove = delta => {
    state.layout.folderPaneWidth = folderStart + delta;
    applyFolderPaneWidth();
  };
  folderMove.start = () => {
    folderStart = state.layout.folderPaneWidth;
  };
  makeResizer($("#folderResizer"), {
    onMove: folderMove,
    onEnd: () => persist({ folderPaneWidth: state.layout.folderPaneWidth }),
    onReset: () => {
      state.layout.folderPaneWidth = 255;
      applyFolderPaneWidth();
      persist({ folderPaneWidth: 255 });
    }
  });

  let previewStart = 0;
  const previewMove = delta => {
    state.preview.width = Math.max(PREVIEW_MIN_WIDTH, previewStart - delta);
    applyPreviewLayout();
  };
  previewMove.start = () => {
    previewStart = state.preview.width;
  };
  makeResizer($("#previewResizer"), {
    onMove: previewMove,
    onEnd: () => persist({ previewWidth: state.preview.width }),
    onReset: () => {
      state.preview.width = 380;
      applyPreviewLayout();
      persist({ previewWidth: 380 });
    }
  });

  window.addEventListener("resize", () => {
    applyFolderPaneWidth();
    if (state.preview.open) applyPreviewLayout();
  });
}
