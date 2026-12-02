/* Konfigurasi situs Batik Tin Gundih: kontak resmi, tautan, dan motif tambahan.
   File ini dimuat SEBELUM data-service.js. Cukup ubah data di sini untuk memperbarui
   nomor WhatsApp, tautan, atau data motif tambahan tanpa menyentuh kode lain. */

(function initSiteConfig() {
  const CONTACT = {
    // Format internasional tanpa tanda "+" dan tanpa angka 0 di depan (dipakai oleh wa.me)
    whatsappNumber: "6285895971980",
    whatsappDisplay: "+62 858-9597-1980",
    instagramUrl: "https://www.instagram.com/batiktin.surabaya/",
    instagramHandle: "@batiktin.surabaya",
    mapsUrl: "https://maps.app.goo.gl/Hc5C7cPNh4ZC95ky9",
    // Koordinat hasil resolusi tautan Google Maps resmi (Batik Tin Gundih)
    mapsLat: -7.245239,
    mapsLng: 112.7273144,
    pekenUrl: "https://peken.surabaya.go.id/store/batik-tin-gundih",
    pekenLabel: "Peken Surabaya"
  };

  const WA_GREETING = "Halo Kampung Batik Tin Gundih, saya ingin bertanya mengenai koleksi batik.";

  /* Motif tambahan (foto dari mitra). Nama, bahan, teknik, ukuran, harga, dan cerita
     masih menunggu data resmi dari pemilik. Skema sama dengan data/README.md.
     Setelah data lengkap, perbarui field di bawah ini atau pindahkan ke data/products.json. */
  const WAITING_STORY =
    "Nama dan cerita motif ini masih menunggu data resmi dari pemilik Kampung Batik Tin Gundih dan akan segera diperbarui. Hubungi pengrajin untuk informasi lengkap.";

  function newMotif(num) {
    const n = String(num).padStart(2, "0");
    return {
      id: `motif-baru-${n}`,
      kode: `BTG ${String(3 + num).padStart(3, "0")}`,
      nama: `Motif Baru ${n}`,
      bahan: "",
      teknik: "",
      dimensi: { panjangCm: 0, lebarCm: 0 },
      harga: 0,
      ketersediaan: "Tanya Stok",
      cerita: WAITING_STORY,
      model: "assets/models/kain.glb",
      teksturDepan: `assets/textures/motif-baru-${n}-depan.jpg`,
      teksturBelakang: "",
      fotoAsli: [`assets/photos/motif-baru-${n}-1.jpg`]
    };
  }

  const EXTRA_PRODUCTS = [1, 2, 3, 4].map(newMotif);

  window.BatikSiteConfig = {
    contact: CONTACT,
    waGreeting: WA_GREETING,
    extraProducts: EXTRA_PRODUCTS
  };
})();
