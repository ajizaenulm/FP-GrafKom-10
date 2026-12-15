(function initDataService() {
  const SITE = window.BatikSiteConfig || { contact: {} };

  const MITRA_CONFIG = {
    nama: "Kampung Batik Tin Gundih",
    whatsappNumber: SITE.contact.whatsappNumber || ""
  };

  function getRootPrefix() {
    return document.body.dataset.root || "./";
  }

  function resolveAssetPath(path) {
    if (!path) return "";
    if (/^(https?:|data:|\/)/i.test(path)) return path;
    return getRootPrefix() + path.replace(/^\.\//, "");
  }

  // Sumber tunggal katalog: data/products.json
  async function loadCatalog() {
    const url = resolveAssetPath("data/products.json");
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (response.ok) {
        const parsed = await response.json();
        if (Array.isArray(parsed) && parsed.length > 0) {
          return { products: parsed };
        }
      }
    } catch (_) {
      // Biarkan tampilan kosong jika data gagal dimuat
    }
    return { products: [] };
  }

  function formatPrice(harga) {
    if (!harga || Number(harga) <= 0) return "Tanya Harga";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(Number(harga));
  }

  function formatDimensi(dimensi) {
    if (!dimensi || !dimensi.panjangCm || !dimensi.lebarCm) return "-";
    return `${dimensi.lebarCm} × ${dimensi.panjangCm} cm`;
  }

  function buildInquiryText(product, modelLabel, spec = {}) {
    const kode = product.kode ? ` (${product.kode})` : "";
    const bahanText = spec.bahan || product.bahan || "";
    const bahan = bahanText ? ` berbahan ${bahanText}` : "";
    const dimensiText = spec.ukuran || formatDimensi(product.dimensi);
    const details = [dimensiText !== "-" ? dimensiText : "", modelLabel ? `bentuk ${modelLabel}` : ""]
      .filter(Boolean)
      .join(", ");
    const detailNote = details ? ` (${details})` : "";
    return `Halo ${MITRA_CONFIG.nama}, saya tertarik dengan batik ${product.nama}${kode}${bahan}${detailNote}. Apakah motif ini tersedia?`;
  }

  function buildWhatsappUrl(message) {
    if (!MITRA_CONFIG.whatsappNumber) return "";
    return `https://wa.me/${MITRA_CONFIG.whatsappNumber}?text=${encodeURIComponent(message)}`;
  }

  window.BatikDataService = {
    MITRA_CONFIG,
    getRootPrefix,
    resolveAssetPath,
    loadCatalog,
    formatPrice,
    formatDimensi,
    buildInquiryText,
    buildWhatsappUrl
  };
})();
