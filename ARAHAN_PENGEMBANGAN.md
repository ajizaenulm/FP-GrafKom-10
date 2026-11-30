# Arahan Pengembangan Tim — Katalog Batik Tin Gundih 3D

Dokumen ini disusun sebagai panduan kerja kolaboratif bagi tim pengembang **Final Project Grafika Komputer (Kelompok 10)**. Arahan ini menjelaskan alur kerja dari tahap wawancara mitra hingga penyelesaian prototipe, dengan memanfaatkan pembagian tugas secara paralel agar pengembangan berjalan terukur.

---

## 1. Alur Sistem (*System Flow 3D Only*)

Sebelum memasuki alur pengembangan tim, berikut adalah gambaran alur kerja sistem utama aplikasi dari sisi pengguna hingga pemrosesan modul 3D:

![Alur Sistem Katalog Batik Tin Gundih 3D](./project-management/assets/system-flow.png)

Berdasarkan diagram di atas, alur sistem berjalan melalui tahapan berikut:
1. ***Landing Page***: Pengguna membuka halaman awal untuk melihat pengenalan singkat Kampung Batik Tin Gundih dan mengakses katalog.
2. ***Menu Catalog***: Pengguna menelusuri daftar produk batik pada halaman katalog dan memilih produk yang ingin dieksplorasi.
3. **Pengecekan Dukungan WebGL (*WebGL Available?*)**: Sistem memeriksa apakah browser dan perangkat pengguna mendukung WebGL sebelum melakukan inisialisasi *renderer* 3D.
   - **Jalur Utama (WebGL Tersedia):**
     - **`Scene.js` & `Lighting.js`**: Menginisialisasi `WebGLRenderer`, `Scene`, kamera perspektif, serta konfigurasi pencahayaan agar kontur lipatan dan warna motif tampil akurat.
     - **`ModelLoader.js`**: Memuat model dasar kain 3D (`.glb`), menerapkan skala proporsi kain, dan menempelkan tekstur motif produk.
     - **`Controls.js`**: Menyiapkan kontrol interaksi (`OrbitControls` untuk rotasi horizontal/vertikal, *zoom*, pengaturan skala, dan *reset* tampilan).
     - **`Index.js`**: Mengorkestrasi seluruh modul (`Scene`, `Lighting`, `ModelLoader`, dan `Controls`), menjalankan *render loop*, menangani perubahan ukuran layar (*resize*), serta mengelola memori WebGL.
     - **Tampilan 3D *Interactive***: Visualisasi kain batik 3D interaktif berhasil ditampilkan kepada pengguna hingga sesi selesai (**END**).
   - **Jalur *Fallback* (WebGL Tidak Tersedia):**
     - **Menonaktifkan Tampilan 3D & Menampilkan Foto Asli**: Sistem otomatis menonaktifkan kanvas 3D dan mengalihkan tampilan ke **Foto Asli** produk tanpa menyebabkan *crash* halaman, lalu proses selesai (**END**).

---

## 2. Referensi Alur Pengembangan (*Development Flow*)

Pengembangan proyek mengikuti alur kerja paralel sebagaimana diilustrasikan pada diagram referensi berikut:

![Referensi Alur Pengembangan Tim](./project-management/assets/dev-flow.png)

Secara garis besar, alur pengembangan terbagi menjadi **satu tahap inisiasi bersama**, **dua jalur pengerjaan paralel utama** (jalur pengelolaan data dan jalur pengembangan teknis antarmuka/3D), serta **satu tahap integrasi dan penyelesaian akhir (*Finishing Prototipe*)**.

---

## 3. Rincian Tahapan Pengembangan

### Tahap 1: *Interview* Mitra (Inisiasi & Validasi Kebutuhan)
Tahap ini merupakan titik awal yang menjadi landasan bagi seluruh jalur pengembangan berikutnya. Fokus kegiatan meliputi:
- Mengonfirmasi daftar motif batik **Kampung Batik Tin Gundih** yang disetujui untuk ditampilkan pada katalog.
- Mengumpulkan informasi resmi produk (nama motif, bahan, teknik pembuatan, dimensi `panjang × lebar`, harga, serta narasi/filosofi motif).
- Meminta izin pengambilan dokumentasi foto produk asli dan foto datar (*flat-lay*) untuk kebutuhan tekstur 3D
- mengumpulkan informasi kontak resmi mitra (nomor WhatsApp, alamat untuk Google Maps, dan profil singkat).

---

