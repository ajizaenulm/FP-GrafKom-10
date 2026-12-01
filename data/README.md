# Data katalog

`products.json` sengaja berupa array kosong. Tambahkan produk setelah informasi dan aset diperiksa bersama mitra. Satu objek produk memiliki field:

| Field | Isi |
| --- | --- |
| `id` | Kode unik berupa teks |
| `name` | Nama yang disahkan mitra |
| `model` | Path GLB relatif terhadap index.html, misalnya `./assets/models/kain.glb` |
| `texture` | Opsional, path gambar motif; jika kosong gunakan material bawaan GLB |
| `textureTargets` | Opsional, array nama mesh kain yang menerima tekstur; jika tidak diisi, seluruh mesh mendapat tekstur |
| `photo` | Opsional, path foto asli |
| `description` | Deskripsi produk |
| `story` | Cerita motif dari mitra |
| `fabric` | Bahan |
| `dimensions` | Ukuran yang dikonfirmasi |
| `availability` | Status ketersediaan |

Nama file dalam tabel adalah contoh; file asetnya belum dibuat. Jangan mengisi harga, cerita motif, dan ketersediaan berdasarkan dugaan. Model perlu memiliki UV. Untuk produk dengan banyak bagian, gunakan textureTargets agar bagian polos tidak ikut diberi motif.
