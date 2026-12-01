# Struktur Kode Sumber (`src/`)

Pembagian modul kode mengikuti arsitektur di `README.md` dan `docs/arahan-pengembangan.md`:

- `src/pages/` — halaman aplikasi: Beranda, Katalog, Detail Produk, Tentang Mitra, dan Portofolio (masalah mitra, solusi, peran anggota).
- `src/styles/` — stylesheet responsif (*mobile-first*).
- `src/js/three/` — modul grafika komputer berbasis Three.js:
  - `fallback.js` — deteksi dukungan WebGL dan pengalihan ke foto asli bila gagal.
  - `scene.js` — inisialisasi `WebGLRenderer`, `Scene`, dan kamera perspektif.
  - `lighting.js` — pencahayaan (*key light* & *fill light*) untuk shading kain.
  - `modelLoader.js` — pemuatan model `.glb`, skala proporsi, dan pemetaan tekstur PBR (`MeshStandardMaterial`).
  - `controls.js` — transformasi objek, `OrbitControls` (rotasi 360°, zoom), dan *reset* tampilan.
  - `index.js` — orkestrasi modul, *render loop*, *resize*, dan *dispose* memori WebGL.
- `src/js/ui/` — pemuatan `data/products.json`, *rendering* kartu katalog, kontrol antarmuka, dan tombol kontak UMKM.
