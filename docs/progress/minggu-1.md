# Progress Mingguan — Minggu ke-1

- **Tanggal:** 2 Desember 2026
- **Tahap Aktif:** Tahap 1 (*Interview* & Validasi Mitra), inisiasi Tahap 2 (Pengumpulan Foto & Aset), dan inisiasi Tahap 3 (Riset Referensi 3D & Penataan Struktur Proyek)

## Target Minggu Ini
- Menyusun perencanaan awal proyek, alur sistem, dan alur pengembangan tim.
- Mengawali komunikasi dengan mitra Kampung Batik Tin Gundih serta pengumpulan foto batik.
- Mencari referensi website/konfigurator 3D untuk pendekatan AMT.
- Menyiapkan folder aset 3D awal, merapikan struktur repositori, dan mengimplementasikan antarmuka frontend (dikerjakan oleh Aji).

## Pencapaian per Anggota
| Anggota | Pekerjaan Selesai | Bukti (Commit / File) |
| --- | --- | --- |
| Danu | Menyusun perencanaan awal proyek di `README.md`; menyiapkan folder `assets/` beserta model `.glb` awal dan `assets/README.md`. | `README.md`, `assets/` (`60efa6d`, `aff5e0b`) |
| Afsal | Melakukan kontak dengan mitra Kampung Batik Tin Gundih dan menyediakan dokumentasi foto produk batik. | Dokumentasi foto batik mitra (tahap pengumpulan data) |
| Iqbal | Mencari referensi website/konfigurator 3D (`Bandicoot Imaging`, `We Wear`); menyusun diagram alur dan `docs/arahan-pengembangan.md` bersama Aji. | `docs/arahan-pengembangan.md`, `docs/diagrams/system-flow.png`, `docs/diagrams/dev-flow.png` (`7bda849`) |
| Aji | Menyempurnakan diagram alur HD dan memperbarui `docs/arahan-pengembangan.md` bersama Iqbal; menyelaraskan struktur proyek & dokumentasi; mengimplementasikan frontend 4 halaman, panggung pratinjau kain interaktif (drag, tombol putar, zoom, ukuran, auto-rotate) dan *bridge* WebGL/*fallback* ke modul 3D; melakukan audit & penyempurnaan UI/UX (tipografi `Playfair Display` + `Inter`, penyatuan palet hangat batik & kontras WCAG 2.2 AA, aksesibilitas keyboard & *reduced motion*, emblem kawung SVG, 3 pola batik vektor bersih, grid fitur editorial, penyeragaman footer 3 kolom, dan penyelarasan bahasa ramah pengunjung). | `index.html`, `src/pages/*`, `src/styles/*`, `src/js/ui/*`, `src/README.md`, `docs/`, `README.md` (`1fb4824`..`f5970cb`) |

## Kendala & Tindak Lanjut
- Data terstruktur produk batik (daftar motif disetujui, dimensi, harga, cerita motif) dan foto *flat-lay* tekstur masih perlu dilengkapi dari hasil koordinasi mitra untuk mengisi `docs/validasi-mitra.md`, `assets/textures/`, `assets/photos/`, dan `data/products.json`.
- Sumber dan lisensi aset 3D di `assets/models/` perlu dilengkapi pada `docs/sumber-aset.md`.

## Rencana Minggu Depan
- Mengolah foto batik dari Afsal menjadi tekstur siap pakai (`assets/textures/`) dan foto produk (`assets/photos/`), lalu menyusun `data/products.json`.
- Melengkapi `docs/validasi-mitra.md`, `docs/sumber-aset.md`, dan NRP/NIM anggota di `docs/kontribusi.md`.
- Mengimplementasikan modul 3D Three.js di `src/js/three/` dan menghubungkannya ke kanvas frontend (`window.Batik3DViewer`).
