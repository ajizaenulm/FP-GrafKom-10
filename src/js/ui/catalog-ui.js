(async function initCatalogUI() {
  const grid = document.querySelector("[data-catalog-grid]");
  if (!grid) return;

  const DS = window.BatikDataService;
  const limit = Number(grid.dataset.limit || 0);
  const searchInput = document.querySelector("[data-catalog-search]");
  const filterPills = document.querySelector(".filter-pills");
  const countEl = document.querySelector("[data-catalog-count]");
  const featureSlot = document.querySelector("[data-catalog-feature]");
  const rich = Boolean(grid.closest(".catalog-section"));

  const { products } = await DS.loadCatalog();

  let activeTeknik = "Semua";
  let searchQuery = "";

  function detailUrl(id) {
    return `${DS.getRootPrefix()}src/pages/detail.html?id=${encodeURIComponent(id)}`;
  }

  function specText(product) {
    const dimensi = DS.formatDimensi(product.dimensi);
    const parts = [];
    if (product.bahan) parts.push(product.bahan);
    if (dimensi !== "-") parts.push(`ukuran ${dimensi}`);
    return parts.length ? parts.join(", ") : "Detail bahan dan ukuran menunggu data mitra";
  }

  function renderCard(product, index = 0) {
    const thumb =
      product.thumbnail ||
      (product.fotoAsli && product.fotoAsli[0]) ||
      product.teksturDepan ||
      "";
    const statusClass =
      product.ketersediaan === "Tersedia" ? "badge-ok" : "badge-warn";
    const url = detailUrl(product.id);
    const headingTag = rich ? "h2" : "h3";

    return `
      <article class="product-card product-card--rich">
        <a class="product-thumb" href="${url}">
          <img src="${DS.resolveAssetPath(thumb)}" alt="${product.nama}" loading="${index < 2 ? "eager" : "lazy"}" decoding="async"${index === 0 ? ' fetchpriority="high"' : ""}>
          <span class="badge product-tag product-tag--code">${product.kode || "-"}</span>
          <span class="badge product-tag product-tag--status ${statusClass}">${product.ketersediaan || "Cek Mitra"}</span>
          <span class="product-overlay" aria-hidden="true">
            <span class="product-overlay-cta">
              Lihat 3D
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"></path><path d="m13 6 6 6-6 6"></path></svg>
            </span>
          </span>
        </a>
        <div class="product-body">
          <div class="product-heading">
            <${headingTag} class="product-title">${product.nama}</${headingTag}>
            <span class="product-price">${DS.formatPrice(product.harga)}</span>
          </div>
          <p class="product-specs">${specText(product)}</p>
        </div>
      </article>
    `;
  }

  function renderFeatured(product) {
    const thumb =
      product.thumbnail ||
      (product.fotoAsli && product.fotoAsli[0]) ||
      product.teksturDepan ||
      "";
    const statusClass =
      product.ketersediaan === "Tersedia" ? "badge-ok" : "badge-warn";
    const url = detailUrl(product.id);

    return `
      <article class="catalog-feature">
        <a class="catalog-feature-media" href="${url}">
          <img src="${DS.resolveAssetPath(thumb)}" alt="${product.nama}" decoding="async" fetchpriority="high">
          <span class="badge product-tag product-tag--code">${product.kode || "-"}</span>
          <span class="badge product-tag product-tag--status ${statusClass}">${product.ketersediaan || "Cek Mitra"}</span>
        </a>
        <div class="catalog-feature-body">
          <span class="eyebrow">Sorotan Koleksi</span>
          <h2 class="catalog-feature-title">${product.nama}</h2>
          <p class="catalog-feature-specs">${specText(product)}</p>
          <div class="catalog-feature-actions">
            <a class="btn btn-primary" href="${url}">Buka Tampilan 3D</a>
            <a class="catalog-feature-link" href="${url}">Lihat detail <span aria-hidden="true">→</span></a>
          </div>
        </div>
      </article>
    `;
  }

  function render() {
    let filtered = products.filter((item) => {
      const matchesTeknik =
        activeTeknik === "Semua" ||
        (item.teknik || "").toLowerCase() === activeTeknik.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        (item.nama || "").toLowerCase().includes(q) ||
        (item.kode || "").toLowerCase().includes(q) ||
        (item.bahan || "").toLowerCase().includes(q);
      return matchesTeknik && matchesQuery;
    });

    if (limit > 0) {
      filtered = filtered.slice(0, limit);
    }

    if (countEl) {
      countEl.textContent = `Menampilkan ${filtered.length} dari ${products.length} koleksi batik`;
    }

    if (featureSlot) featureSlot.innerHTML = "";

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <p><strong>Motif tidak ditemukan.</strong> Coba kata kunci lain atau tampilkan seluruh koleksi.</p>
          <button type="button" class="btn btn-secondary btn-sm" data-reset-catalog>Reset pencarian</button>
        </div>
      `;
      grid.querySelector("[data-reset-catalog]")?.addEventListener("click", resetFilter);
      return;
    }

    if (featureSlot && rich) {
      const [lead, ...rest] = filtered;
      featureSlot.innerHTML = renderFeatured(lead);
      grid.innerHTML = rest.map((item, index) => renderCard(item, index + 1)).join("");
      return;
    }

    grid.innerHTML = filtered.map((item, index) => renderCard(item, index)).join("");
  }

  function resetFilter() {
    activeTeknik = "Semua";
    searchQuery = "";
    if (searchInput) searchInput.value = "";
    filterPills?.querySelectorAll("[data-filter-teknik]").forEach((b) => {
      const active = b.dataset.filterTeknik === "Semua";
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    render();
  }

  function initFilters() {
    if (!filterPills) return;
    const techniques = [...new Set(products.map((p) => (p.teknik || "").trim()).filter(Boolean))];

    // Tanpa data teknik, filter tidak berguna: sembunyikan agar tidak menyesatkan
    if (techniques.length === 0) {
      filterPills.hidden = true;
      return;
    }

    filterPills.hidden = false;
    filterPills.innerHTML = ["Semua", ...techniques]
      .map((teknik) => {
        const active = teknik === "Semua";
        return `<button type="button" class="filter-pill ${active ? "is-active" : ""}" data-filter-teknik="${teknik}" aria-pressed="${active}">${teknik}</button>`;
      })
      .join("");

    filterPills.querySelectorAll("[data-filter-teknik]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeTeknik = btn.dataset.filterTeknik || "Semua";
        filterPills.querySelectorAll("[data-filter-teknik]").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", String(active));
        });
        render();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      render();
    });
  }

  initFilters();
  render();
})();
