# Panduan Pengelolaan Konten JSON — Ashabul Jannah

Dokumen ini menjelaskan cara menambah, memperbarui, dan memvalidasi data kategori dan sholawat pada Ashabul Jannah tanpa mengubah komponen kode utama.

## 1. Berkas Data Utama
- `data/categories.json`: Daftar kategori sholawat.
- `data/sholawat.json`: Daftar lirik sholawat.

## 2. Menambah Kategori (`data/categories.json`)
Setiap objek kategori wajib memiliki:
- `id` *(string, unik)* — contoh: `"cat-maulid"`
- `slug` *(string, unik, huruf kecil + tanda hubung)* — contoh: `"sholawat-maulid"`
- `name` *(string)* — nama tampil kategori
- `description` *(string, opsional)* — ringkasan kategori
- `sortOrder` *(number)* — urutan tampil (angka kecil tampil lebih awal)

## 3. Menambah Sholawat (`data/sholawat.json`)
Setiap objek sholawat wajib memenuhi skema PRD Bagian 12:
- `id` *(string, unik)* — contoh: `"sh-0011"`
- `slug` *(string, unik, stabil)* — contoh: `"sholawat-munjiyat"`
- `title` *(string)* — judul utama
- `aliases` *(array string, opsional)* — variasi ejaan/nama lain untuk mempermudah pencarian
- `categoryIds` *(array string)* — harus merujuk ke `id` yang ada di `categories.json`
- `description` *(string, opsional)* — deskripsi singkat
- `keywords` *(array string, opsional)* — kata kunci pencarian tambahan
- `lyrics`:
  - `arabic` *(array string, wajib non-kosong)* — teks Arab per bait (simpan teks asli berharakat; jangan dinormalisasi)
  - `latin` *(array string, opsional)* — transliterasi Latin per bait sejajar dengan `arabic`
  - `translation` *(array string, opsional)* — terjemahan Bahasa Indonesia per bait; biarkan `[]` jika belum tersedia
- `isPopular` *(boolean)* — penanda tampil pada bagian Sholawat Populer
- `isRecommended` *(boolean, opsional)* — penanda tampil pada Rekomendasi Bacaan
- `addedAt` & `updatedAt` *(string YYYY-MM-DD)*
- `sources` *(array objek)* — wajib minimal 1 objek `{"label": "...", "url": "https://..."}` (url opsional jika rujukan berupa kitab cetak, tetapi tidak boleh memakai URL contoh)
- `contentStatus` *(enum)* — `"draft"`, `"needs-review"`, `"reviewed"`, atau `"published"`. **Hanya item berstatus `"published"` yang ditampilkan ke pengguna.**
- `notes` *(string, opsional)* — catatan variasi lafaz

## 4. Checklist Sebelum Mengubah Status ke `published`
1. Pastikan `id` dan `slug` unik serta belum dipakai entri lain.
2. Pastikan `categoryIds` merujuk kategori yang valid di `data/categories.json`.
3. Periksa huruf Arab, harakat, tanda baca, dan pemenggalan bait secara manual.
4. Periksa konsistensi transliterasi Latin dan terjemahan.
5. Pastikan sumber rujukan valid dan dicantumkan pada `sources`.
6. Uji pencarian judul, alias, dan potongan lirik di browser setelah menyimpan JSON.
