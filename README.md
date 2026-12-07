# Katalog Batik Tin Gundih 3D

Final Project Mata Kuliah **Grafika Komputer (Kelas F — 2026, Kelompok 10)**.

- **Tema:** Memanfaatkan ilmu grafika komputer untuk memberi nilai tambah pada usaha UMKM
- **Mitra UMKM:** Kampung Batik Tin Gundih
- **Pendekatan Pengembangan:** AMT (*Amati, Tiru, Modifikasi*)
- **Tautan Demo Publik:** *(akan diisi setelah tahap publikasi)*
- **Video Demo (60–90 detik):** *(akan diisi pada tahap finalisasi)*

## 1. Latar Belakang

Kampung Batik Tin Gundih memiliki produk batik yang dapat diperkenalkan melalui media digital. Calon pembeli perlu memperoleh informasi mengenai motif, bahan, ukuran, cerita produk, dan cara menghubungi pengrajin.

Proyek ini membangun katalog berbasis web dengan visualisasi kain tiga dimensi interaktif. Pengunjung dapat memilih batik, memutar tampilannya secara horizontal maupun vertikal, memperbesar detail, membaca informasi produk, membandingkannya dengan foto produk asli, dan menghubungi UMKM. Seluruh kebutuhan dan data produk diperiksa melalui wawancara dan validasi bersama mitra.

## 2. Tujuan dan Manfaat

### Tujuan

- Menghasilkan katalog batik 3D interaktif yang dapat diakses melalui tautan publik.
- Menerapkan empat unsur minimum grafika komputer: transformasi & kontrol kamera, model pencahayaan & shading, pemetaan tekstur, dan interaktivitas.
- Menyediakan informasi produk yang telah diverifikasi bersama mitra UMKM.
- Membantu pengunjung mengeksplorasi produk batik dan menghubungi pengrajin secara langsung.
- Mendokumentasikan proses pengembangan, progress mingguan, kontribusi anggota, validasi mitra, penggunaan AI, dan hasil pengujian.

### Manfaat

**Bagi UMKM:**
- Memiliki media tambahan untuk memperkenalkan produk batik secara digital.
- Dapat menunjukkan pilihan motif batik secara interaktif.
- Memiliki katalog daring yang mudah dibagikan kepada calon pembeli.

**Bagi pengunjung:**
- Dapat mengamati produk dari berbagai sudut pandang.
- Dapat membaca spesifikasi produk dan cerita di balik motif.
- Dapat menghubungi mitra dengan langsung merujuk kode atau nama produk yang diminati.

## 3. Konsep dan Batas Lingkup

### Konsep Utama

Aplikasi menampilkan model lembar kain 3D dengan lipatan ringan (`assets/models/kain.glb`). Pengguna memilih produk dari katalog untuk mengganti tekstur motif secara *real-time* beserta informasi produknya. Bentuk tiga dimensi dijaga agar tetap proporsional dan komposisi motif mudah diamati.

### Cakupan Proyek (Fitur Inti)

- Produk dan motif yang disetujui mitra
- Model kain 3D (`.glb`) dengan pemetaan UV yang sesuai
- Pergantian tekstur motif secara dinamis sesuai produk terpilih
- Transformasi objek (rotasi & skala) serta kontrol kamera (`OrbitControls`: orbit 360°, zoom, reset)
- Pencahayaan dan material kain berbasis PBR (*Physically-Based Rendering*)
- Perbandingan dengan foto produk asli
- Informasi produk (bahan, ukuran, harga, ketersediaan, cerita motif)
- Tombol kontak UMKM dengan ringkasan produk terpilih
- Tampilan responsif (*mobile* dan *desktop*)
- Mekanisme *fallback* ke foto produk asli ketika WebGL tidak tersedia atau gagal memuat 3D

### Pengembangan Lanjutan

Dilakukan apabila seluruh fitur inti dan luaran wajib telah selesai:

