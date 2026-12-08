# Petunjuk konfigurasi Supabase — Ashabul Jannah

1. Buka `js/supabase-client.js`.
2. `SUPABASE_URL` sudah diisi dengan URL project dari dashboard.
3. Ganti `ISI_PUBLISHABLE_KEY_DI_SINI` pada `SUPABASE_PUBLISHABLE_KEY` dengan **Publishable Key** dari Supabase → Settings → API Keys.
4. Jangan pernah memasukkan Secret Key atau Service Role Key ke file frontend.
5. Jalankan website melalui local web server (contoh VS Code Live Server), bukan membuka `index.html` dengan `file://`.
6. Buka `/kelola/`, login menggunakan akun admin yang sudah dibuat melalui Supabase Auth dan didaftarkan pada tabel `admin_users`.

## Yang sudah diintegrasikan

- Katalog kategori dan sholawat dibaca dari Supabase.
- Pemetaan kolom lirik: `lyrics_arabic`, `lyrics_latin`, `lyrics_translation` ke bentuk data UI yang sudah digunakan halaman.
- Relasi kategori dibaca dari `sholawat_categories`.
- Pengunjung menerima data published sesuai RLS.
- Halaman kelola memerlukan login dan pemeriksaan keanggotaan `admin_users`.
- CRUD sholawat dan relasi kategori diarahkan ke Supabase.
- Status Draft/Published tersedia pada form admin.
- Favorit, riwayat, dan preferensi tetap memakai LocalStorage.

## Catatan pengujian

File JavaScript telah diperiksa sintaksnya. Integrasi live belum dapat diuji dari sini karena membutuhkan Publishable Key milik project dan sesi admin. Setelah key diisi, uji login, tampilan katalog, tambah/edit/hapus data, relasi kategori, dan status publikasi sebelum deploy.
