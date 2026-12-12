import {
  isWebGLAvailable,
  attachContextListeners,
  notifyStatus,
  notifyFallback
} from "./fallback.js";
import { createSceneContext } from "./scene.js";
import { setupLighting } from "./lighting.js";
import { createControls } from "./controls.js";
import { createModelLoader } from "./modelLoader.js?v=2";

// [fn] initBatik3DViewer: inisialisasi utama viewer 3D dan registrasi window.Batik3DViewer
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

  // [fn] renderFrame: loop render per frame
  function renderFrame() {
    if (isDisposed || !isActive || isContextLost || document.hidden) {
      rafId = null;
      return;
    }
    cameraControls.update();
    sceneCtx.renderer.render(sceneCtx.scene, sceneCtx.camera);
    rafId = requestAnimationFrame(renderFrame);
  }

  // [fn] startLoop: mulai animasi requestAnimationFrame
  function startLoop() {
    if (rafId !== null || isDisposed || !isActive || isContextLost || document.hidden) return;
    rafId = requestAnimationFrame(renderFrame);
  }

  // [fn] stopLoop: hentikan animasi requestAnimationFrame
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
      startLoop();
      notifyStatus("Tampilan 3D dipulihkan.");
    }
  });

  // [fn] handleVisibility: jeda render saat tab browser tidak aktif
  // [fn] syncStageSize: sinkronkan ukuran kanvas dengan .viewer-stage (termasuk saat resize mobile)
  function syncStageSize() {
    if (isDisposed) return;
    const stage = canvas.parentElement;
    const rect = stage?.getBoundingClientRect();
    const width = Math.round(rect?.width || stage?.clientWidth || 0);
    const height = Math.round(rect?.height || stage?.clientHeight || 0);
    if (width > 0 && height > 0) {
      sceneCtx.resize(width, height);
    }
  }

  let stageObserver = null;
  if (canvas.parentElement && typeof ResizeObserver !== "undefined") {
    stageObserver = new ResizeObserver(() => syncStageSize());
    stageObserver.observe(canvas.parentElement);
  }
  window.addEventListener("resize", syncStageSize);

  const handleVisibility = () => {
    if (document.hidden) {
      stopLoop();
    } else {
      startLoop();
    }
  };
  document.addEventListener("visibilitychange", handleVisibility);

  // [fn] syncShadowFloor: posisikan bidang contact shadow tepat di bawah model aktif
  function syncShadowFloor() {
    if (!activeModelEntry) return;
    lighting.setShadowFloorY(-activeModelEntry.normalizedHalfHeight * currentScale);
  }

  // [fn] loadProduct: muat model .glb dan tekstur motif terpilih
  async function loadProduct({ product, modelUrl, textureUrl, backTextureUrl } = {}) {
    if (isDisposed || !modelUrl) return;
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

  // [fn] rotateBy: teruskan rotasi kamera dari UI
  function rotateBy(payload = {}) {
    const yaw = Number(payload.yaw) || 0;
    const pitch = Number(payload.pitch) || 0;
    cameraControls.rotateBy(yaw, pitch);
  }

  // [fn] resize: sesuaikan ukuran kanvas saat stage berubah
  function resize(payload = {}) {
    if (isDisposed) return;
    const width = Number(payload.width) || canvas.parentElement?.clientWidth || 640;
    const height = Number(payload.height) || canvas.parentElement?.clientHeight || 480;
    sceneCtx.resize(width, height);
  }

  // [fn] setScale: atur skala model 3D dari slider Ukuran
  function setScale(scale) {
    const clamped = Math.min(1.4, Math.max(0.7, Number(scale) || 1.0));
    currentScale = clamped;
    if (activeModelEntry) {
      activeModelEntry.pivot.scale.setScalar(clamped);
      syncShadowFloor();
    }
  }

  // [fn] zoomIn: perbesar tampilan
  function zoomIn() {
    cameraControls.zoomIn();
  }

  // [fn] zoomOut: perkecil tampilan
  function zoomOut() {
    cameraControls.zoomOut();
  }

  // [fn] setAutoRotate: aktif/nonaktifkan putar otomatis
  function setAutoRotate(enabled) {
    cameraControls.setAutoRotate(enabled);
  }

  // [fn] resetView: kembalikan skala dan kamera ke posisi awal
  function resetView() {
    currentScale = 1.0;
    if (activeModelEntry) {
      activeModelEntry.pivot.scale.setScalar(1.0);
      syncShadowFloor();
    }
    cameraControls.resetView();
  }

  // [fn] setActive: aktif/nonaktifkan render loop (mode 3D vs Foto Asli)
  function setActive(active) {
    isActive = Boolean(active);
    if (isActive) {
      startLoop();
    } else {
      stopLoop();
    }
  }

  // [fn] dispose: bersihkan seluruh resource WebGL saat halaman ditutup
  function dispose() {
    if (isDisposed) return;
    isDisposed = true;
    stopLoop();
    document.removeEventListener("visibilitychange", handleVisibility);
    window.removeEventListener("resize", syncStageSize);
    if (stageObserver) {
      stageObserver.disconnect();
      stageObserver = null;
    }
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

  window.addEventListener("pagehide", dispose, { once: true });
  window.addEventListener("beforeunload", dispose, { once: true });

  window.Batik3DViewer = {
    loadProduct,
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
