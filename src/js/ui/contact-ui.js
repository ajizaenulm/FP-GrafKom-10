/* Antarmuka kontak: tombol WhatsApp mengambang dan tautan kontak pada footer di semua halaman.
   Data bersumber dari site-config.js (window.BatikSiteConfig). */

(function initContactUI() {
  const cfg = window.BatikSiteConfig;
  if (!cfg || !cfg.contact) return;
  const c = cfg.contact;

  const ICONS = {
    wa: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.7-5.2A8.5 8.5 0 1 1 21 11.5Z"></path><path d="M9 8.5c.3 2.7 2.8 5.2 5.5 5.5l1.3-1.3-2-1-1 .6a3.6 3.6 0 0 1-1.7-1.7l.6-1-1-2L9 8.5Z"></path></svg>',
    ig: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none"></circle></svg>',
    map: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>',
    cart: '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="20" r="1.4"></circle><circle cx="18" cy="20" r="1.4"></circle><path d="M2 3h3l2.6 11.5a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6"></path></svg>'
  };

  const waUrl = `https://wa.me/${c.whatsappNumber}?text=${encodeURIComponent(cfg.waGreeting || "")}`;

  // Tombol WhatsApp mengambang
  const fab = document.createElement("a");
  fab.className = "wa-fab";
  fab.href = waUrl;
  fab.target = "_blank";
  fab.rel = "noopener noreferrer";
  fab.setAttribute("aria-label", `Chat WhatsApp resmi Batik Tin Gundih, ${c.whatsappDisplay}`);
  fab.innerHTML = `${ICONS.wa}<span>Chat WhatsApp</span>`;
  document.body.appendChild(fab);

  // Tautan kontak tambahan pada daftar "Kunjungi Kami" di footer
  const lists = document.querySelectorAll(".site-footer .footer-grid > div:last-child .footer-links");
  lists.forEach((list) => {
    const items = [
      { icon: ICONS.wa, href: waUrl, text: `WhatsApp ${c.whatsappDisplay}` },
      { icon: ICONS.ig, href: c.instagramUrl, text: `Instagram ${c.instagramHandle}` },
      { icon: ICONS.map, href: c.mapsUrl, text: "Lihat Lokasi di Google Maps" },
      { icon: ICONS.cart, href: c.pekenUrl, text: `Pesan Online di ${c.pekenLabel}` }
    ];
    const anchor = list.querySelector(".text-muted-note");
    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "footer-contact-item";
      li.innerHTML = `${item.icon}<a href="${item.href}" target="_blank" rel="noopener noreferrer">${item.text}</a>`;
      list.insertBefore(li, anchor || null);
    });
  });
})();
