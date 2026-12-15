(async function initDetailUI() {
  const rootEl = document.querySelector("[data-detail-root]");
  if (!rootEl) return;

  const DS = window.BatikDataService;
  const { products } = await DS.loadCatalog();

  const params = new URLSearchParams(window.location.search);
  const requestedId = params.get("id");
  let activeProduct =
    products.find((p) => p.id === requestedId) || products[0] || null;

  if (!activeProduct) return;

  const bridge = new window.BatikViewerBridge({
    stage: document.querySelector("[data-viewer-stage]"),
    btn3D: document.querySelector("[data-mode-3d]"),
    btnPhoto: document.querySelector("[data-mode-photo]"),
    webglBadge: document.querySelector("[data-webgl-badge]"),
    canvas: document.querySelector("[data-viewer-canvas]"),
    placeholder: document.querySelector("[data-viewer-placeholder]"),
    previewFrame: document.querySelector("[data-preview-cloth-frame]"),
    placeholderSwatch: document.querySelector("[data-placeholder-swatch]"),
    photoStage: document.querySelector("[data-photo-stage]"),
    photoImg: document.querySelector("[data-photo-img]"),
    photoCaption: document.querySelector("[data-photo-caption]"),
    controlsBar: document.querySelector("[data-viewer-controls]"),
    scaleInput: document.querySelector("[data-scale-input]"),
    scaleValue: document.querySelector("[data-scale-value]"),
    autoRotateBtn: document.querySelector("[data-auto-rotate]"),
    statusModel: document.querySelector("[data-status-model]"),
    statusNote: document.querySelector("[data-status-note]")
  });

  const ui = {
    breadcrumbTitle: document.querySelector("[data-breadcrumb-title]"),
    code: document.querySelector("[data-product-code]"),
    status: document.querySelector("[data-product-status]"),
    title: document.querySelector("[data-product-title]"),
    price: document.querySelector("[data-product-price]"),
    bahan: document.querySelector("[data-product-bahan]"),
    teknik: document.querySelector("[data-product-teknik]"),
    dimensi: document.querySelector("[data-product-dimensi]"),
    ketersediaan: document.querySelector("[data-product-ketersediaan]"),
    cerita: document.querySelector("[data-product-cerita]"),
    swatchList: document.querySelector("[data-swatch-list]"),
    modelSelect: document.querySelector("[data-model-select]"),
    inquirySummary: document.querySelector("[data-inquiry-summary]"),
    inquiryBtn: document.querySelector("[data-inquiry-btn]"),
    copyInquiryBtn: document.querySelector("[data-copy-inquiry]")
  };

  function getSelectedModelLabel() {
    if (!ui.modelSelect) return "Lembar Kain";
    const opt = ui.modelSelect.options[ui.modelSelect.selectedIndex];
    return opt ? opt.textContent : "Lembar Kain";
  }

  function getSelectedShapeSpec() {
    const opt = ui.modelSelect?.selectedOptions?.[0];
    return {
      bahan: opt?.dataset.bahan || activeProduct.bahan || "-",
      ukuran: opt?.dataset.ukuran ?? DS.formatDimensi(activeProduct.dimensi)
    };
  }

  function renderSwatches() {
    if (!ui.swatchList) return;
    ui.swatchList.innerHTML = products
      .map((item) => {
        const isActive = item.id === activeProduct.id;
        const thumb = item.swatch || item.teksturDepan || (item.fotoAsli && item.fotoAsli[0]) || "";
        return `
          <button type="button" class="swatch-btn ${isActive ? "is-active" : ""}" data-swatch-id="${item.id}" aria-pressed="${isActive}">
            <span class="swatch-preview">
              <img src="${DS.resolveAssetPath(thumb)}" alt="${item.nama}">
            </span>
            <span class="swatch-name">${item.nama}</span>
          </button>
        `;
      })
      .join("");

    ui.swatchList.querySelectorAll("[data-swatch-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const next = products.find((p) => p.id === btn.dataset.swatchId);
        if (!next) return;
        activeProduct = next;
        const nextUrl = new URL(window.location.href);
        nextUrl.searchParams.set("id", next.id);
        window.history.replaceState({}, "", nextUrl);
        renderProduct();
      });
    });
  }

  function updateInquiry() {
    const text = DS.buildInquiryText(activeProduct, getSelectedModelLabel(), getSelectedShapeSpec());
    if (ui.inquirySummary) ui.inquirySummary.textContent = text;
    if (ui.inquiryBtn) {
      const waUrl = DS.buildWhatsappUrl(text);
      if (waUrl) {
        ui.inquiryBtn.href = waUrl;
        ui.inquiryBtn.target = "_blank";
        ui.inquiryBtn.rel = "noopener noreferrer";
      } else {
        ui.inquiryBtn.href = `${DS.getRootPrefix()}src/pages/tentang-mitra.html#kontak`;
        ui.inquiryBtn.removeAttribute("target");
      }
    }
  }

  function renderProduct() {
    document.title = `${activeProduct.nama} | Batik Tin Gundih`;
    if (ui.breadcrumbTitle) ui.breadcrumbTitle.textContent = activeProduct.nama;
    if (ui.code) ui.code.textContent = activeProduct.kode || "-";
    if (ui.status) {
      ui.status.textContent = activeProduct.ketersediaan || "Tanya Stok";
      ui.status.className =
        "badge " + (activeProduct.ketersediaan === "Tersedia" ? "badge-ok" : "badge-warn");
    }
    if (ui.title) ui.title.textContent = activeProduct.nama;
    if (ui.price) ui.price.textContent = DS.formatPrice(activeProduct.harga);
    const shapeSpec = getSelectedShapeSpec();
    if (ui.bahan) ui.bahan.textContent = shapeSpec.bahan;
    if (ui.teknik) ui.teknik.textContent = activeProduct.teknik || "-";
    if (ui.dimensi) ui.dimensi.textContent = shapeSpec.ukuran || "—";
    if (ui.ketersediaan) ui.ketersediaan.textContent = activeProduct.ketersediaan || "-";
    if (ui.cerita) ui.cerita.textContent = activeProduct.cerita || "-";

    renderSwatches();
    updateInquiry();

    const selectedModel = ui.modelSelect ? ui.modelSelect.value : activeProduct.model;
    bridge.setProduct(activeProduct, selectedModel, getSelectedModelLabel());
  }

  // Bind viewer controls
  document.querySelector("[data-mode-3d]")?.addEventListener("click", () => bridge.setViewMode("3d"));
  document.querySelector("[data-mode-photo]")?.addEventListener("click", () => bridge.setViewMode("photo"));
  document.querySelector("[data-rotate-left]")?.addEventListener("click", () => bridge.rotateBy(-Math.PI / 12, 0));
  document.querySelector("[data-rotate-right]")?.addEventListener("click", () => bridge.rotateBy(Math.PI / 12, 0));
  document.querySelector("[data-zoom-in]")?.addEventListener("click", () => bridge.zoomIn());
  document.querySelector("[data-zoom-out]")?.addEventListener("click", () => bridge.zoomOut());
  document.querySelector("[data-auto-rotate]")?.addEventListener("click", () => bridge.toggleAutoRotate());
  document.querySelector("[data-reset-view]")?.addEventListener("click", () => bridge.resetView());
  document.querySelector("[data-scale-input]")?.addEventListener("input", (e) => bridge.setScale(e.target.value));

  const lightIntensity = document.querySelector("[data-light-intensity]");
  const lightIntensityValue = document.querySelector("[data-light-intensity-value]");
  const lightAngle = document.querySelector("[data-light-angle]");
  const lightAngleValue = document.querySelector("[data-light-angle-value]");
  const lightReset = document.querySelector("[data-light-reset]");

  lightIntensity?.addEventListener("input", (event) => {
    const value = event.target.value;
    if (lightIntensityValue) lightIntensityValue.textContent = `${value}%`;
    bridge.setLightIntensity(value);
  });

  lightAngle?.addEventListener("input", (event) => {
    const value = event.target.value;
    if (lightAngleValue) lightAngleValue.textContent = `${value}°`;
    bridge.setLightDirection(value);
  });

  lightReset?.addEventListener("click", () => {
    const defaults = window.Batik3DViewer?.lightDefaults || { intensity: 100, direction: 38 };
    if (lightIntensity) lightIntensity.value = String(defaults.intensity);
    if (lightIntensityValue) lightIntensityValue.textContent = `${defaults.intensity}%`;
    if (lightAngle) lightAngle.value = String(defaults.direction);
    if (lightAngleValue) lightAngleValue.textContent = `${defaults.direction}°`;
    bridge.resetLighting();
  });

  ui.modelSelect?.addEventListener("change", () => {
    const shapeSpec = getSelectedShapeSpec();
    if (ui.bahan) ui.bahan.textContent = shapeSpec.bahan;
    if (ui.dimensi) ui.dimensi.textContent = shapeSpec.ukuran || "—";
    updateInquiry();
    bridge.setProduct(activeProduct, ui.modelSelect.value, getSelectedModelLabel());
  });

  ui.copyInquiryBtn?.addEventListener("click", async () => {
    const text = DS.buildInquiryText(activeProduct, getSelectedModelLabel(), getSelectedShapeSpec());
    try {
      await navigator.clipboard.writeText(text);
      ui.copyInquiryBtn.textContent = "Pesan Disalin";
      setTimeout(() => {
        ui.copyInquiryBtn.textContent = "Salin Pesan";
      }, 1800);
    } catch (_) {
      bridge.setStatusNote("Salin manual pesan pada kotak ringkasan.");
    }
  });

  renderProduct();
})();
