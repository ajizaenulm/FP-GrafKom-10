# Arsitektur aplikasi

Alur: pengunjung → antarmuka katalog → pilihan produk → data JSON → penampil Three.js → model dan tekstur.

| Bagian | File |
| --- | --- |
| Data katalog | `data/products.json`, `js/catalog.js` |
| Antarmuka | `index.html`, `css/style.css`, `js/ui/catalog-ui.js` |
| Penghubung aplikasi | `js/main.js` |
| Penampil | `js/viewer.js` |
| Scene dan kamera | `js/graphics/scene.js`, `camera.js`, `renderer.js` |
| Model dan tekstur | `js/graphics/loaders.js` |
| Kontrol dan transformasi | `js/graphics/controls.js`, `transforms.js` |
| Material dan cahaya | `js/graphics/materials.js`, `lighting.js` |
| Penanganan kegagalan | `js/utils/errors.js`, `js/ui/fallback.js` |
| Pelepasan resource GPU | `js/graphics/dispose.js` |

`main.js` memuat katalog terpisah dari import Three.js sehingga informasi dan foto tetap dapat dipakai jika CDN atau WebGL gagal. `viewer.js` mengoordinasikan modul grafika. Permintaan model yang lebih lama diabaikan ketika pengguna sudah memilih produk lain.

Tahap berikutnya: aset mitra, informasi dan kontak yang diverifikasi, fitur unggulan yang disepakati, uji browser/perangkat, serta validasi mitra. Panel transformasi lanjutan belum dihubungkan ke UI; fungsi skala dan translasi tersedia sebagai dasar.
