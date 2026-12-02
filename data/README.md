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

Empat motif baru (`motif-baru-01` sampai `motif-baru-04`, kode `BTG 004`-`BTG 007`) didefinisikan di `src/js/ui/site-config.js` dengan skema yang sama dan otomatis digabung ke katalog (tanpa menggandakan `id`). Nama, bahan, teknik, ukuran, harga, dan cerita masih berupa data sementara karena menunggu data resmi pemilik. Setelah data lengkap, perbarui field tersebut atau pindahkan objeknya ke `data/products.json`.
