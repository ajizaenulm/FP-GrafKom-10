/* Bridge antara antarmuka frontend (src/js/ui/) dan modul Three.js (src/js/three/).
   Menangani deteksi WebGL, kontrol toolbar, mode 3D vs Foto Asli, dan fallback aman. */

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

  class ViewerBridge {
    constructor(elements) {
      this.el = elements;
      this.webglSupported = detectWebGL();
      this.simulatedFallback = false;
      this.viewMode = this.webglSupported ? "3d" : "photo";
      this.scale = 1.0;
      this.autoRotate = false;
      this.currentProduct = null;
      this.currentModelPath = "assets/models/kain.glb";
    }

    isFallbackActive() {
      return !this.webglSupported || this.simulatedFallback;
    }

    emit(action, payload) {
      window.dispatchEvent(
        new CustomEvent("batik:viewer-command", {
          detail: { action, payload }
        })
      );
      const viewer = window.Batik3DViewer;
      if (viewer && typeof viewer[action] === "function") {
        viewer[action](payload);
      }
    }

    setProduct(product, modelPath) {
      this.currentProduct = product;
      this.currentModelPath = modelPath || product.model || "assets/models/kain.glb";

      if (this.isFallbackActive()) {
        this.viewMode = "photo";
      } else {
        this.emit("loadProduct", {
          product,
          modelUrl: window.BatikDataService.resolveAssetPath(this.currentModelPath),
          textureUrl: window.BatikDataService.resolveAssetPath(product.teksturDepan)
        });
      }
      this.render();
    }

    setViewMode(mode) {
      if (mode === "3d" && this.isFallbackActive()) {
        this.viewMode = "photo";
      } else {
        this.viewMode = mode;
      }
      this.render();
    }

    setScale(value) {
      this.scale = Math.min(1.4, Math.max(0.7, Number(value) || 1.0));
      this.emit("setScale", this.scale);
      this.renderStatus();
    }

    zoomIn() {
      this.emit("zoomIn");
      this.setStatusNote("Zoom diperbesar.");
    }

    zoomOut() {
      this.emit("zoomOut");
      this.setStatusNote("Zoom diperkecil.");
    }

    toggleAutoRotate() {
      this.autoRotate = !this.autoRotate;
      this.emit("setAutoRotate", this.autoRotate);
      this.renderStatus();
    }

    resetView() {
      this.scale = 1.0;
      this.autoRotate = false;
      if (this.el.scaleInput) this.el.scaleInput.value = "1";
      this.emit("resetView");
      this.renderStatus();
      this.setStatusNote("Posisi kamera dan skala di-reset ke awal.");
    }

    toggleSimulatedFallback() {
      this.simulatedFallback = !this.simulatedFallback;
      this.viewMode = this.isFallbackActive() ? "photo" : "3d";
      this.render();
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
        this.el.autoRotateBtn.textContent = this.autoRotate ? "Hentikan Putar" : "Putar Otomatis";
      }
      if (this.el.fallbackToggleBtn) {
        this.el.fallbackToggleBtn.textContent = this.simulatedFallback
          ? "Keluar Simulasi Fallback"
          : "Uji Fallback Foto";
      }
    }

    render() {
      const has3DModule = Boolean(window.Batik3DViewer);
      const fallback = this.isFallbackActive();
      const showPhoto = fallback || this.viewMode === "photo";

      if (this.el.btn3D && this.el.btnPhoto) {
        this.el.btn3D.classList.toggle("is-active", !showPhoto);
        this.el.btn3D.disabled = fallback;
        this.el.btnPhoto.classList.toggle("is-active", showPhoto);
      }

      if (this.el.webglBadge) {
        if (fallback) {
          this.el.webglBadge.className = "badge badge-warn";
          this.el.webglBadge.textContent = this.simulatedFallback
            ? "Simulasi Fallback — Foto Asli"
            : "WebGL Tidak Tersedia — Fallback Foto";
        } else {
          this.el.webglBadge.className = "badge badge-ok";
          this.el.webglBadge.textContent = has3DModule
            ? "WebGL Aktif — 3D Interaktif"
            : "WebGL Siap — Menunggu Modul 3D";
        }
      }

      if (this.el.canvas) {
        this.el.canvas.hidden = showPhoto;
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
          this.el.photoCaption.textContent = fallback
            ? "Tampilan 3D dinonaktifkan otomatis; menampilkan foto produk asli sebagai alternatif aman."
            : `Foto produk asli — ${this.currentProduct.nama}`;
        }
      }

      if (this.el.placeholder) {
        this.el.placeholder.hidden = showPhoto || has3DModule;
        if (this.el.placeholderModel) {
          this.el.placeholderModel.textContent = this.currentModelPath;
        }
        if (this.el.placeholderSwatch && this.currentProduct) {
          this.el.placeholderSwatch.src = window.BatikDataService.resolveAssetPath(
            this.currentProduct.teksturDepan
          );
          this.el.placeholderSwatch.alt = `Pratinjau tekstur ${this.currentProduct.nama}`;
        }
      }

      if (this.el.controlsBar) {
        this.el.controlsBar.querySelectorAll("[data-3d-only]").forEach((btn) => {
          btn.disabled = showPhoto;
        });
      }

      this.renderStatus();
      if (this.el.statusModel) {
        this.el.statusModel.textContent = `Model: ${this.currentModelPath}`;
      }
      if (!this.el.statusNote?.textContent) {
        this.setStatusNote(
          showPhoto
            ? "Mode foto asli aktif."
            : "Siap menerima modul src/js/three/index.js (window.Batik3DViewer)."
        );
      }
    }
  }

  window.BatikViewerBridge = ViewerBridge;
})();