- Visualisasi motif pada model pakaian/produk jadi (memanfaatkan aset `.glb` di `assets/models/`)
- Dua bentuk tampilan kain: dibentangkan dan berlipat
- Titik informasi (*hotspot*) pada bagian motif tertentu
- Perbandingan dua produk secara berdampingan

## 4. Alur Pengguna

1. Pengunjung membuka halaman awal (Beranda) untuk mengenal singkat Kampung Batik Tin Gundih.
2. Pengunjung membuka halaman Katalog dan memilih produk batik yang diminati.
3. Aplikasi memuat data produk (`data/products.json`) lalu memeriksa dukungan WebGL.
4. Jika WebGL tersedia, aplikasi menampilkan model kain 3D interaktif; jika tidak, aplikasi otomatis menampilkan foto produk asli sebagai *fallback*.
5. Pengunjung memutar objek, memperbesar detail motif, mengatur tampilan, dan membandingkannya dengan foto asli.
6. Pengunjung membaca spesifikasi bahan, ukuran, cerita motif, serta ketersediaan.
7. Pengunjung menekan tombol **“Tanyakan Produk”** untuk menghubungi mitra dengan mencantumkan kode/nama produk yang dipilih.

## 5. Rancangan Halaman

| Halaman | Isi |
|---|---|
| Beranda | Pengenalan mitra Kampung Batik Tin Gundih, foto utama, dan tombol menuju katalog |
| Katalog | Daftar produk batik (*card* dengan foto, nama motif, ringkasan, dan tombol detail) |
| Detail Produk | Penampil 3D interaktif, kontrol tampilan, foto asli, informasi produk, dan tombol kontak UMKM |
| Tentang Mitra | Profil singkat UMKM, lokasi, dokumentasi, dan kontak resmi |

## 6. Stack Teknologi

| Kebutuhan | Teknologi | Fungsi |
|---|---|---|
| Struktur halaman | HTML | Menyusun konten dan elemen antarmuka |
| Tampilan | CSS | Mengatur tata letak responsif (*mobile-first*) |
| Logika aplikasi | JavaScript | Mengelola katalog, data produk, dan interaksi |
| Implementasi 3D | WebGL murni (tanpa pustaka) | Pemuat GLB, matriks transformasi, kamera, shader pencahayaan, tekstur, dan kontrol |
| Pemodelan 3D | Blender | Membuat/merapikan model kain dan pemetaan UV |
| Format model | GLB | Format model 3D ringan untuk dimuat pada web |
| Data katalog | JSON | Menyimpan data produk tervalidasi (`data/products.json`) |
| Kolaborasi & Publikasi | Git, GitHub, GitHub Pages / Vercel | Pengelolaan kode, riwayat kontribusi, dan demo publik |

## 7. Rancangan Grafika Komputer (Model, Material, & Interaksi)