### Tahap 2: Jalur Pengelolaan Data (Paralel 1)
Jalur ini berfokus pada kesiapan konten dan aset visual agar siap diintegrasikan ke dalam aplikasi.

1. ***Data Collection***
   - Melakukan pemotretan produk asli (tampak keseluruhan dan detail motif) serta pemotretan *flat-lay* dengan pencahayaan merata untuk tekstur sisi depan (dan sisi belakang apabila tersedia).
   - Mengompilasi seluruh catatan hasil wawancara terkait spesifikasi produk dan profil mitra ke dalam dokumen terstruktur.

2. ***Data Processing (Backend / Pengolahan Data & Aset)**
   - Melakukan *perspective crop*, penyesuaian warna, dan kompresi gambar tekstur motif.
   - Menyusun data tervalidasi ke dalam format JSON sesuai skema.

3. ***Data Injection***
   - Menempatkan berkas JSON dan seluruh aset gambar/tekstur yang telah diproses ke dalam direktori proyek.

---

### Tahap 3: Jalur Teknis Sistem 3D & Antarmuka (Paralel 2)
Berjalan bersamaan dengan Jalur 2, jalur ini berfokus pada pembangunan perangkat lunak dan sistem visualisasi 3D.

1. **Cari Referensi *3D Website***
   - Mencari dan menganalisis referensi katalog 3D berbasis web yang sudah ada untuk kemudian diterapkan menggunakan pendekatan **Amati, Tiru, Modifikasi (ATM)** ke dalam sistem ini.
   - Melalui proses ATM tersebut, tim menentukan standar tata letak antarmuka dan mekanisme interaksi 3D.

Setelah referensi dan kontrak teknis disepakati, pengerjaan dipecah menjadi **dua sub-jalur paralel**:

2. **Modifikasi 3D Sistem**
   - **Aset Model 3D:** Membuat 1 model kain dasar berlipat ringan dengan pemetaan UV `[0, 1]` yang rapi di Blender, lalu mengekspornya ke format `.glb` (`kain-batik.glb`, target < 2 MB).

   - **Modul JavaScript 3D:** Mengembangkan modul-modul Three.js secara terpisah dan paralel, yaitu:.

      - `fallback.js` (deteksi WebGL)
      - `createScene.js` (inisialisasi *renderer*, *scene*, kamera)
      - `lighting.js` (pencahayaan atas-samping & *fill light*)
      - `modelLoader.js` (pemuatan `.glb`, skala proporsi)
      - `controls.js` (`OrbitControls`, skala seragam, dan *reset*).

   - **Orkestrasi:** Menyatukan seluruh modul tersebut pada `index.js` beserta pengelolaan *render loop*, *resize*, dan pembersihan memori WebGL (*dispose*).

3. **Modifikasi HTML & CSS (Antarmuka & Responsivitas)**
   - Membangun empat halaman utama.
   - Menerapkan desain responsif (*mobile-first*) untuk perangkat seluler, tablet, dan desktop.
   - Menyediakan komponen antarmuka interaktif.

---

### Tahap 4: *Finishing* Prototipe (Integrasi, Kalibrasi, & Pengujian)
Tahap ini merupakan titik temu antara hasil **Data Injection**, **Modifikasi 3D Sistem**, dan **Modifikasi HTML & CSS**.
- **Integrasi Menyeluruh:** Menghubungkan data produk asli (`products.json`) dengan antarmuka halaman detail dan penampil Three.js.
- **Kalibrasi Visual:** Menyesuaikan parameter material (`roughness`, `SRGBColorSpace`), *tone mapping*, dan intensitas pencahayaan agar warna motif pada tampilan 3D mendekati warna pada **Foto Asli**.
- **Pengujian Fungsional & Keandalan:** Melakukan pengujian *black-box* pada seluruh fitur, mensimulasikan kondisi kegagalan (WebGL tidak aktif, gagal memuat `.glb`/tekstur, *context lost*) untuk memastikan *fallback* ke **Foto Asli** berjalan aman, serta memeriksa performa (*frame rate*) dan responsivitas di berbagai ukuran layar.

---

### Tahap 4: *Finish* (Finalisasi & Penyerahan)
- Melakukan *build* produksi dan publikasi aplikasi ke tautan daring (GitHub Pages / Vercel).
- Melakukan peninjauan akhir konten bersama mitra **Kampung Batik Tin Gundih**.
- Melengkapi dokumentasi pengujian, perbandingan tangkapan layar 3D dengan foto asli, serta memastikan riwayat kontribusi seluruh anggota tim tercatat rapi pada repositori Git/GitHub.
