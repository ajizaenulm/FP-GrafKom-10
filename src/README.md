# Struktur Kode Sumber (`src/`)

Halaman awal berada di `index.html` (root) agar langsung dapat diakses pada GitHub Pages / Vercel. Pembagian kode di `src/`:

- `src/pages/` — halaman aplikasi:
  - `katalog.html` — katalog produk dengan pencarian dan filter teknik
  - `detail.html` — detail produk & konfigurator 3D (ATM *Bandicoot Imaging* & *We Wear*)
  - `tentang-mitra.html` — profil, lokasi, dokumentasi, dan kontak UMKM
- `src/styles/` — stylesheet modular responsif (`base.css`, `components.css`, `pages.css`).
- `src/js/ui/` — logika antarmuka:
  - `nav.js` — navigasi responsif
  - `data-service.js` — pemuatan `data/products.json` (dengan mode pratinjau otomatis bila JSON masih kosong)
  - `catalog-ui.js` — rendering kartu katalog, pencarian, dan filter
  - `detail-ui.js` — panel swatch motif, spesifikasi, dan ringkasan pesan kontak UMKM
  - `viewer-bridge.js` — deteksi WebGL, kontrol toolbar, mode 3D vs Foto Asli, dan penghubung ke modul 3D
- `src/js/gl/` — modul 3D WebGL murni: `math.js` (matriks), `glb-loader.js` (pemuat GLB), `renderer.js` (shader, tekstur, gambar mesh), `viewer.js` (`window.Batik3DViewer`, kontrol, kamera, fallback).

## Kontrak Integrasi Frontend → Modul 3D

Modul `src/js/gl/viewer.js` cukup menargetkan `<canvas id="batik-3d-canvas">` dan mendaftarkan objek `window.Batik3DViewer` dengan method berikut:

- `loadProduct({ product, modelUrl, textureUrl })`
- `rotateBy({ yaw, pitch })`
- `resize({ width, height })`
- `setScale(scale)`
- `zoomIn()` / `zoomOut()`
- `setAutoRotate(enabled)`
- `resetView()`

Atau mendengarkan *custom event* `batik:viewer-command` pada `window`.

Peristiwa tambahan dari modul 3D ke `viewer-bridge.js`: `batik:viewer-status` (pesan status) dan `batik:viewer-failed` (WebGL/model gagal, antarmuka kembali ke pratinjau 2D).
