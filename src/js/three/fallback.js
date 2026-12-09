// [fn] isWebGLAvailable: cek dukungan WebGL browser
export function isWebGLAvailable() {
  try {
    const testCanvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (testCanvas.getContext("webgl2") || testCanvas.getContext("webgl"))
    );
  } catch (_) {
    return false;
  }
}

// [fn] attachContextListeners: pasang listener context lost & restored
export function attachContextListeners(canvas, { onLost, onRestored } = {}) {
  if (!canvas) return () => {};

  const handleLost = (event) => {
    event.preventDefault();
    if (typeof onLost === "function") onLost(event);
  };

  const handleRestored = (event) => {
    if (typeof onRestored === "function") onRestored(event);
  };

  canvas.addEventListener("webglcontextlost", handleLost, false);
  canvas.addEventListener("webglcontextrestored", handleRestored, false);

  return () => {
    canvas.removeEventListener("webglcontextlost", handleLost, false);
    canvas.removeEventListener("webglcontextrestored", handleRestored, false);
  };
}

// [fn] notifyStatus: kirim pesan status ke UI
export function notifyStatus(message) {
  window.dispatchEvent(
    new CustomEvent("batik:viewer-status", {
      detail: { message }
    })
  );
}

// [fn] notifyFallback: picu alih tampilan ke foto asli
export function notifyFallback(reason, message) {
  window.dispatchEvent(
    new CustomEvent("batik:viewer-fallback", {
      detail: { reason, message }
    })
  );
}

// [fn] notifyRestored: beri tahu UI bahwa konteks WebGL telah pulih
export function notifyRestored(message) {
  window.dispatchEvent(
    new CustomEvent("batik:viewer-restored", {
      detail: { message }
    })
  );
}
