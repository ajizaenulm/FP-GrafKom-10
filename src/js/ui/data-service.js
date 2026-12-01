/* Data service untuk katalog produk batik.
   Memuat data resmi dari data/products.json; jika masih kosong ([]),
   menyediakan data pratinjau sementara agar antarmuka tetap dapat diuji. */

(function initDataService() {
  const MITRA_CONFIG = {
    nama: "Kampung Batik Tin Gundih",
    // Isi nomor WhatsApp resmi (format internasional tanpa '+', mis. '62812xxxxxxx')
    // setelah diverifikasi pada docs/validasi-mitra.md.
    whatsappNumber: ""
  };

  function makeSwatchSvg(bg, patternColor, accentColor, label) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <pattern id="p" width="80" height="80" patternUnits="userSpaceOnUse">
          <rect width="80" height="80" fill="${bg}"/>
          <circle cx="40" cy="40" r="26" fill="none" stroke="${patternColor}" stroke-width="2.5"/>
          <circle cx="40" cy="40" r="10" fill="${accentColor}" opacity="0.85"/>
          <path d="M0 40 L20 20 L40 0 M40 80 L60 60 L80 40 M0 40 L20 60 L40 80 M40 0 L60 20 L80 40"
                fill="none" stroke="${patternColor}" stroke-width="1.6" opacity="0.65"/>
        </pattern>
      </defs>
      <rect width="800" height="600" fill="url(#p)"/>
      <rect x="28" y="520" width="290" height="44" rx="8" fill="rgba(255,255,255,0.92)"/>
      <text x="46" y="547" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="600" fill="#1e1b18">${label}</text>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const PREVIEW_PRODUCTS = [
    {
      id: "preview-sogan-01",
      kode: "BTG-PRV-01",
      nama: "Motif Sogan Tin Gundih (Contoh)",
      bahan: "Katun Primisima",
      teknik: "Batik Tulis",
      dimensi: { panjangCm: 220, lebarCm: 115 },
      harga: 0,
      ketersediaan: "Pratinjau",
      cerita:
        "Contoh data pratinjau untuk pengujian tata letak antarmuka dan konfigurator 3D. Deskripsi resmi akan diisi setelah hasil wawancara dan validasi bersama mitra Kampung Batik Tin Gundih.",
      model: "assets/models/kain.glb",
      teksturDepan: makeSwatchSvg("#3e271a", "#d8b48a", "#9c5e35", "Pratinjau Tekstur — Sogan"),
      teksturBelakang: "",
      fotoAsli: [makeSwatchSvg("#4a2f20", "#dfc09a", "#b47144", "Pratinjau Foto Asli — Sogan")]
    },
    {
      id: "preview-indigo-02",
      kode: "BTG-PRV-02",
      nama: "Motif Indigo Gundih (Contoh)",
      bahan: "Katun Halus",
      teknik: "Batik Cap",
      dimensi: { panjangCm: 210, lebarCm: 110 },
      harga: 0,
      ketersediaan: "Pratinjau",
      cerita:
        "Contoh data pratinjau untuk menguji perpindahan motif secara real-time pada panel swatch konfigurator 3D dan filter teknik pada halaman katalog.",
      model: "assets/models/kain.glb",
      teksturDepan: makeSwatchSvg("#1f2e42", "#c8d6e5", "#7f9bb8", "Pratinjau Tekstur — Indigo"),
      teksturBelakang: "",
      fotoAsli: [makeSwatchSvg("#24354c", "#d5e1ee", "#8aa5c2", "Pratinjau Foto Asli — Indigo")]
    },
    {
      id: "preview-terakota-03",
      kode: "BTG-PRV-03",
      nama: "Motif Terakota Klasik (Contoh)",
      bahan: "Katun Primisima",
      teknik: "Kombinasi",
      dimensi: { panjangCm: 220, lebarCm: 115 },
      harga: 0,
      ketersediaan: "Pratinjau",
      cerita:
        "Contoh data pratinjau untuk pengujian perbandingan tampilan 3D dengan foto asli serta pembuatan ringkasan pesan pada tombol Tanyakan Produk.",
      model: "assets/models/kain.glb",
      teksturDepan: makeSwatchSvg("#6b3123", "#e8c7a7", "#c47a52", "Pratinjau Tekstur — Terakota"),
      teksturBelakang: "",
      fotoAsli: [makeSwatchSvg("#783829", "#eed3b8", "#cf8862", "Pratinjau Foto Asli — Terakota")]
    }
  ];

  function getRootPrefix() {
    return document.body.dataset.root || "./";
  }

  function resolveAssetPath(path) {
    if (!path) return "";
    if (/^(https?:|data:|\/)/i.test(path)) return path;
    return getRootPrefix() + path.replace(/^\.\//, "");
  }

  async function loadCatalog() {
    const url = resolveAssetPath("data/products.json");
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (response.ok) {
        const parsed = await response.json();
        if (Array.isArray(parsed) && parsed.length > 0) {
          return { products: parsed, isPreview: false };
        }
      }
    } catch (_) {
      // Fallback ke data pratinjau saat dibuka via file:// atau data/products.json belum tersedia
    }
    return { products: PREVIEW_PRODUCTS, isPreview: true };
  }

  function formatPrice(harga) {
    if (!harga || Number(harga) <= 0) return "Hubungi Mitra";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0
    }).format(Number(harga));
  }

  function formatDimensi(dimensi) {
    if (!dimensi || (!dimensi.panjangCm && !dimensi.lebarCm)) return "-";
    return `${dimensi.panjangCm} × ${dimensi.lebarCm} cm`;
  }

  function buildInquiryText(product, modelLabel) {
    const kode = product.kode ? ` (${product.kode})` : "";
    const modelNote = modelLabel ? `, tampilan ${modelLabel}` : "";
    return `Halo ${MITRA_CONFIG.nama}, saya tertarik menanyakan produk ${product.nama}${kode} — bahan ${product.bahan}, ukuran ${formatDimensi(product.dimensi)}${modelNote}. Apakah produk ini tersedia?`;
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
