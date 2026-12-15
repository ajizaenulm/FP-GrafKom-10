import {
  isWebGLAvailable,
  attachContextListeners,
  notifyStatus,
  notifyFallback,
  notifyRestored
} from "./fallback.js";
import { createSceneContext } from "./scene.js";
import { setupLighting } from "./lighting.js?v=3";
import { createControls } from "./controls.js";
import { createModelLoader } from "./modelLoader.js?v=4";

function initBatik3DViewer() {
  const canvas = document.getElementById("batik-3d-canvas");
  if (!canvas) return;

  if (!isWebGLAvailable()) {
    notifyFallback("no-webgl", "Perangkat tidak mendukung WebGL. Menampilkan foto produk asli.");
    return;
  }

  let sceneCtx;
  try {
    sceneCtx = createSceneContext(canvas);
  } catch (err) {
    console.error("[Batik3DViewer] Gagal menginisialisasi WebGLRenderer:", err);
    notifyFallback("init-error", "Tampilan 3D tidak dapat dimulai. Menampilkan foto produk asli.");
    return;
  }

  const lighting = setupLighting(sceneCtx.scene, sceneCtx.renderer);
  const cameraControls = createControls(sceneCtx.camera, canvas);
  const loader = createModelLoader(sceneCtx.renderer);

  let activeModelEntry = null;
  let currentScale = 1.0;
  let loadToken = 0;
  let rafId = null;
  let isActive = true;
  let isContextLost = false;
  let isDisposed = false;

  function renderFrame() {
    if (isDisposed || !isActive || isContextLost || document.hidden) {
      rafId = null;
      return;
    }
    cameraControls.update();
    sceneCtx.renderer.render(sceneCtx.scene, sceneCtx.camera);
    rafId = requestAnimationFrame(renderFrame);
  }

  function startLoop() {
    if (rafId !== null || isDisposed || !isActive || isContextLost || document.hidden) return;
    rafId = requestAnimationFrame(renderFrame);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  const detachContext = attachContextListeners(canvas, {
    onLost: () => {
      isContextLost = true;
      stopLoop();
      notifyFallback("context-lost", "Koneksi grafis 3D terputus. Beralih ke foto produk asli.");
    },
    onRestored: () => {
      isContextLost = false;
      notifyRestored("Tampilan 3D dipulihkan.");
    }
  });

  // [fn] handleVisibility: jeda render saat tab browser tidak aktif
  const handleVisibility = () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  };
  document.addEventListener("visibilitychange", handleVisibility);

  function syncShadowFloor() {
    if (!activeModelEntry) return;
    lighting.setShadowFloorY(-activeModelEntry.normalizedHalfHeight * currentScale);
  }

  async function loadProduct({ product, modelUrl, textureUrl, backTextureUrl } = {}) {
    if (isDisposed || !modelUrl) return;
    // Abaikan hasil load lama jika pengguna sudah berpindah produk.
    const token = ++loadToken;
    const motifName = product?.nama || "kain batik";
    notifyStatus(`Memuat model 3D untuk ${motifName}...`);

    try {
      const entry = await loader.loadProductAsset({
        modelUrl,
        textureUrl,
        backTextureUrl,
        product
      });
      if (isDisposed || token !== loadToken) return;

      if (activeModelEntry && activeModelEntry !== entry) {
        sceneCtx.scene.remove(activeModelEntry.pivot);
      }

      activeModelEntry = entry;
      activeModelEntry.pivot.scale.setScalar(currentScale);
      syncShadowFloor();

      if (!activeModelEntry.pivot.parent) {
        sceneCtx.scene.add(activeModelEntry.pivot);
      }

      startLoop();
      notifyStatus("Geser kain untuk memutar atau gunakan tombol kontrol.");
    } catch (err) {
      if (token !== loadToken) return;
      console.error("[Batik3DViewer] Gagal memuat aset 3D:", err);
      notifyFallback("load-error", "Model 3D gagal dimuat. Menampilkan foto produk asli.");
    }
  }

  function rotateBy(payload = {}) {
    const yaw = Number(payload.yaw) || 0;
    const pitch = Number(payload.pitch) || 0;
    cameraControls.rotateBy(yaw, pitch);
  }

  function resize(payload = {}) {
    if (isDisposed) return;
    const width = Number(payload.width) || canvas.parentElement?.clientWidth || 640;
    const height = Number(payload.height) || canvas.parentElement?.clientHeight || 480;
    sceneCtx.resize(width, height);
  }

  function setScale(scale) {
    const clamped = Math.min(1.4, Math.max(0.7, Number(scale) || 1.0));
    currentScale = clamped;
    if (activeModelEntry) {
      activeModelEntry.pivot.scale.setScalar(clamped);
      syncShadowFloor();
    }
  }

  function zoomIn() {
    cameraControls.zoomIn();
  }

  function zoomOut() {
    cameraControls.zoomOut();
  }

  function setAutoRotate(enabled) {
    cameraControls.setAutoRotate(enabled);
  }

  function resetView() {
    currentScale = 1.0;
    if (activeModelEntry) {
      activeModelEntry.pivot.scale.setScalar(1.0);
      syncShadowFloor();
    }
    cameraControls.resetView();
  }

  function setActive(active) {
    isActive = Boolean(active);
    if (isActive) {
      startLoop();
    } else {
      stopLoop();
    }
  }

  // [fn] handlePageHide: bebaskan resource hanya saat halaman benar-benar dibuang (bukan BFCache)
  const handlePageHide = (event) => {
    if (event.persisted) {
      stopLoop();
      return;
    }
    dispose();
  };

  // [fn] handlePageShow: lanjutkan render saat halaman dipulihkan dari BFCache (tombol Back)
  const handlePageShow = (event) => {
    if (event.persisted && !isDisposed) {
      startLoop();
    }
  };

  // [fn] dispose: bersihkan seluruh resource WebGL saat halaman ditutup
  function dispose() {
    if (isDisposed) return;
    isDisposed = true;
    stopLoop();
    document.removeEventListener("visibilitychange", handleVisibility);
    window.removeEventListener("pagehide", handlePageHide);
    window.removeEventListener("pageshow", handlePageShow);
    detachContext();
    if (activeModelEntry) {
      sceneCtx.scene.remove(activeModelEntry.pivot);
      activeModelEntry = null;
    }
    loader.disposeAll();
    cameraControls.dispose();
    lighting.dispose();
    sceneCtx.dispose();
  }

  window.addEventListener("pagehide", handlePageHide);
  window.addEventListener("pageshow", handlePageShow);

  function setLightIntensity(percent) {
    lighting.setIntensity(percent);
  }

  function setLightDirection(degrees) {
    lighting.setDirection(degrees);
  }

  function resetLighting() {
    lighting.reset();
  }

  window.Batik3DViewer = {
    loadProduct,
    setLightIntensity,
    setLightDirection,
    resetLighting,
    lightDefaults: { intensity: 100, direction: lighting.defaultDirection },
    rotateBy,
    resize,
    setScale,
    zoomIn,
    zoomOut,
    setAutoRotate,
    resetView,
    setActive,
    dispose
  };

  startLoop();
  window.dispatchEvent(new CustomEvent("batik:viewer-ready"));
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initBatik3DViewer, { once: true });
} else {
  initBatik3DViewer();
}
