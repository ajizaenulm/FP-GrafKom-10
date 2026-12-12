# Data Katalog (`data/`)

Berkas `products.json` menyimpan daftar produk batik **Kampung Batik Tin Gundih** yang telah diverifikasi bersama mitra (Tahap 1–2).

## Skema Item `products.json`

```json
{
  "id": "batik-01",
  "kode": "BTG-001",
  "nama": "Nama Motif Batik",
  "bahan": "Katun Primisima",
  "teknik": "Batik Tulis / Cap",
  "dimensi": {
    "panjangCm": 220,
    "lebarCm": 115
  },
  "harga": 0,
  "ketersediaan": "Tersedia",
  "cerita": "Penjelasan singkat mengenai filosofi atau cerita motif.",
  "model": "assets/models/kain.glb",
  "teksturDepan": "assets/textures/contoh-depan.jpg",
  "teksturBelakang": "assets/textures/contoh-belakang.jpg",
  "fotoAsli": [
    "assets/photos/contoh-1.jpg"
  ]
}
```

Isi `products.json` baru dimasukkan setelah data produk, foto asli, dan tekstur *flat-lay* mendapat persetujuan mitra.

## Motif Tambahan (`src/js/ui/site-config.js`)

Katalog kini memuat 14 motif dari PDF `KATALOG DIGITAL BATIK TIN GUNDIH` (Des 2026). Setiap entri di `data/products.json` memuat nama, cerita/makna, tekstur 3D, thumbnail kartu, dan swatch. Harga, bahan, teknik, serta ukuran masih menunggu data resmi mitra sehingga ditampilkan sebagai "Tanya Harga"/"Tanya Stok".
