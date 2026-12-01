# Progress Mingguan — Minggu ke-1

- **Tanggal:** 2 Desember 2026
- **Tahap Aktif:** Tahap 1 (*Interview* & Validasi Mitra), inisiasi Tahap 2 (Pengumpulan Foto & Aset), dan inisiasi Tahap 3 (Riset Referensi 3D & Penataan Struktur Proyek)

## Target Minggu Ini
- Menyusun perencanaan awal proyek, alur sistem, dan alur pengembangan tim.
- Mengawali komunikasi dengan mitra Kampung Batik Tin Gundih serta pengumpulan foto batik.
- Mencari referensi website/konfigurator 3D untuk pendekatan AMT.
- Menyiapkan folder aset 3D awal dan merapikan struktur repositori sesuai ketentuan tugas.

## Pencapaian per Anggota
| Anggota | Pekerjaan Selesai | Bukti (Commit / File) |
| --- | --- | --- |
| Danu | Menyusun perencanaan awal proyek di `README.md`; menyiapkan folder `assets/` beserta model `.glb` awal dan `assets/README.md`. | `README.md`, `assets/` (`60efa6d`, `aff5e0b`) |
| Afsal | Melakukan kontak dengan mitra Kampung Batik Tin Gundih dan menyediakan dokumentasi foto produk batik. | Dokumentasi foto batik mitra (tahap pengumpulan data) |
| Iqbal | Mencari referensi website/konfigurator 3D (`Bandicoot Imaging`, `We Wear`); menyusun diagram alur dan `docs/arahan-pengembangan.md` bersama Aji. | `docs/arahan-pengembangan.md`, `docs/diagrams/system-flow.png`, `docs/diagrams/dev-flow.png` (`7bda849`) |
| Aji | Menyempurnakan diagram alur HD dan memperbarui `docs/arahan-pengembangan.md` bersama Iqbal; menyelaraskan seluruh struktur direktori, `README.md`, skema `data/`, panduan `src/`, `source/`, dan template `docs/` sesuai ketentuan tugas. | `docs/diagrams/*`, `docs/arahan-pengembangan.md`, `README.md`, `docs/`, `data/`, `src/`, `source/` (`1fb4824`, `9f6a19a`) |

## Kendala & Tindak Lanjut
- Data terstruktur produk batik (daftar motif disetujui, dimensi, harga, cerita motif) dan foto *flat-lay* tekstur masih perlu dilengkapi dari hasil koordinasi mitra untuk mengisi `docs/validasi-mitra.md`, `assets/textures/`, `assets/photos/`, dan `data/products.json`.
- Sumber dan lisensi aset 3D di `assets/models/` perlu dilengkapi pada `docs/sumber-aset.md`.

## Rencana Minggu Depan
- Mengolah foto batik dari Afsal menjadi tekstur siap pakai (`assets/textures/`) dan foto produk (`assets/photos/`), lalu menyusun `data/products.json`.
- Melengkapi `docs/validasi-mitra.md`, `docs/sumber-aset.md`, dan NRP/NIM anggota di `docs/kontribusi.md`.
- Memulai implementasi prototipe awal Three.js (`src/js/three/`) dan antarmuka dasar (`src/pages/`, `src/styles/`).