### Pemodelan & Pemetaan Tekstur
- Model utama berupa lembar kain dengan lipatan ringan (`assets/models/kain.glb`) yang memiliki koordinat UV `[0, 1]` rapi.
- Proporsi tampilan disesuaikan dengan dimensi produk asli.
- Tekstur warna berasal dari foto *flat-lay* motif produk yang telah dirapikan perspektif, tepi/*repeat*, dan warnanya.
- Sisi belakang kain ditampilkan sesuai dokumentasi yang tersedia.

### Transformasi & Kontrol Kamera
- Rotasi dan penyesuaian skala objek secara proporsional.
- Kamera perspektif dapat mengitari objek 360° (*orbit*) dan mengubah jarak (*zoom*) dengan batas aman.
- Tombol *reset* untuk mengembalikan posisi objek dan kamera ke kondisi awal.

### Material & Pencahayaan (Shading)
- Material kain dihitung pada *fragment shader* (`src/js/gl/renderer.js`): tekstur sRGB diubah ke linear, diberi pencahayaan, lalu dikembalikan ke sRGB (gamma).
- Parameter `roughness` (0,85) diatur agar karakter permukaan kain tetap realistis tanpa mengubah warna asli motif.
- Pencahayaan menggunakan *key light* dari arah atas-samping serta *fill/ambient light* lembut agar lipatan kain terlihat jelas.
- Warna akhir dikalibrasi dengan membandingkan hasil render 3D terhadap foto produk asli.

## 8. Arsitektur Aplikasi

Alur data utama:

**Pengunjung → Interface Katalog → Pemilihan Produk → Data JSON (`data/products.json`) → Pemeriksaan WebGL → Penampil WebGL (Model `.glb` & Tekstur) / *Fallback* Foto Asli**

Pemisahan modul kode:

- **Data katalog:** `data/products.json`
- **Antarmuka & halaman:** `src/pages/`, `src/styles/`, `src/js/ui/`
- **Modul 3D WebGL (`src/js/gl/`):**
  - `math.js` — matriks 4x4 (translasi, rotasi, skala, perspektif) dan matriks normal
  - `glb-loader.js` — pemuat GLB (POSITION, NORMAL, TEXCOORD_0, indeks) dan perhitungan *bounding box*
  - `renderer.js` — shader pencahayaan kain, unggah tekstur motif (*mirrored repeat*, mipmap, anisotropi), dan penggambaran mesh
  - `viewer.js` — `window.Batik3DViewer`: orbit 360°, zoom, skala, putar otomatis, pembingkaian kamera, preset UV per model, dan *fallback* bila WebGL gagal

Model yang dapat ditempeli motif batik pada halaman "Lihat Kain 3D": Lembar Kain (`kain.glb`), Kemeja (`shirt_sketchfab.glb`), Blus (`blue_blouse.glb`), Gaun (`dress_sketchfab.glb`), dan Tas Tote (`totebag_dns.glb`). Skala motif tiap model diatur pada `PRESETS` di `viewer.js`.

## 9. Daftar Luaran Wajib

- [ ] Demo aplikasi publik (GitHub Pages / Vercel) dan repositori GitHub
- [ ] Simulasi katalog 3D interaktif sesuai 4 unsur minimum grafika komputer
- [ ] Video demo berdurasi 60–90 detik (`docs/laporan/`)
- [ ] Laporan akhir dan materi presentasi (`docs/laporan/`)
- [ ] Catatan progress mingguan (`docs/progress/`), validasi mitra (`docs/validasi-mitra.md`), kontribusi anggota (`docs/kontribusi.md`), dan keterbukaan penggunaan AI (`docs/penggunaan-ai.md`)

## 10. Struktur Direktori

```text
FP-GrafKom-10/
├── index.html       # Halaman Beranda (entry point GitHub Pages / Vercel)
├── assets/          # Aset produksi web (models, textures, photos, icons)
├── data/            # Skema & data katalog produk tervalidasi (JSON)
├── docs/            # Arahan tim, diagram, progress, validasi mitra, kontribusi, log AI, sumber aset, laporan
├── source/          # File kerja mentah non-web (Blender)
└── src/             # Kode sumber web (pages, styles, js/gl, js/ui)
```

### Dokumen Terkait

- [Arahan Pengembangan Tim](./docs/arahan-pengembangan.md)
- [Validasi Mitra](./docs/validasi-mitra.md)
- [Pembagian Tugas & Kontribusi](./docs/kontribusi.md)
- [Log Penggunaan AI](./docs/penggunaan-ai.md)
- [Sumber & Lisensi Aset](./docs/sumber-aset.md)
- [Catatan Progress Mingguan](./docs/progress/)
- [Laporan Akhir & Video Demo](./docs/laporan/)

### Referensi 3D Configurator (AMT)

- [Bandicoot Imaging — 3D Fabric Configurator](https://www.bandicootimaging.com/resources/3d-fabric-configurator) — referensi digitalisasi tekstur kain PBR, *pattern repeat*, dan pencahayaan permukaan kain
- [We Wear — 3D Configurator](https://wewear.tech/en/3d-configurator) — referensi interaksi 360° *real-time*, pergantian motif pada model `.glb`, ringkasan produk terpilih, dan visualisasi pada model pakaian

---
