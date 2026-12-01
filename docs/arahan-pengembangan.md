# Arahan Pengembangan Tim — Katalog Batik Tin Gundih 3D

Dokumen ini menjadi panduan kerja kolaboratif tim pengembang **Final Project Grafika Komputer Kelas F 2026 (Kelompok 10)** dengan tema **“Memanfaatkan ilmu grafika komputer untuk memberi nilai tambah pada usaha UMKM”** bersama mitra **Kampung Batik Tin Gundih**.

Pengembangan menggunakan pendekatan **AMT (*Amati, Tiru, Modifikasi*)** dan memastikan terpenuhinya empat unsur minimum grafika komputer:
1. **Transformasi dan kontrol kamera** (rotasi, skala, `OrbitControls`, *zoom*, *reset*)
2. **Model pencahayaan dan shading** (*key light*, *fill light*, material PBR `MeshStandardMaterial`)
3. **Pemetaan tekstur** (pemetaan UV model `.glb` dengan tekstur motif batik)
4. **Interaktivitas** (pemilihan motif secara *real-time*, inspeksi 360°, perbandingan foto asli, dan kontak UMKM)

---

## 1. Alur Sistem (*System Flow*)

Berikut alur kerja sistem dari sisi pengunjung hingga pemrosesan modul 3D dan *fallback*:

![Alur Sistem Katalog Batik Tin Gundih 3D](./diagrams/system-flow.png)

Tahapan alur sistem:
1. ***Landing Page* (Beranda)**: Pengunjung melihat pengenalan singkat Kampung Batik Tin Gundih dan dapat mengakses **Katalog Produk**, **Tentang Mitra**, maupun **Halaman Portofolio**.
2. **Katalog Produk**: Pengunjung menelusuri daftar batik dan memilih satu produk untuk dieksplorasi.
3. **Muat Data Produk (`data/products.json`)**: Aplikasi membaca metadata produk terpilih (nama motif, bahan, dimensi, harga, cerita, jalur tekstur, dan foto asli).
4. **Pengecekan WebGL (`fallback.js` — *WebGL Available?*)**: Sistem memeriksa dukungan WebGL sebelum menginisialisasi *renderer* 3D.
   - **Jalur Utama (Ya — WebGL Tersedia):**
     - **`scene.js` & `lighting.js`**: Menginisialisasi `WebGLRenderer`, `Scene`, kamera perspektif, serta konfigurasi pencahayaan dan *shading* agar lipatan kain dan warna motif tampil akurat.
     - **`modelLoader.js`**: Memuat model kain 3D (`assets/models/kain.glb`), menyesuaikan skala proporsi, dan menempelkan tekstur motif pada `MeshStandardMaterial`.
     - **`controls.js`**: Menyiapkan `OrbitControls` (rotasi horizontal/vertikal 360°, *zoom* terbatas, pengaturan skala, dan *reset* tampilan).
     - **`index.js`**: Mengorkestrasi seluruh modul, menjalankan *render loop*, menangani perubahan ukuran layar (*resize*), serta pembersihan memori WebGL (*dispose*).
     - **Tampilan 3D Interaktif**: Visualisasi kain batik 3D interaktif tampil dan dapat dieksplorasi langsung oleh pengguna.
   - **Jalur *Fallback* (Tidak — WebGL Tidak Tersedia / Gagal Muat):**
     - **Menonaktifkan 3D & Menampilkan Foto Asli**: Sistem menonaktifkan kanvas 3D dan menampilkan **Foto Produk Asli** tanpa menyebabkan halaman gagal dimuat.
5. **Detail Produk & Kontak UMKM**: Di kedua jalur, pengunjung tetap dapat membaca informasi produk, membandingkan foto asli, dan menekan tombol **“Tanyakan Produk”** untuk menghubungi mitra hingga sesi selesai (**END**).

---

## 2. Alur Pengembangan Tim (*Development Flow*)

Pengembangan dijalankan melalui satu tahap inisiasi bersama, dua jalur kerja paralel utama (jalur data/aset dan jalur teknis 3D/antarmuka), lalu bertemu pada tahap integrasi, pengujian, dan penyerahan luaran wajib:

![Alur Pengembangan Tim Katalog Batik Tin Gundih 3D](./diagrams/dev-flow.png)

---

## 3. Rincian Tahapan Pengembangan

### Tahap 1: *Interview* & Validasi Mitra (Inisiasi)
- Mengonfirmasi daftar produk/motif **Kampung Batik Tin Gundih** yang disetujui untuk ditampilkan pada katalog.
- Mengumpulkan informasi resmi produk (kode, nama motif, bahan, teknik pembuatan, dimensi `panjang × lebar`, harga, ketersediaan, serta filosofi/cerita motif).
- Meminta izin pengambilan foto produk asli dan foto datar (*flat-lay*) untuk tekstur 3D.
- Mengumpulkan kontak resmi mitra (nomor WhatsApp, alamat lokasi, dan profil singkat) serta mencatat hasilnya di [`docs/validasi-mitra.md`](./validasi-mitra.md).

---

### Tahap 2: Jalur Pengelolaan Data & Aset (Paralel 1)

1. ***Data Collection* (Foto & Informasi)**
   - Memotret produk asli (tampak utuh dan detail motif) serta foto *flat-lay* dengan pencahayaan merata untuk tekstur sisi depan (dan sisi belakang bila tersedia).
   - Mencatat sumber, pemilik, dan izin aset di [`docs/sumber-aset.md`](./sumber-aset.md).

