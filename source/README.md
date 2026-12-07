# File Kerja Mentah (`source/`)

Folder ini menyimpan file sumber non-web sebelum diekspor ke `assets/`.

- `blender/`: file proyek Blender (`.blend`) untuk model kain 3D dan pengembangan lanjutan.

Ketentuan singkat:
- Pastikan koordinat UV `[0, 1]` rapi dan arah motif sesuai sebelum ekspor.
- Ekspor model siap web ke `assets/models/` dalam format `.glb` (target ukuran < 2 MB).
- File cadangan otomatis Blender (`*.blend1`, `*.blend2`) sudah diabaikan di `.gitignore`.
