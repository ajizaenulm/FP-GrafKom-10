/* Rendering katalog produk pada Beranda (pratinjau) dan halaman Katalog (pencarian + filter). */

(async function initCatalogUI() {
  const grid = document.querySelector("[data-catalog-grid]");
  if (!grid) return;

  const DS = window.BatikDataService;
  const limit = Number(grid.dataset.limit || 0);
  const banner = document.querySelector("[data-preview-banner]");
  const searchInput = document.querySelector("[data-catalog-search]");
  const filterButtons = Array.from(document.querySelectorAll("[data-filter-teknik]"));
  const countEl = document.querySelector("[data-catalog-count]");

  const { products, isPreview } = await DS.loadCatalog();
  if (banner) {
    banner.hidden = !isPreview;
  }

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

  function renderCard(product) {
    const thumb =
      (product.fotoAsli && product.fotoAsli[0]) || product.teksturDepan || "";
    const statusClass =
      product.ketersediaan === "Tersedia" ? "badge-ok" : "badge-warn";

    return `
      <article class="product-card">
        <a class="product-thumb" href="${detailUrl(product.id)}" aria-label="Lihat detail ${product.nama}">
          <img src="${DS.resolveAssetPath(thumb)}" alt="${product.nama}" loading="lazy">
          <div class="product-thumb-meta">
            <span class="badge">${product.teknik || "Batik"}</span>
            <span class="badge ${statusClass}">${product.ketersediaan || "Cek Mitra"}</span>
          </div>
        </a>
        <div class="product-body">
          <span class="product-code">${product.kode || "-"}</span>
          <h3 class="product-title">${product.nama}</h3>
          <p class="product-specs">${specText(product)}</p>
          <div class="product-footer">
            <span class="product-price">${DS.formatPrice(product.harga)}</span>
            <a class="btn btn-secondary btn-sm" href="${detailUrl(product.id)}">Lihat Detail</a>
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

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <p><strong>Motif tidak ditemukan.</strong> Coba gunakan kata kunci lain atau pilih kategori teknik berbeda.</p>
        </div>
      `;
      return;
    }

    grid.innerHTML = filtered.map(renderCard).join("");
  }

  if (searchInput) {
    searchInput.addEventListener("input", (event) => {
      searchQuery = event.target.value;
      render();
    });
  }

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeTeknik = btn.dataset.filterTeknik || "Semua";
      filterButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });
      render();
    });
  });

  render();
})();
