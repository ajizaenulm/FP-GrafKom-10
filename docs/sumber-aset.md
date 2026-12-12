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
| `assets/textures/motif-baru-01-depan.jpg` | Tekstur depan motif baru 1 | Foto dari pemilik/mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Dipotong untuk membuang tepi kain/latar, diubah ukuran maks. 1024 px, JPEG |
| `assets/photos/motif-baru-01-1.jpg` | Foto asli motif baru 1 | Foto dari pemilik/mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Foto utuh, diubah ukuran maks. 1000 px, JPEG |
| `assets/textures/motif-baru-02-depan.jpg` | Tekstur depan motif baru 2 | Foto dari pemilik/mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Dipotong untuk membuang tepi kain/latar, diubah ukuran maks. 1024 px, JPEG |
| `assets/photos/motif-baru-02-1.jpg` | Foto asli motif baru 2 | Foto dari pemilik/mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Foto utuh, diubah ukuran maks. 1000 px, JPEG |
| `assets/textures/motif-baru-03-depan.jpg` | Tekstur depan motif baru 3 | Foto dari pemilik/mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Dipotong untuk membuang tepi kain/latar, diubah ukuran maks. 1024 px, JPEG |
| `assets/photos/motif-baru-03-1.jpg` | Foto asli motif baru 3 | Foto dari pemilik/mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Foto utuh, diubah ukuran maks. 1000 px, JPEG |
| `assets/textures/motif-baru-04-depan.jpg` | Tekstur depan motif baru 4 | Foto dari pemilik/mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Dipotong untuk membuang tepi kain/latar, diubah ukuran maks. 1024 px, JPEG |
| `assets/photos/motif-baru-04-1.jpg` | Foto asli motif baru 4 | Foto dari pemilik/mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Foto utuh, diubah ukuran maks. 1000 px, JPEG |
| `assets/photos/hero-batik-tin-gundih.webp` | Latar hero Beranda (etalase batik) | Foto `WhatsApp Image 2026-09-23 at 20.27.11 (1).jpeg` dari mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Foto tanpa orang; dipotong ke rasio 8:3, dipertajam, diperbesar ke 2400 px, WebP |
| `assets/photos/katalog-batik-tin-gundih.webp` | Latar header halaman Koleksi | Foto mitra `WhatsApp Image 2026-09-23 at 20.27.14 (1).jpeg` dari Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Foto tanpa orang; dipotong untuk mengecualikan logo sponsor, dipertajam, 1800×818 px, WebP |
| `assets/photos/hero-batik-tin-gundih-1200.webp` | Versi latar hero untuk layar kecil | Foto yang sama dari mitra Kampung Batik Tin Gundih | Menunggu konfirmasi tertulis mitra | Potongan tegak 1200×1100 px, dipertajam, WebP |
| `assets/thumbnails/motif-baru-0X-card.webp` | Thumbnail kartu katalog | Turunan tekstur mitra (`assets/textures/`) | Menunggu konfirmasi tertulis mitra | Dipotong 4:5, 640×800 px, WebP |
| `assets/thumbnails/motif-baru-0X-swatch.webp` | Thumbnail pemilih motif | Turunan tekstur mitra (`assets/textures/`) | Menunggu konfirmasi tertulis mitra | Dipotong persegi, 200×200 px, WebP |
| `assets/og-image.jpg` | Gambar pratinjau tautan (Open Graph) | Turunan foto hero | Menunggu konfirmasi tertulis mitra | 1200×630 px, JPEG |
| `assets/favicon.svg` | Ikon situs | Dibuat sendiri untuk proyek | - | SVG, motif kawung sederhana |

## Pustaka Pihak Ketiga (`src/vendor/`)

| Pustaka | Versi | Lisensi | Catatan |
| --- | --- | --- | --- |
| three.js (`three.module.js`, `OrbitControls`, `GLTFLoader`, `RoomEnvironment`, `BufferGeometryUtils`) | 0.169.0 | MIT (`src/vendor/three/LICENSE`) | Disimpan lokal agar tampilan 3D tetap berjalan tanpa internet |
| Inter | - | SIL Open Font License | Subset latin, `src/vendor/fonts/inter-400.woff2` |
| Playfair Display | - | SIL Open Font License | Subset latin, `src/vendor/fonts/playfair-display-500.woff2` |
