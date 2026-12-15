(function initViewerBridge() {
  function detectWebGL() {
    try {
      const canvas = document.createElement("canvas");
      return Boolean(
        window.WebGLRenderingContext &&
          (canvas.getContext("webgl2") || canvas.getContext("webgl"))
      );
    } catch (_) {
      return false;
    }
  }

  function prefersReducedMotion() {
    return (
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  class ViewerBridge {
    constructor(elements) {
      this.el = elements;
      this.webglSupported = detectWebGL();
      this.viewMode = this.webglSupported ? "3d" : "photo";
      this.scale = 1.0;
      this.zoom = 1.0;
      this.yawDeg = -10;
      this.pitchDeg = 4;
      this.autoRotate = false;
      this.rafId = null;
      this.currentProduct = null;
      this.currentModelPath = "assets/models/kain.glb";
      this.currentModelLabel = "Lembar Kain";
      this.needsReload = false;
      this.resizeObserver = null;

      this.initResizeObserver();
      this.initKeyboardControls();
      this.initPointerDrag();
      this.initThreeBridgeEvents();
    }

    initThreeBridgeEvents() {
      const syncViewerReady = () => {
        this.stopPreviewSpin();
        this.render();
        const rect = this.el.stage?.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          this.emit("resize", {
            width: Math.round(rect.width),
            height: Math.round(rect.height)
          });
        }
        this.emit("setScale", this.scale);
        this.emit("setAutoRotate", this.autoRotate);
        this.emit("setActive", this.webglSupported && this.viewMode === "3d");
        this.emitCurrentProduct();
      };

      window.addEventListener("batik:viewer-ready", syncViewerReady);
      if (window.Batik3DViewer) {
        syncViewerReady();
      }

      window.addEventListener("batik:viewer-status", (event) => {
        const message = event.detail?.message;
        if (message) {
          this.setStatusNote(message);
          this.setLoading(/^Memuat/.test(message));
        }
      });

      window.addEventListener("batik:viewer-fallback", (event) => {
        const reason = event.detail?.reason || "error";
        const message =
          event.detail?.message || "Tampilan 3D tidak tersedia. Menampilkan foto produk asli.";
        if (reason === "no-webgl" || reason === "init-error" || reason === "context-lost") {
          this.webglSupported = false;
        }
        if (reason === "load-error") {
          this.needsReload = true;
        }
        this.viewMode = "photo";
        this.setLoading(false);
        this.stopPreviewSpin();
        this.emit("setActive", false);
        this.render();
        this.setStatusNote(message);
      });

      window.addEventListener("batik:viewer-restored", (event) => {
        const message = event.detail?.message || "Tampilan 3D dipulihkan.";
        this.webglSupported = true;
        this.setViewMode("3d");
        this.setStatusNote(message);
      });
    }

    setLoading(isLoading) {
      if (!this.el.stage) return;
      this.el.stage.classList.toggle("is-loading", Boolean(isLoading));
      this.el.stage.setAttribute("aria-busy", String(Boolean(isLoading)));
    }

    initResizeObserver() {
      const stage = this.el.stage;
      if (!stage || typeof ResizeObserver === "undefined") return;
      this.resizeObserver = new ResizeObserver((entries) => {
        const rect = entries[0]?.contentRect;
        if (!rect || rect.width === 0 || rect.height === 0) return;
        this.emit("resize", {
          width: Math.round(rect.width),
          height: Math.round(rect.height)
        });
      });
      this.resizeObserver.observe(stage);
    }

    initKeyboardControls() {
      const target = this.el.stage;
      if (!target) return;
      target.addEventListener("keydown", (event) => {
        if (!this.webglSupported || this.viewMode !== "3d") return;
        const stepRad = Math.PI / 12;
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          this.rotateBy(-stepRad, 0);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          this.rotateBy(stepRad, 0);
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          this.rotateBy(0, -stepRad);
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          this.rotateBy(0, stepRad);
        } else if (event.key === "+" || event.key === "=") {
          event.preventDefault();
          this.zoomIn();
        } else if (event.key === "-") {
          event.preventDefault();
          this.zoomOut();
        } else if (event.key === "0") {
          event.preventDefault();
          this.resetView();
        }
      });
    }

    initPointerDrag() {
      const preview = this.el.placeholder;
      if (!preview) return;
      let dragging = false;
      let startX = 0;
      let startY = 0;

      preview.addEventListener("pointerdown", (event) => {
        if (window.Batik3DViewer || this.viewMode !== "3d") return;
        dragging = true;
        startX = event.clientX;
        startY = event.clientY;
        preview.setPointerCapture(event.pointerId);
      });

      preview.addEventListener("pointermove", (event) => {
        if (!dragging) return;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        startX = event.clientX;
        startY = event.clientY;
        this.yawDeg = Math.max(-45, Math.min(45, this.yawDeg + dx * 0.35));
        this.pitchDeg = Math.max(-22, Math.min(22, this.pitchDeg - dy * 0.25));
        this.applyPreviewTransform();
      });

      const endDrag = () => {
        dragging = false;
      };
      preview.addEventListener("pointerup", endDrag);
      preview.addEventListener("pointercancel", endDrag);
    }

    applyPreviewTransform() {
      const frame = this.el.previewFrame;
      if (!frame) return;
      const totalScale = (this.scale * this.zoom).toFixed(3);
      frame.style.transform = `rotateX(${this.pitchDeg.toFixed(1)}deg) rotateY(${this.yawDeg.toFixed(1)}deg) scale(${totalScale})`;
    }

    startPreviewSpin() {
      if (this.rafId || window.Batik3DViewer) return;
      let phase = 0;
      const tick = () => {
        if (!this.autoRotate || this.viewMode !== "3d" || window.Batik3DViewer) {
          this.rafId = null;
          return;
        }
        phase += 0.02;
        this.yawDeg = Math.sin(phase) * 26;
        this.applyPreviewTransform();
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    stopPreviewSpin() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    emit(action, payload) {
      const viewer = window.Batik3DViewer;
      if (viewer && typeof viewer[action] === "function") {
        viewer[action](payload);
      }
    }

    emitCurrentProduct() {
      if (!this.currentProduct || !this.webglSupported) return;
      this.needsReload = false;
      this.setLoading(true);
      this.emit("loadProduct", {
        product: this.currentProduct,
        modelUrl: window.BatikDataService.resolveAssetPath(this.currentModelPath),
        textureUrl: window.BatikDataService.resolveAssetPath(this.currentProduct.teksturDepan),
        backTextureUrl: this.currentProduct.teksturBelakang
          ? window.BatikDataService.resolveAssetPath(this.currentProduct.teksturBelakang)
          : ""
      });
    }

    setProduct(product, modelPath, modelLabel) {
      this.currentProduct = product;
      this.currentModelPath = modelPath || product.model || "assets/models/kain.glb";
      this.currentModelLabel = modelLabel || "Lembar Kain";

      if (!this.webglSupported) {
        this.viewMode = "photo";
      } else {
        this.emitCurrentProduct();
      }
      this.render();
    }

    setViewMode(mode) {
      if (mode === "3d" && !this.webglSupported) {
        this.viewMode = "photo";
      } else {
        this.viewMode = mode;
      }
      if (this.viewMode === "photo") {
        this.setLoading(false);
        this.stopPreviewSpin();
        this.emit("setActive", false);
      } else {
        this.emit("setActive", true);
        if (this.needsReload) {
          this.emitCurrentProduct();
        }
        if (this.autoRotate) {
          this.startPreviewSpin();
        }
      }
      this.render();
      this.setStatusNote(
        this.viewMode === "photo"
          ? "Menampilkan foto produk asli."
          : "Geser kain untuk memutar atau gunakan tombol kontrol."
      );
    }

    rotateBy(yaw, pitch) {
      this.yawDeg = Math.max(-45, Math.min(45, this.yawDeg + (yaw * 180) / Math.PI));
      this.pitchDeg = Math.max(-22, Math.min(22, this.pitchDeg + (pitch * 180) / Math.PI));
      this.applyPreviewTransform();
      this.emit("rotateBy", { yaw, pitch });
      const arah = yaw < 0 ? "kiri" : yaw > 0 ? "kanan" : pitch < 0 ? "atas" : "bawah";
      this.setStatusNote(`Kain diputar ke ${arah}.`);
    }

    setScale(value) {
      this.scale = Math.min(1.4, Math.max(0.7, Number(value) || 1.0));
      this.applyPreviewTransform();
      this.emit("setScale", this.scale);
      this.renderStatus();
    }

    setLightIntensity(value) {
      this.emit("setLightIntensity", Number(value));
    }

    setLightDirection(value) {
      this.emit("setLightDirection", Number(value));
    }

    resetLighting() {
      this.emit("resetLighting");
      this.setStatusNote("Pencahayaan kembali ke pengaturan awal.");
    }

    zoomIn() {
      this.zoom = Math.min(1.3, Number((this.zoom + 0.1).toFixed(2)));
      this.applyPreviewTransform();
      this.emit("zoomIn");
      this.setStatusNote("Tampilan diperbesar.");
    }

    zoomOut() {
      this.zoom = Math.max(0.8, Number((this.zoom - 0.1).toFixed(2)));
      this.applyPreviewTransform();
      this.emit("zoomOut");
      this.setStatusNote("Tampilan diperkecil.");
    }

    toggleAutoRotate() {
      if (!this.autoRotate && prefersReducedMotion()) {
        this.setStatusNote("Putar otomatis dinonaktifkan mengikuti pengaturan gerak perangkat Anda.");
        return;
      }
      this.autoRotate = !this.autoRotate;
      if (this.autoRotate) {
        this.startPreviewSpin();
      } else {
        this.stopPreviewSpin();
      }
      this.emit("setAutoRotate", this.autoRotate);
      this.renderStatus();
      this.setStatusNote(this.autoRotate ? "Putar otomatis aktif." : "Putar otomatis dihentikan.");
    }

    resetView() {
      this.scale = 1.0;
      this.zoom = 1.0;
      this.yawDeg = -10;
      this.pitchDeg = 4;
      this.autoRotate = false;
      this.stopPreviewSpin();
      if (this.el.scaleInput) this.el.scaleInput.value = "1";
      this.applyPreviewTransform();
      this.emit("resetView");
      this.renderStatus();
      this.setStatusNote("Tampilan kembali ke posisi awal.");
    }

    setStatusNote(message) {
      if (this.el.statusNote) {
        this.el.statusNote.textContent = message;
      }
    }

    renderStatus() {
      if (this.el.scaleValue) {
        this.el.scaleValue.textContent = `${Math.round(this.scale * 100)}%`;
      }
      if (this.el.autoRotateBtn) {
        this.el.autoRotateBtn.setAttribute("aria-pressed", String(this.autoRotate));
        const labelSpan = this.el.autoRotateBtn.querySelector("[data-label]");
        if (labelSpan) {
          labelSpan.textContent = this.autoRotate ? "Hentikan Putar" : "Putar Otomatis";
        }
      }
    }

    render() {
      const has3DModule = Boolean(window.Batik3DViewer);
      const fallback = !this.webglSupported;
      const showPhoto = fallback || this.viewMode === "photo";

      if (this.el.btn3D && this.el.btnPhoto) {
        this.el.btn3D.classList.toggle("is-active", !showPhoto);
        this.el.btn3D.setAttribute("aria-pressed", String(!showPhoto));
        this.el.btn3D.disabled = fallback;
        this.el.btnPhoto.classList.toggle("is-active", showPhoto);
        this.el.btnPhoto.setAttribute("aria-pressed", String(showPhoto));
      }

      if (this.el.webglBadge) {
        const motifName = this.currentProduct ? this.currentProduct.nama : "Kain Batik";
        this.el.webglBadge.className = "viewer-mode-label";
        this.el.webglBadge.textContent = showPhoto
          ? `${motifName}, Foto Asli`
          : `${motifName}, ${this.currentModelLabel}`;
      }

      if (this.el.canvas) {
        this.el.canvas.hidden = showPhoto || !has3DModule;
      }

      if (this.el.photoStage && this.currentProduct) {
        this.el.photoStage.hidden = !showPhoto;
        const firstPhoto =
          (this.currentProduct.fotoAsli && this.currentProduct.fotoAsli[0]) ||
          this.currentProduct.teksturDepan;
        if (this.el.photoImg) {
          this.el.photoImg.src = window.BatikDataService.resolveAssetPath(firstPhoto);
          this.el.photoImg.alt = `Foto asli ${this.currentProduct.nama}`;
        }
        if (this.el.photoCaption) {
          this.el.photoCaption.textContent = `Foto asli: ${this.currentProduct.nama}`;
        }
      }

      if (this.el.placeholder) {
        this.el.placeholder.hidden = showPhoto || has3DModule;
        if (this.el.placeholderSwatch && this.currentProduct) {
          this.el.placeholderSwatch.src = window.BatikDataService.resolveAssetPath(
            this.currentProduct.teksturDepan
          );
          this.el.placeholderSwatch.alt = `Corak ${this.currentProduct.nama}`;
        }
        this.applyPreviewTransform();
      }

      if (this.el.controlsBar) {
        document.querySelectorAll("[data-3d-only]").forEach((ctrl) => {
          ctrl.disabled = showPhoto;
        });
      }

      this.renderStatus();
      if (this.el.statusModel) {
        this.el.statusModel.textContent = `Bentuk: ${this.currentModelLabel}`;
      }
      if (!this.el.statusNote?.textContent) {
        this.setStatusNote(
          showPhoto
            ? "Menampilkan foto produk asli."
            : "Geser kain untuk memutar atau gunakan tombol kontrol."
        );
      }
    }
  }

  window.BatikViewerBridge = ViewerBridge;
})();
