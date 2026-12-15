# Sumber & Lisensi Aset

Catatan sumber, pemilik, izin penggunaan, serta perubahan untuk seluruh aset di folder `assets/`.

## Model 3D (`assets/models/`)

| Path File | Peran | Sumber / Pembuat | Lisensi / Izin | Catatan Perubahan |
| --- | --- | --- | --- | --- |
| `assets/models/kain.glb` | Model utama (lembar kain batik) | | | |
| `assets/models/blue_blouse.glb` | Pengembangan lanjutan (pakaian) | | | |
| `assets/models/dress_sketchfab.glb` | Pengembangan lanjutan (pakaian) | | | |
| `assets/models/flouncing_blouse.glb` | Pengembangan lanjutan (pakaian) | | | |
| `assets/models/pants_sketchfab.glb` | Pengembangan lanjutan (pakaian) | | | |
| `assets/models/shirt_sketchfab.glb` | Pengembangan lanjutan (pakaian) | | | |
| `assets/models/totebag_dns.glb` | Pengembangan lanjutan (tas) | | | |
| `assets/models/tshirt_sketchfab.glb` | Pengembangan lanjutan (pakaian) | | | |
| `assets/models/victorian_dress.glb` | Pengembangan lanjutan (pakaian) | | | |

## Tekstur & Foto Produk (`assets/textures/`, `assets/photos/`)

| Path File | Jenis | Sumber / Pemilik | Izin Mitra | Catatan Pengolahan |
| --- | --- | --- | --- | --- |
| `assets/textures/<slug>-depan.webp` (14 motif) | Tekstur 3D motif pada kain dan pakaian | PDF `KATALOG DIGITAL BATIK TIN GUNDIH` (Des 2026) | Menunggu konfirmasi tertulis mitra | Potongan bidang motif 1024×1024, WebP |
| `assets/thumbnails/<slug>-card.webp` (14 motif) | Thumbnail kartu katalog | Turunan halaman PDF yang sama | Menunggu konfirmasi tertulis mitra | Potongan 4:5, 560×700 px, WebP |
| `assets/thumbnails/<slug>-swatch.webp` (14 motif) | Thumbnail pemilih motif | Turunan halaman PDF yang sama | Menunggu konfirmasi tertulis mitra | Potongan persegi, 180×180 px, WebP |
| `assets/photos/hero-batik-tin-gundih.webp` | Latar hero Beranda (etalase batik) | Foto `WhatsApp Image 2026-09-23 at 20.27.11 (1).jpeg` dari mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Foto tanpa orang; dipotong ke rasio 8:3, dipertajam, diperbesar ke 2400 px, WebP |
| `assets/photos/tentang-batik-tin-gundih.webp` | Latar header halaman Tentang Kami | Foto mitra `WhatsApp Image 2026-09-23 at 20.26.58.jpeg` (papan Kampung Batik Tin Gundih) | Menunggu konfirmasi tertulis mitra | Foto tanpa orang; dipotong 16:9, 1800×900 px, WebP |
| `assets/photos/katalog-batik-tin-gundih.webp` | Latar header halaman Koleksi | Foto mitra `WhatsApp Image 2026-09-23 at 20.27.14 (1).jpeg` dari Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Foto tanpa orang; dipotong untuk mengecualikan logo sponsor, dipertajam, 1800×818 px, WebP |
| `assets/photos/hero-batik-tin-gundih-1200.webp` | Versi latar hero untuk layar kecil | Foto yang sama dari mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Potongan tegak 1200×1100 px, dipertajam, WebP |
| `assets/photos/dokumentasi-menggambar.webp` | Dokumentasi proses menggambar motif | Foto kegiatan dari mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra (terdapat orang) | Dipotong 3:2, 1200×800 px, WebP |
| `assets/photos/dokumentasi-mencanting.webp` | Dokumentasi proses mencanting | Foto kegiatan dari mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra (terdapat orang) | Dipotong 4:5, 800×1000 px, WebP |
| `assets/photos/dokumentasi-mewarnai.webp` | Dokumentasi proses mewarnai kain | Foto kegiatan dari mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra (terdapat orang) | 1600×738 px, WebP |
| `assets/og-image.jpg` | Gambar pratinjau tautan (Open Graph) | Turunan foto hero | Menunggu konfirmasi tertulis mitra | 1200×630 px, JPEG |
| `assets/favicon.svg` | Ikon situs | Dibuat sendiri untuk proyek | - | SVG, motif kawung sederhana |

## Pustaka Pihak Ketiga (`src/vendor/`)

| Pustaka | Versi | Lisensi | Catatan |
| --- | --- | --- | --- |
| three.js (`three.module.js`, `OrbitControls`, `GLTFLoader`, `RoomEnvironment`, `BufferGeometryUtils`) | 0.169.0 | MIT (`src/vendor/three/LICENSE`) | Disimpan lokal agar tampilan 3D tetap berjalan tanpa internet |
| Inter | - | SIL Open Font License | Subset latin, `src/vendor/fonts/inter-400.woff2` |
| Playfair Display | - | SIL Open Font License | Subset latin, `src/vendor/fonts/playfair-display-500.woff2` |