2. **Pengolahan Aset & JSON**
   - Melakukan *perspective crop*, perapian tepi/*pattern repeat* bila diperlukan, penyesuaian warna, dan kompresi gambar tekstur agar siap dipakai pada material PBR 3D.
   - Menyusun data tervalidasi ke dalam `data/products.json` sesuai skema di [`data/README.md`](../data/README.md).

3. **Integrasi Data**
   - Menempatkan berkas JSON di `data/` serta aset gambar/tekstur terproses ke dalam `assets/textures/` dan `assets/photos/`.

---

### Tahap 3: Jalur Teknis Sistem 3D & Antarmuka (Paralel 2)

1. **Amati & Tiru Referensi 3D (Pendekatan AMT)**
   - Mempelajari dasar Three.js (`Scene`, `Camera`, `Renderer`, `Mesh`, `Light`, `OrbitControls`) dan mengamati proyek referensi *open-source* Three.js maupun konfigurator kain 3D berbasis web:
     - **[Bandicoot Imaging — 3D Fabric Configurator](https://www.bandicootimaging.com/resources/3d-fabric-configurator)**: Acuan alur digitalisasi kain fisik ke tekstur PBR, penyesuaian *tiling/pattern repeat*, dan respons permukaan kain terhadap pencahayaan pada `.glb`.
     - **[We Wear — 3D Configurator](https://wewear.tech/en/3d-configurator)**: Acuan interaksi konfigurator 3D *real-time* (rotasi 360°, pergantian motif pada `.glb`), tata letak responsif, ringkasan produk terpilih saat menghubungi penjual, serta kesiapan visualisasi pada model pakaian/produk jadi.
   - Menentukan standar tata letak antarmuka, kontrak data JSON, dan struktur modul 3D sebelum masuk tahap modifikasi.

Setelah acuan disepakati, pengerjaan dipecah menjadi **dua sub-jalur paralel**:

2. **Modifikasi Sistem 3D (`src/js/three/`)**
   - **Aset Model 3D:** Menggunakan model kain dasar berlipat ringan (`assets/models/kain.glb`, target < 2 MB) dengan pemetaan UV `[0, 1]` rapi dari Blender (`source/blender/`). Opsi penerapan ke model pakaian/tas (`.glb` di `assets/models/`) disiapkan untuk pengembangan lanjutan.
   - **Modul Three.js:**
     - `fallback.js` — deteksi dukungan WebGL dan penanganan *context lost* / gagal muat
     - `scene.js` — inisialisasi `WebGLRenderer`, `Scene`, dan kamera perspektif
     - `lighting.js` — pencahayaan atas-samping (*key light*) & *fill light*
     - `modelLoader.js` — pemuatan `.glb`, penyesuaian skala proporsi, dan pemetaan tekstur PBR (`MeshStandardMaterial`)
     - `controls.js` — `OrbitControls`, kontrol transformasi, dan *reset* tampilan
     - `index.js` — orkestrasi modul, *render loop*, *resize*, dan pembersihan memori WebGL (*dispose*)

3. **Modifikasi UI & Portofolio (`src/pages/`, `src/styles/`, `src/js/ui/`)**
   - Membangun lima halaman utama sesuai `README.md`: **Beranda**, **Katalog**, **Detail Produk**, **Tentang Mitra**, dan **Halaman Portofolio** (masalah mitra, solusi, serta peran tiap anggota).
   - Menerapkan tata letak responsif (*mobile-first*) untuk seluler, tablet, dan desktop.
   - Menyediakan kontrol antarmuka (pilih motif, *reset* kamera, bandingkan foto asli, dan tombol kontak UMKM).

---

### Tahap 4: Integrasi, Kalibrasi, & Pengujian
Titik temu antara jalur data/aset, sistem 3D, dan antarmuka:
- **Integrasi Menyeluruh:** Menghubungkan `data/products.json` dengan antarmuka katalog/detail dan penampil Three.js.
- **Kalibrasi Visual:** Menyesuaikan parameter material (`roughness`, `SRGBColorSpace`), *tone mapping*, dan intensitas cahaya agar tampilan motif 3D mendekati **Foto Asli**.
- **Pengujian Fungsional & *Fallback*:** Melakukan pengujian *black-box* seluruh interaksi, menguji kondisi kegagalan (WebGL nonaktif, gagal memuat `.glb`/tekstur, *context lost*) agar *fallback* ke foto asli berjalan aman, serta memeriksa performa dan responsivitas lintas ukuran layar.
- **Validasi Mitra:** Meninjau kesesuaian motif, informasi produk, dan kontak bersama mitra Kampung Batik Tin Gundih.

---

### Tahap 5: Publikasi & Luaran Akhir (*Finish*)
- **Publikasi Publik:** *Deploy* aplikasi dan halaman portofolio ke tautan publik (GitHub Pages / Vercel), lalu membagikan akses repositori GitHub kepada dosen pengampu (`wijay.cs@gmail.com`).
- **Video Demo:** Merekam video demo aplikasi berdurasi **60–90 detik** dan menyimpan tautan/berkasnya di `docs/laporan/`.
- **Laporan Akhir & Presentasi:** Menyusun laporan akhir pengerjaan FP dan slide presentasi di `docs/laporan/`.
- **Kelengkapan Dokumentasi & Tata Kelola:**
  - Rekap progress mingguan di `docs/progress/`
  - Pembagian peran dan kontribusi individu di [`docs/kontribusi.md`](./kontribusi.md) serta riwayat *commit* GitHub tiap anggota
  - Catatan validasi mitra di [`docs/validasi-mitra.md`](./validasi-mitra.md) dan atribusi aset di [`docs/sumber-aset.md`](./sumber-aset.md)
  - **Keterbukaan Penggunaan AI:** Setiap penggunaan AI (bagian/file mana dan AI apa yang digunakan) wajib dicatat di [`docs/penggunaan-ai.md`](./penggunaan-ai.md)
