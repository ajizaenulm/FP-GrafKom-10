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
- `src/js/three/` — modul Three.js (`fallback.js`, `scene.js`, `lighting.js`, `modelLoader.js`, `controls.js`, `index.js`).

## Kontrak Integrasi Frontend → Three.js

Modul `src/js/three/index.js` cukup menargetkan `<canvas id="batik-3d-canvas">` dan mendaftarkan objek `window.Batik3DViewer` dengan method berikut:

- `loadProduct({ product, modelUrl, textureUrl })`
- `rotateBy({ yaw, pitch })`
- `resize({ width, height })`
- `setScale(scale)`
- `zoomIn()` / `zoomOut()`
- `setAutoRotate(enabled)`
- `resetView()`

Atau mendengarkan *custom event* `batik:viewer-command` pada `window`.
