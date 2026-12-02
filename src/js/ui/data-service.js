/* Layanan data katalog batik Kampung Batik Tin Gundih.
   Memuat data resmi dari data/products.json; jika masih kosong ([]),
   menampilkan koleksi contoh dengan tiga motif vektor bersih tanpa label bertumpuk. */

(function initDataService() {
  const SITE = window.BatikSiteConfig || { contact: {}, extraProducts: [] };

  const MITRA_CONFIG = {
    nama: "Kampung Batik Tin Gundih",
    whatsappNumber: SITE.contact.whatsappNumber || ""
  };

  // Gabungkan motif tambahan (site-config.js) tanpa menggandakan id yang sudah ada
  function withExtraProducts(list) {
    const ids = new Set(list.map((p) => p.id));
    return list.concat((SITE.extraProducts || []).filter((p) => !ids.has(p.id)));
  }

  function makeKawungSvg(bg, line, accent) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <pattern id="k" width="96" height="96" patternUnits="userSpaceOnUse">
          <rect width="96" height="96" fill="${bg}"/>
          <ellipse cx="48" cy="24" rx="14" ry="20" fill="${accent}" fill-opacity="0.32" stroke="${line}" stroke-width="1.8"/>
          <ellipse cx="48" cy="72" rx="14" ry="20" fill="${accent}" fill-opacity="0.32" stroke="${line}" stroke-width="1.8"/>
          <ellipse cx="24" cy="48" rx="20" ry="14" fill="${accent}" fill-opacity="0.32" stroke="${line}" stroke-width="1.8"/>
          <ellipse cx="72" cy="48" rx="20" ry="14" fill="${accent}" fill-opacity="0.32" stroke="${line}" stroke-width="1.8"/>
          <circle cx="48" cy="48" r="6" fill="${line}" opacity="0.85"/>
          <circle cx="48" cy="24" r="2.2" fill="${line}" opacity="0.8"/>
          <circle cx="48" cy="72" r="2.2" fill="${line}" opacity="0.8"/>
          <circle cx="24" cy="48" r="2.2" fill="${line}" opacity="0.8"/>
          <circle cx="72" cy="48" r="2.2" fill="${line}" opacity="0.8"/>
          <circle cx="0" cy="0" r="5" fill="${accent}" opacity="0.6"/>
          <circle cx="96" cy="0" r="5" fill="${accent}" opacity="0.6"/>
          <circle cx="0" cy="96" r="5" fill="${accent}" opacity="0.6"/>
          <circle cx="96" cy="96" r="5" fill="${accent}" opacity="0.6"/>
        </pattern>
      </defs>
      <rect width="800" height="600" fill="url(#k)"/>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function makeParangSvg(bg, line, accent) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <pattern id="p" width="90" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-32)">
          <rect width="90" height="90" fill="${bg}"/>
          <path d="M0 22 Q22 6 45 22 T90 22" fill="none" stroke="${line}" stroke-width="2.6" opacity="0.85"/>
          <path d="M0 32 Q22 16 45 32 T90 32" fill="none" stroke="${accent}" stroke-width="1.6" opacity="0.7"/>
          <path d="M0 66 Q22 50 45 66 T90 66" fill="none" stroke="${line}" stroke-width="2.6" opacity="0.85"/>
          <path d="M0 76 Q22 60 45 76 T90 76" fill="none" stroke="${accent}" stroke-width="1.6" opacity="0.7"/>
          <polygon points="45,42 52,48 45,54 38,48" fill="${line}" opacity="0.75"/>
          <circle cx="15" cy="48" r="2.4" fill="${accent}" opacity="0.85"/>
          <circle cx="75" cy="48" r="2.4" fill="${accent}" opacity="0.85"/>
        </pattern>
      </defs>
      <rect width="800" height="600" fill="url(#p)"/>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  function makeCeplokSvg(bg, line, accent) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <pattern id="c" width="104" height="104" patternUnits="userSpaceOnUse">
          <rect width="104" height="104" fill="${bg}"/>
          <polygon points="52,8 96,52 52,96 8,52" fill="${accent}" fill-opacity="0.26" stroke="${line}" stroke-width="1.8"/>
          <polygon points="52,22 82,52 52,82 22,52" fill="none" stroke="${line}" stroke-width="1.4" opacity="0.8"/>
          <circle cx="52" cy="52" r="11" fill="${accent}" fill-opacity="0.65" stroke="${line}" stroke-width="1.6"/>
          <circle cx="52" cy="52" r="4" fill="${line}"/>
          <circle cx="52" cy="28" r="2.5" fill="${line}" opacity="0.8"/>
          <circle cx="52" cy="76" r="2.5" fill="${line}" opacity="0.8"/>
          <circle cx="28" cy="52" r="2.5" fill="${line}" opacity="0.8"/>
          <circle cx="76" cy="52" r="2.5" fill="${line}" opacity="0.8"/>
        </pattern>
      </defs>
      <rect width="800" height="600" fill="url(#c)"/>
    </svg>`;
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  const PREVIEW_PRODUCTS = [
    {
      id: "sogan-tin-gundih",
      kode: "BTG 001",
      nama: "Sogan Tin Gundih",
      bahan: "Katun Primisima",
      teknik: "Batik Tulis",
      dimensi: { panjangCm: 220, lebarCm: 115 },
      harga: 0,
      ketersediaan: "Tanya Stok",
      cerita:
        "Nuansa cokelat sogan yang hangat dan bersahaja, cocok untuk busana formal maupun koleksi kain tradisional. Motif berulang teratur memberi kesan anggun saat dikenakan.",
      model: "assets/models/kain.glb",
      teksturDepan: makeKawungSvg("#3b2316", "#e6c9a2", "#a8663a"),
      teksturBelakang: "",
      fotoAsli: [makeKawungSvg("#462a1b", "#ecd2ae", "#b77447")]
    },
    {
      id: "indigo-gundih",
      kode: "BTG 002",
      nama: "Indigo Gundih",
      bahan: "Katun Halus",
      teknik: "Batik Cap",
      dimensi: { panjangCm: 210, lebarCm: 110 },
      harga: 0,
      ketersediaan: "Tanya Stok",
      cerita:
        "Perpaduan warna biru tua yang tenang dengan alur motif diagonal yang ritmis. Ringan, sejuk di kulit, dan nyaman digunakan untuk kemeja harian maupun acara santai.",
      model: "assets/models/kain.glb",
      teksturDepan: makeParangSvg("#1b2c42", "#dce6f0", "#7698b8"),
      teksturBelakang: "",
      fotoAsli: [makeParangSvg("#223650", "#e4edf5", "#86a8c7")]
    },
    {
      id: "terakota-klasik",
      kode: "BTG 003",
      nama: "Terakota Klasik",
      bahan: "Katun Primisima",
      teknik: "Kombinasi",
      dimensi: { panjangCm: 220, lebarCm: 115 },
      harga: 0,
      ketersediaan: "Tanya Stok",
      cerita:
        "Sentuhan warna merah bata khas pesisir yang tegas dan hidup. Memadukan ketelitian canting tulis dan kerapian cap untuk hasil corak geometris yang kaya.",
      model: "assets/models/kain.glb",
      teksturDepan: makeCeplokSvg("#6a2c1f", "#f0d7b8", "#c87d52"),
      teksturBelakang: "",
      fotoAsli: [makeCeplokSvg("#783425", "#f4dfc4", "#d48b60")]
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
          return { products: withExtraProducts(parsed), isPreview: false };
        }
      }
    } catch (_) {
      // Gunakan koleksi contoh jika data resmi belum diisi
    }
    return { products: withExtraProducts(PREVIEW_PRODUCTS), isPreview: true };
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
    return `${dimensi.panjangCm} x ${dimensi.lebarCm} cm`;
  }

  function buildInquiryText(product, modelLabel) {
    const kode = product.kode ? ` (${product.kode})` : "";
    const bahan = product.bahan ? ` berbahan ${product.bahan}` : "";
    const dimensi = formatDimensi(product.dimensi);
    const details = [dimensi !== "-" ? dimensi : "", modelLabel ? `bentuk ${modelLabel}` : ""]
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
