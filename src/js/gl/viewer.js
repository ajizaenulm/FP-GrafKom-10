/* Penampil 3D Batik Tin Gundih (window.Batik3DViewer), memenuhi kontrak yang dipakai viewer-bridge.js:
   loadProduct, rotateBy, resize, setScale, zoomIn, zoomOut, setAutoRotate, resetView.

   Elemen grafika komputer yang diterapkan:
   1. Transformasi    : translasi (memusatkan model), skala (ukuran), rotasi X/Y (putar model) -> matriks model
   2. Kamera          : proyeksi perspektif + lookAt sederhana; zoom = jarak kamera dengan batas aman
   3. Pencahayaan     : lihat renderer.js (ambient, key, fill, specular, sheen)
   4. Pemetaan tekstur: koordinat UV model GLB + foto motif batik (repeat cermin, skala UV per model)
   5. Interaksi       : drag/sentuh untuk memutar, pinch/scroll untuk zoom, tombol & keyboard dari viewer-bridge */

(function initBatikViewer() {
  const canvas = document.querySelector("[data-viewer-canvas]");
  if (!canvas || !window.BatikGLRenderer || !window.BatikGLBLoader) return;

  const M = window.BatikGLMath.mat4;
  const GLB = window.BatikGLBLoader;

  /* Penyesuaian per model. uv = [skalaU, skalaV, offsetU, offsetV] menentukan seberapa besar motif
     tampak di permukaan: nilai lebih kecil = motif lebih besar. Disetel agar motif batik terlihat
     proporsional pada tiap bentuk (kemeja, blus, gaun, tas tote, dan lembar kain). */
  const PRESETS = {
    "kain.glb": { uv: [1, 1, 0, 0], roughness: 0.85 },
    "shirt_sketchfab.glb": { uv: [1, 1, 0, 0], roughness: 0.85 },
    "blue_blouse.glb": { uv: [1, 1, 0, 0], roughness: 0.85 },
    "dress_sketchfab.glb": { uv: [0.16, 0.16, 0.5, 0.5], roughness: 0.85 },
    "totebag_dns.glb": { uv: [1, 1, 0, 0], roughness: 0.85 }
  };
  const DEFAULT_PRESET = { uv: [1, 1, 0, 0], roughness: 0.85 };
  const NEUTRAL_COLOR = [0.82, 0.8, 0.75];

  const FOV_Y = (32 * Math.PI) / 180;
  const HOME = { yaw: -0.17, pitch: 0.07, zoom: 1, scale: 1 };
  const ZOOM_MIN = 0.45;
  const ZOOM_MAX = 1.6;
  const PITCH_LIMIT = (80 * Math.PI) / 180;
  const AUTO_ROTATE_SPEED = 0.55; // rad/detik

  let renderer;
  try {
    renderer = new window.BatikGLRenderer(canvas);
  } catch (err) {
    console.warn("[Batik3D] WebGL tidak dapat dipakai, memakai pratinjau 2D.", err);
    return;
  }

  const state = {
    yaw: HOME.yaw, pitch: HOME.pitch, zoom: HOME.zoom, scale: HOME.scale,
    targetYaw: HOME.yaw, targetPitch: HOME.pitch, targetZoom: HOME.zoom, targetScale: HOME.scale,
    autoRotate: false,
    model: null,
    modelUrl: "",
    image: null,
    imageUrl: "",
    preset: DEFAULT_PRESET,
    fit: { radius: 1, center: [0, 0, 0], halfW: 1, halfH: 1 },
    loadToken: 0,
    rafId: 0,
    lastTime: 0,
    dragging: false,
    contextLost: false,
    failed: false
  };

  const stage = canvas.closest("[data-viewer-stage]") || canvas.parentElement;
  canvas.style.touchAction = "none";
  canvas.style.cursor = "grab";
  canvas.dataset.glState = "idle";

  function notify(message) {
    window.dispatchEvent(new CustomEvent("batik:viewer-status", { detail: { message } }));
  }

  function basename(url) {
    return (url || "").split("?")[0].split("/").pop();
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  /* ---------- Ukuran kanvas ---------- */
  function syncCanvasSize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * dpr);
    const h = Math.round(canvas.clientHeight * dpr);
    if (w < 2 || h < 2) return false;
    renderer.resize(w, h);
    return true;
  }

  /* ---------- Pembingkaian kamera ---------- */
  function computeFit(model) {
    const { min, max, center } = model.bbox;
    const dx = max[0] - min[0];
    const dy = max[1] - min[1];
    const dz = max[2] - min[2];
    // Setengah lebar (jangkauan putar pada sumbu Y) dan setengah tinggi; skala dinormalisasi
    // sehingga sisi terbesar bernilai 1, lalu jarak kamera dihitung terpisah untuk lebar & tinggi.
    const halfW = Math.max(Math.hypot(dx, dz) / 2, 1e-4);
    const halfH = Math.max(dy / 2, 1e-4);
    const radius = Math.max(halfW, halfH);
    return { radius, center, halfW: halfW / radius, halfH: halfH / radius };
  }

  function baseDistance(aspect) {
    const tanV = Math.tan(FOV_Y / 2);
    const tanH = tanV * aspect;
    const { halfW, halfH } = state.fit;
    return Math.max(halfH / tanV, halfW / tanH) * 1.12 + 0.15;
  }

  /* ---------- Render ---------- */
  function draw() {
    if (!state.model || state.contextLost || !syncCanvasSize()) return;
    const aspect = canvas.width / canvas.height;
    const dist = baseDistance(aspect) * state.zoom;

    const { radius, center } = state.fit;
    const normalize = M.scaling(state.scale / radius, state.scale / radius, state.scale / radius);
    const recenter = M.translation(-center[0], -center[1], -center[2]);
    const rotate = M.multiply(M.rotationX(state.pitch), M.rotationY(state.yaw));
    const model = M.multiply(rotate, M.multiply(normalize, recenter));

    renderer.draw({
      model,
      view: M.translation(0, 0, -dist),
      projection: M.perspective(FOV_Y, aspect, Math.max(0.05, dist - 3), dist + 3),
      normalMatrix: M.normalMatrix(model),
      uvTransform: new Float32Array(state.preset.uv),
      baseColor: NEUTRAL_COLOR,
      roughness: state.preset.roughness
    });
  }

  function needsAnimation() {
    return (
      state.autoRotate ||
      Math.abs(state.targetYaw - state.yaw) > 1e-3 ||
      Math.abs(state.targetPitch - state.pitch) > 1e-3 ||
      Math.abs(state.targetZoom - state.zoom) > 1e-3 ||
      Math.abs(state.targetScale - state.scale) > 1e-3
    );
  }

  function frame(time) {
    state.rafId = 0;
    const dt = Math.min(0.05, (time - (state.lastTime || time)) / 1000);
    state.lastTime = time;

    if (state.autoRotate && !state.dragging) state.targetYaw += AUTO_ROTATE_SPEED * dt;
    const k = 1 - Math.exp(-dt * 16);
    state.yaw += (state.targetYaw - state.yaw) * k;
    state.pitch += (state.targetPitch - state.pitch) * k;
    state.zoom += (state.targetZoom - state.zoom) * k;
    state.scale += (state.targetScale - state.scale) * k;

    draw();
    if (needsAnimation()) {
      state.rafId = requestAnimationFrame(frame);
    } else {
      state.lastTime = 0;
    }
  }

  function requestRender() {
    if (!state.rafId && !state.contextLost) state.rafId = requestAnimationFrame(frame);
  }

  /* ---------- Pemuatan aset ---------- */
  const imageCache = new Map();
  function loadImage(url) {
    if (!imageCache.has(url)) {
      const promise = new Promise((resolve, reject) => {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("Tekstur motif gagal dimuat"));
        img.src = url;
      }).catch((err) => {
        imageCache.delete(url);
        throw err;
      });
      imageCache.set(url, promise);
    }
    return imageCache.get(url);
  }

  async function loadProduct({ modelUrl, textureUrl } = {}) {
    if (state.failed || !modelUrl) return;
    const token = ++state.loadToken;
    canvas.dataset.glState = "loading";
    notify("Memuat model 3D...");

    let model;
    let image = null;
    let textureError = false;
    try {
      const [m, img] = await Promise.all([
        GLB.load(modelUrl),
        textureUrl
          ? loadImage(textureUrl).catch((e) => {
              textureError = true;
              console.warn("[Batik3D]", e.message);
              return null;
            })
          : Promise.resolve(null)
      ]);
      model = m;
      image = img;
    } catch (err) {
      if (token !== state.loadToken) return;
      console.warn("[Batik3D] Model gagal dimuat", err);
      canvas.dataset.glState = "error";
      fail("Model 3D gagal dimuat. Menampilkan pratinjau kain.");
      return;
    }
    if (token !== state.loadToken) return; // permintaan lebih baru sudah masuk

    try {
      if (model !== state.model) {
        renderer.setMesh(model);
        state.model = model;
        state.fit = computeFit(model);
      }
      state.modelUrl = modelUrl;
      state.preset = PRESETS[basename(modelUrl)] || DEFAULT_PRESET;

      if (image !== state.image) {
        renderer.setTexture(image);
        state.image = image;
      }
      state.imageUrl = textureUrl || "";
    } catch (err) {
      console.warn("[Batik3D] Gagal menyiapkan render", err);
      canvas.dataset.glState = "error";
      fail("Tampilan 3D tidak dapat disiapkan. Menampilkan pratinjau kain.");
      return;
    }

    canvas.dataset.glState = "ready";
    canvas.dataset.glModel = basename(modelUrl);
    notify(
      textureError
        ? "Tekstur motif tidak dapat dimuat; kain ditampilkan polos."
        : "Geser untuk memutar. Klik area tampilan lalu gunakan scroll atau tombol Perbesar untuk zoom."
    );
    draw();
    requestRender();
  }

  /* ---------- Kegagalan: kembali ke pratinjau 2D ---------- */
  function fail(message) {
    state.failed = true;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = 0;
    try {
      renderer.dispose();
    } catch (_) {
      /* diabaikan */
    }
    window.Batik3DViewer = null;
    window.dispatchEvent(new CustomEvent("batik:viewer-failed", { detail: { message } }));
  }

  /* ---------- API publik (kontrak viewer-bridge) ---------- */
  const api = {
    loadProduct,
    rotateBy({ yaw = 0, pitch = 0 } = {}) {
      state.targetYaw += yaw;
      state.targetPitch = clamp(state.targetPitch + pitch, -PITCH_LIMIT, PITCH_LIMIT);
      requestRender();
    },
    resize() {
      if (syncCanvasSize()) requestRender();
    },
    setScale(value) {
      state.targetScale = clamp(Number(value) || 1, 0.7, 1.4);
      requestRender();
    },
    zoomIn() {
      state.targetZoom = clamp(state.targetZoom * 0.85, ZOOM_MIN, ZOOM_MAX);
      requestRender();
    },
    zoomOut() {
      state.targetZoom = clamp(state.targetZoom / 0.85, ZOOM_MIN, ZOOM_MAX);
      requestRender();
    },
    setAutoRotate(enabled) {
      state.autoRotate = Boolean(enabled);
      state.lastTime = 0;
      requestRender();
    },
    resetView() {
      state.autoRotate = false;
      // Putaran penuh dikembalikan lewat jalur terpendek agar tidak berputar berkali-kali
      const turns = Math.round((state.targetYaw - HOME.yaw) / (Math.PI * 2));
      state.targetYaw = HOME.yaw + turns * Math.PI * 2;
      state.targetPitch = HOME.pitch;
      state.targetZoom = HOME.zoom;
      state.targetScale = HOME.scale;
      requestRender();
    },
    getState() {
      return {
        yaw: state.yaw, pitch: state.pitch, zoom: state.zoom, scale: state.scale,
        autoRotate: state.autoRotate, model: basename(state.modelUrl),
        glState: canvas.dataset.glState
      };
    }
  };
  window.Batik3DViewer = api;

  /* ---------- Interaksi pointer: drag memutar, dua jari mencubit untuk zoom ---------- */
  const pointers = new Map();
  let pinchStart = null;

  canvas.addEventListener("pointerdown", (event) => {
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    canvas.setPointerCapture(event.pointerId);
    state.dragging = true;
    canvas.style.cursor = "grabbing";
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinchStart = { dist: Math.hypot(a.x - b.x, a.y - b.y), zoom: state.targetZoom };
    }
  });

  canvas.addEventListener("pointermove", (event) => {
    const prev = pointers.get(event.pointerId);
    if (!prev) return;
    const cur = { x: event.clientX, y: event.clientY };

    if (pointers.size === 1) {
      state.targetYaw += (cur.x - prev.x) * 0.009;
      state.targetPitch = clamp(state.targetPitch + (cur.y - prev.y) * 0.007, -PITCH_LIMIT, PITCH_LIMIT);
    }
    pointers.set(event.pointerId, cur);

    if (pointers.size === 2 && pinchStart) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      state.targetZoom = clamp(pinchStart.zoom * (pinchStart.dist / d), ZOOM_MIN, ZOOM_MAX);
    }
    requestRender();
  });

  function endPointer(event) {
    pointers.delete(event.pointerId);
    pinchStart = null;
    if (pointers.size === 0) {
      state.dragging = false;
      canvas.style.cursor = "grab";
    }
  }
  canvas.addEventListener("pointerup", endPointer);
  canvas.addEventListener("pointercancel", endPointer);

  // Scroll untuk zoom hanya saat area tampilan difokuskan (atau Ctrl/cubit trackpad),
  // supaya halaman tetap bisa digulir normal.
  canvas.addEventListener(
    "wheel",
    (event) => {
      if (!(event.ctrlKey || event.metaKey || document.activeElement === stage)) return;
      event.preventDefault();
      const factor = Math.exp(event.deltaY * 0.0015);
      state.targetZoom = clamp(state.targetZoom * factor, ZOOM_MIN, ZOOM_MAX);
      requestRender();
    },
    { passive: false }
  );

  /* ---------- Ukuran, visibilitas, dan context lost ---------- */
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => {
      if (syncCanvasSize()) requestRender();
    }).observe(canvas);
  } else {
    window.addEventListener("resize", () => api.resize());
  }

  canvas.addEventListener("webglcontextlost", (event) => {
    event.preventDefault();
    state.contextLost = true;
    if (state.rafId) cancelAnimationFrame(state.rafId);
    state.rafId = 0;
  });

  canvas.addEventListener("webglcontextrestored", () => {
    try {
      renderer = new window.BatikGLRenderer(canvas);
      if (state.model) renderer.setMesh(state.model);
      if (state.image) renderer.setTexture(state.image);
      state.contextLost = false;
      requestRender();
    } catch (err) {
      fail("Tampilan 3D terhenti. Menampilkan pratinjau kain.");
    }
  });
})();
