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

  window.BatikSiteConfig = {
    contact: CONTACT,
    waGreeting: WA_GREETING
  };
})();
