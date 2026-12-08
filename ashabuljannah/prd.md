ASHABUL JANNAH
PRODUCT REQUIREMENTS DOCUMENT
Spesifikasi produk web app perpustakaan digital
lirik sholawat Nabi

INFORMASI DOKUMEN
Item	Keterangan
Nama produk	Ashabul Jannah
Jenis produk	Responsive Web Application
Versi dokumen	1.0
Tanggal	8 Desember 2026
Status	Draft untuk review dan persetujuan
Platform target	Browser smartphone, tablet, dan desktop
Teknologi inti	HTML5, CSS3, Vanilla JavaScript

Dokumen ini menjadi acuan kebutuhan produk, pengalaman pengguna, arsitektur frontend, implementasi, dan pengujian untuk pengembangan Ashabul Jannah.
 
Kontrol Dokumen
Versi	Tanggal	Perubahan	Status
1.0	8 Desember 2026	Penyusunan awal PRD berdasarkan kebutuhan produk.	Draft

Daftar Isi
•	1. Executive Summary
•	2. Product Vision & Mission
•	3. Problem Statement
•	4. Product Goals & Objectives
•	5. Target Audience & User Personas
•	6. Functional Requirements
•	7. Non-Functional Requirements
•	8. Feature Specifications
•	9. Information Architecture & Sitemap
•	10. User Flow
•	11. UI/UX Design Guidelines
•	12. Data Structure
•	13. Technical Architecture
•	14. MVP Scope
•	15. Future Development Roadmap
•	16. Acceptance Criteria
•	17. Risks & Mitigation
•	18. Success Metrics
•	19. Release, QA, dan Definition of Done
•	20. Asumsi, Keputusan, dan Pertanyaan Terbuka
•	Lampiran A. Contoh JSON
•	Lampiran B. Checklist Konten
CARA MEMBACA DOKUMEN
P0 = wajib tersedia untuk rilis MVP. P1 = penting tetapi dapat menyusul setelah fungsi inti stabil. P2 = pengembangan lanjutan. Semua angka target performa dan metrik pada dokumen ini adalah sasaran awal yang perlu divalidasi setelah implementasi dan pengujian.

 
1. Executive Summary
Ashabul Jannah adalah web application yang berfungsi sebagai perpustakaan digital lirik sholawat Nabi Muhammad SAW. Produk membantu pengguna menemukan judul sholawat, membaca lirik Arab, transliterasi Latin, dan terjemahan bahasa Indonesia, lalu menyimpan atau membagikan bacaan yang dibutuhkan. Website diakses langsung melalui browser tanpa kewajiban mengunduh aplikasi.
Aspek	Ringkasan
Masalah utama	Lirik tersebar di berbagai sumber; pencarian judul atau potongan lirik dan pembacaan melalui HP belum selalu praktis.
Solusi	Satu katalog terstruktur dengan pencarian langsung, kategori, halaman baca yang nyaman, favorit, riwayat, dan berbagi.
Pengguna utama	Jamaah majelis sholawat, anggota hadroh, santri/pelajar, penggemar sholawat, dan masyarakat umum.
Platform	Website responsif; mobile-first; dapat dibuka melalui browser Android, iOS, dan desktop.
MVP	Frontend statis HTML, CSS, dan Vanilla JS; data katalog dari JSON; preferensi dan daftar personal disimpan di LocalStorage.
Batasan awal	Tidak ada akun, sinkronisasi antarperangkat, panel admin online, atau streaming audio pada MVP.

KEPUTUSAN PRODUK UTAMA
MVP diprioritaskan sebagai katalog baca yang cepat dan mudah digunakan, bukan platform streaming atau jejaring sosial. Seluruh fitur inti harus tetap berguna tanpa login.

2. Product Vision & Mission
2.1 Visi
Menjadi perpustakaan digital lirik sholawat yang mudah diakses, nyaman dibaca, dan dapat diandalkan oleh masyarakat luas.
2.2 Misi
•	Mengumpulkan dan menyajikan lirik sholawat dalam format yang rapi dan terstruktur.
•	Mempermudah pencarian melalui judul, kategori, dan potongan teks lirik.
•	Mengutamakan keterbacaan teks Arab serta kejelasan transliterasi dan terjemahan.
•	Menyediakan alat sederhana untuk menyimpan, menyalin, dan membagikan bacaan.
•	Menjaga akurasi konten melalui proses pemeriksaan dan pencantuman sumber.
2.3 Prinsip Produk
Prinsip	Implikasi desain dan pengembangan
Mudah diakses	Tidak memerlukan akun; halaman utama dan pencarian mudah ditemukan.
Content first	Lirik adalah fokus utama; ornamen, iklan, dan elemen dekoratif tidak boleh mengganggu.
Mobile first	Kontrol utama mudah disentuh dan teks tetap terbaca di layar kecil.
Akurat dan transparan	Sumber, variasi teks, dan status terjemahan dicatat; koreksi dapat dilacak.
Ringan dan sederhana	Tidak memakai framework frontend; aset dan JavaScript dibatasi sesuai kebutuhan.
Privasi dasar	Data favorit/riwayat disimpan lokal; tidak ada pelacakan personal pada MVP.

3. Problem Statement
Pengguna yang ingin membaca lirik sholawat dapat mengalami beberapa hambatan: lirik berada di banyak tempat, ejaan judul dapat bervariasi, format teks tidak konsisten, teks Arab sulit dibaca pada layar kecil, dan pengguna perlu mengulang pencarian ketika ingin membuka lirik yang sama.
3.1 Pernyataan Masalah
PROBLEM STATEMENT
Pengguna membutuhkan tempat terpusat untuk menemukan dan membaca lirik sholawat secara cepat dan nyaman, tanpa proses instalasi maupun pembuatan akun.

3.2 Hipotesis Produk
•	Jika katalog memiliki metadata dan teks yang terstruktur, pengguna akan lebih mudah menemukan sholawat.
•	Jika pencarian mencakup judul dan potongan lirik, pengguna dapat menemukan konten meskipun hanya mengingat sebagian teks.
•	Jika halaman baca mendukung RTL, ukuran teks, dan ruang baca yang bersih, pengguna dapat membaca lebih nyaman.
•	Jika favorit dan riwayat disimpan lokal, pengguna dapat kembali ke bacaan tanpa login.
3.3 Ruang Lingkup Masalah
Produk berfokus pada penemuan, pembacaan, penyimpanan lokal, dan berbagi tautan/teks. Produk tidak dimaksudkan untuk menentukan hukum atau keutamaan suatu amalan, mengesahkan versi lirik secara keagamaan, atau menggantikan rujukan guru/ulama.
4. Product Goals & Objectives
ID	Tujuan	Indikator awal keberhasilan
G-01	Mempermudah penemuan sholawat	Pengguna dapat menemukan konten melalui judul atau potongan lirik; pencarian tidak memerlukan submit form.
G-02	Meningkatkan kenyamanan membaca	Teks Arab, Latin, dan terjemahan tampil terpisah dan terbaca pada layar 360 px.
G-03	Mempermudah akses ulang	Favorit dan riwayat dapat dibuka kembali setelah halaman dimuat ulang pada browser yang sama.
G-04	Mempercepat berbagi	Pengguna dapat menyalin lirik atau membagikan tautan/teks melalui fitur berbagi perangkat atau WhatsApp.
G-05	Mudah dikelola developer	Konten dapat ditambah melalui berkas JSON tanpa mengubah komponen utama.

4.1 Non-goals MVP
•	Akun pengguna, autentikasi, dan sinkronisasi cloud.
•	Panel admin online untuk mengubah data dari browser.
•	Streaming atau hosting audio/video sholawat.
•	Komentar, forum, chat, dan interaksi sosial.
•	Personalisasi berbasis profil atau rekomendasi machine learning.
•	Pengiriman konten langsung oleh publik tanpa proses moderasi.
5. Target Audience & User Personas
Persona	Kebutuhan	Hambatan	Prioritas desain
Jamaah majelis sholawat	Membuka lirik saat kegiatan dan berpindah antarjudul dengan cepat.	Waktu terbatas; layar HP; jaringan bisa tidak stabil.	Pencarian cepat, teks besar, navigasi sederhana.
Anggota hadroh	Mencari teks lengkap dan membandingkan bagian Arab/Latin.	Perlu susunan bait yang konsisten dan mudah diikuti.	Blok lirik terstruktur, RTL benar, salin teks.
Santri/pelajar	Membaca, memahami transliterasi, dan melihat terjemahan.	Belum hafal judul atau hanya ingat potongan lirik.	Pencarian teks penuh dan tampilan berlapis.
Pengguna umum	Menemukan sholawat populer dan membagikannya.	Tidak terbiasa dengan aplikasi yang rumit.	Homepage jelas, kategori, CTA yang mudah dikenali.

5.1 Aksesibilitas Pengguna
Desain harus mempertimbangkan pengguna dengan kemampuan visual beragam, kebiasaan mengetik yang berbeda, serta penggunaan satu tangan di smartphone. Ukuran teks dapat diperbesar; ikon penting disertai label atau nama aksesibel; warna bukan satu-satunya penanda status.
6. Functional Requirements
Kebutuhan fungsional berikut menjadi daftar persyaratan yang dapat diturunkan menjadi tiket pengembangan. Prioritas P0 wajib tersedia pada MVP, P1 disarankan untuk MVP bila kapasitas memungkinkan, dan P2 masuk roadmap.
ID	Fitur	Prioritas	Persyaratan
FR-001	Navigasi utama	P0	Pengguna dapat menuju Beranda, Semua Sholawat, Kategori, Favorit, Riwayat, dan Pengaturan. Navigasi menyesuaikan ukuran layar.
FR-002	Homepage	P0	Menampilkan identitas produk, kolom pencarian, kategori, sholawat populer, dan konten terbaru/rekomendasi jika datanya tersedia.
FR-003	Pencarian langsung	P0	Hasil diperbarui saat pengguna mengetik; tanpa tombol submit wajib. Pencarian minimal mencakup judul dan teks lirik Latin; bidang Arab/terjemahan dapat ikut diindeks.
FR-004	Normalisasi pencarian	P0	Pencarian tidak peka huruf besar/kecil, spasi berlebih, dan perbedaan tanda baca sederhana. Normalisasi karakter Arab/harakat digunakan untuk pencarian tanpa mengubah teks tampilan.
FR-005	Hasil pencarian	P0	Menampilkan judul, kategori, dan cuplikan yang relevan; menyediakan state loading, hasil kosong, dan error data.
FR-006	Daftar semua sholawat	P0	Menampilkan katalog dengan urutan judul atau tanggal; mendukung filter kategori.
FR-007	Detail sholawat	P0	Menampilkan judul, kategori, deskripsi opsional, Arab, Latin, terjemahan opsional, sumber, dan kontrol tindakan.
FR-008	Teks RTL/LTR	P0	Teks Arab menggunakan arah RTL dan alignment yang sesuai; transliterasi/terjemahan LTR.
FR-009	Favorit lokal	P0	Tambah/hapus favorit; status tetap ada setelah reload pada browser/perangkat yang sama.
FR-010	Salin lirik	P0	Menyalin pilihan: seluruh konten atau bagian tertentu; memberi umpan balik berhasil/gagal.
FR-011	Bagikan	P0	Membagikan tautan detail menggunakan Web Share API jika didukung; fallback ke tautan WhatsApp dan/atau salin tautan.
FR-012	Kategori	P0	Daftar kategori dapat dibuka dan menampilkan item terkait; kategori dikelola melalui JSON.
FR-013	Dark/Light mode	P1	Pengguna dapat memilih tema; preferensi disimpan di LocalStorage. Default mengikuti preferensi sistem ketika belum ada pilihan.
FR-014	Riwayat bacaan	P1	Mencatat item terakhir dibuka dan waktu akses; maksimal 50 item unik atau batas yang ditentukan implementasi.
FR-015	Preferensi baca	P1	Pengguna dapat mengubah ukuran huruf dan mengaktifkan mode fokus/layar penuh bila browser mendukung.
FR-016	Posisi baca terakhir	P1	Menyimpan posisi scroll per item secara lokal dan memulihkannya saat item dibuka kembali.
FR-017	Paginasi/lazy rendering	P1	Katalog panjang tidak membuat tampilan lambat; implementasi boleh memakai paginasi sederhana atau render bertahap.
FR-018	PWA/offline	P2	Manifest dan service worker untuk cache aset serta katalog; perilaku offline dijelaskan dan diuji.
FR-019	Audio player	P2	Memutar audio yang sumber dan hak penggunaannya jelas; sinkronisasi lirik bukan syarat awal.
FR-020	Admin dashboard	P2	Pengelolaan data daring memerlukan autentikasi dan backend/API; bukan bagian dari frontend statis MVP.
FR-021	Kontribusi konten	P2	Pengguna dapat mengirim usulan konten melalui sistem dengan moderasi dan perlindungan spam.

7. Non-Functional Requirements
Kategori	Persyaratan
Responsivitas	Layout berfungsi pada lebar 320 px hingga layar desktop lebar; tidak ada scroll horizontal yang tidak disengaja.
Performa	Sasaran awal: homepage dapat digunakan dalam 3 detik pada koneksi seluler 4G kondisi uji yang wajar; JavaScript dan JSON katalog dijaga ringan. Ukur dengan Lighthouse dan perangkat nyata.
Aksesibilitas	Target praktik WCAG 2.2 AA: kontras memadai, navigasi keyboard, fokus terlihat, label kontrol, struktur heading, dan teks alternatif untuk gambar informatif.
Keandalan	Jika data JSON gagal dimuat, tampilkan pesan yang membantu dan tombol coba lagi; jangan biarkan halaman kosong.
Kompatibilitas	Uji pada versi terkini dan satu versi mayor sebelumnya untuk Chrome Android, Safari iOS, Chrome/Edge desktop, dan Firefox desktop.
Keamanan	Gunakan HTTPS; hindari menyisipkan konten JSON dengan innerHTML tanpa sanitasi; gunakan textContent untuk teks pengguna/konten.
Privasi	Tidak meminta nama, email, nomor telepon, atau lokasi pada MVP. Favorit/riwayat tersimpan lokal di perangkat.
Maintainability	Pisahkan data, UI, utilitas, pencarian, dan penyimpanan lokal; gunakan nama variabel dan fungsi yang konsisten.
SEO	Setiap halaman utama memiliki title, meta description, heading yang jelas, URL konsisten, dan konten teks yang dapat dirayapi. Detail sholawat sebaiknya memiliki halaman statis/metadata per slug bila SEO per judul menjadi prioritas.
Lokalisasi	Bahasa antarmuka MVP adalah Bahasa Indonesia; konten Arab, Latin, dan terjemahan dikelola sebagai data terpisah.

CATATAN PERFORMA
Angka 3 detik adalah target produk awal, bukan jaminan untuk semua jaringan/perangkat. Catat perangkat, ukuran katalog, dan kondisi jaringan saat pengujian agar hasilnya dapat dibandingkan.

8. Feature Specifications
8.1 Homepage
Tujuan: memberi orientasi cepat dan jalur langsung ke pencarian atau kategori.
•	Header: logo/nama Ashabul Jannah dan navigasi utama.
•	Hero: judul singkat, deskripsi, dan kolom pencarian yang dominan.
•	Kategori pilihan: kartu/chip kategori yang paling relevan.
•	Sholawat populer: hanya tampil bila data memiliki penanda populer yang valid.
•	Baru ditambahkan: urut menurun berdasarkan addedAt.
•	Rekomendasi: untuk MVP dapat berupa kurasi statis, bukan rekomendasi personal.
•	Footer: informasi produk, sumber/kebijakan konten, dan kontak koreksi jika disediakan.
8.2 Search System
Pencarian dilakukan di sisi klien dengan sumber data JSON. Untuk katalog berukuran kecil hingga menengah, indeks dibuat saat data selesai dimuat dan pencocokan dijalankan secara lokal.
Aspek	Aturan implementasi
Bidang pencarian	title, aliases, transliteration, arabic, translation, dan keywords bila terisi.
Normalisasi umum	trim, lowercase, normalisasi Unicode, penyederhanaan spasi, dan penghapusan tanda baca yang tidak relevan.
Arab	Buat nilai pencarian ternormalisasi terpisah untuk menangani harakat/tanda baca; jangan mengubah nilai Arab asli yang ditampilkan.
Interaksi	Debounce sekitar 150-250 ms bila diperlukan; tampilkan hasil seketika untuk katalog kecil.
Peringkat	Prioritaskan kecocokan judul persis/awalan, lalu alias, kata kunci, transliterasi, dan potongan lirik.
Kosong/error	Tampilkan instruksi ubah kata kunci, kategori terkait bila relevan, dan pesan jika berkas data gagal dibaca.

8.3 Halaman Detail dan Pengalaman Membaca
•	Judul dan metadata ditampilkan sebelum blok lirik.
•	Setiap bait/blok memiliki struktur tetap agar Arab, Latin, dan terjemahan tetap sejajar.
•	Baris Arab menggunakan dir="rtl" dan lang="ar"; teks Latin menggunakan dir="ltr" dan lang="id" bila sesuai.
•	Tombol favorit, salin, dan bagikan berada di area mudah dijangkau tetapi tidak menutupi teks.
•	Jika terjemahan atau transliterasi tidak tersedia, sembunyikan bagian kosong dan tampilkan status yang jelas bila dibutuhkan.
•	Sumber teks dan catatan variasi dicantumkan di bagian informasi konten.
•	Navigasi sebelumnya/berikutnya mengikuti urutan katalog dan memiliki label aksesibel.
8.4 Favorit dan Riwayat
Favorit menyimpan daftar ID sholawat, bukan salinan seluruh objek. Riwayat menyimpan ID, timestamp terakhir dibuka, dan posisi baca opsional. Data bersifat per browser/perangkat; menghapus data browser dapat menghilangkannya.
8.5 Salin dan Bagikan
Tombol salin menggunakan Clipboard API pada konteks HTTPS/localhost. Bila API tidak tersedia atau ditolak, sediakan fallback yang masih dapat diakses. Bagikan menggunakan navigator.share bila didukung; fallback berupa tautan WhatsApp dengan teks yang telah di-encode dan opsi salin tautan. URL harus berasal dari URL halaman yang benar, bukan dibentuk dari string yang tidak tervalidasi.
8.6 Pengaturan Baca
Ukuran teks memiliki pilihan terbatas (misalnya kecil, sedang, besar) dengan nilai default sedang. Preferensi tema dan ukuran font disimpan di LocalStorage. Fullscreen bersifat opsional karena izin dan dukungan berbeda antarbrowser; jangan menjadikan fullscreen sebagai satu-satunya cara membaca.
9. Information Architecture & Sitemap
/                         Beranda
/sholawat/                Semua sholawat
/kategori/                Daftar kategori
/kategori/{slug}/         Daftar dalam kategori
/sholawat/{slug}/         Detail sholawat
/favorit/                 Favorit lokal
/riwayat/                 Riwayat lokal
/pengaturan/              Preferensi tampilan
/tentang/                 Tentang, sumber, dan kebijakan konten

Rute di atas adalah struktur URL yang direkomendasikan. Untuk hosting statis sederhana, developer dapat menerapkan multi-page HTML atau menghasilkan halaman statis per slug. Jika memilih single-page app berbasis hash/query, jelaskan konsekuensi SEO dan pastikan deep link tetap bisa dibuka langsung setelah refresh.
9.1 Aturan Navigasi
•	Logo/nama produk selalu kembali ke Beranda.
•	Judul hasil pencarian membuka halaman detail yang stabil dan dapat dibagikan.
•	Kategori dapat dijangkau dari homepage dan menu Semua Sholawat.
•	Favorit dan Riwayat tidak memerlukan akun.
•	Pengaturan tidak boleh menyembunyikan kontrol dasar seperti kembali ke Beranda.
•	Pada mobile, gunakan bottom navigation atau menu ringkas dengan label yang jelas; jangan menampilkan terlalu banyak item sekaligus.
10. User Flow
10.1 Alur pencarian sampai berbagi
Buka website
   ↓
Homepage tampil dan data katalog dimuat
   ↓
Ketik judul / kata / potongan lirik
   ↓
Sistem normalisasi dan mencocokkan data JSON
   ↓
Hasil ditemukan? ── Tidak → pesan “Tidak ditemukan” + ubah kata kunci
   │ Ya
   ↓
Pilih hasil pencarian
   ↓
Halaman detail sholawat
   ↓
Baca Arab / Latin / terjemahan
   ↓
Tambah favorit? ── Ya → simpan ID di LocalStorage
   ↓
Bagikan / salin? ── Ya → Web Share / WhatsApp / clipboard
   ↓
Kembali ke Beranda atau buka daftar Favorit

10.2 Alur membuka favorit
Buka menu Favorit
   ↓
Baca daftar ID favorit dari LocalStorage
   ↓
Cocokkan ID dengan katalog JSON
   ↓
Tampilkan daftar favorit
   ↓
Pilih item → buka detail
   ↓
Jika ID tidak ditemukan di katalog: tampilkan pemberitahuan
   dan sediakan opsi menghapus item yang tidak valid

10.3 Alur tanpa koneksi / kegagalan data
Jika berkas katalog belum berhasil dimuat, tampilkan status pemuatan atau kegagalan. Jika konten sudah dicache di masa mendatang melalui PWA, tampilkan label bahwa pengguna sedang melihat versi cache/offline. Pada MVP non-PWA, jangan menjanjikan akses offline penuh.
11. UI/UX Design Guidelines
11.1 Arah Visual
Arah desain yang direkomendasikan adalah Modern Islamic Digital Library: minimalis, hangat, elegan, dan tidak terlalu dekoratif. Identitas Islami dibangun melalui warna, tipografi, dan ornamen geometris yang digunakan secara hemat.
Token	Warna	Penggunaan
Primary / Emerald	#123D32	Header, tombol utama, navigasi aktif, elemen identitas.
Primary light	#1E5A49	Hover, variasi komponen, elemen pendukung.
Accent / Gold	#D6B66C	Aksen, garis pemisah, ikon penekanan, bukan teks kecil di atas putih.
Background / Cream	#F7F3E9	Latar utama mode terang dan area baca.
Surface / White	#FFFFFF	Kartu dan panel.
Text / Ink	#25332F	Teks isi dan heading di mode terang.
Muted	#5E6C66	Metadata dan teks sekunder dengan kontras yang cukup.
Dark background	#101A16	Latar mode gelap.
Dark surface	#1A2922	Kartu dan panel mode gelap.

11.2 Tipografi
•	Antarmuka: font sans-serif yang jelas dan tersedia luas; gunakan font web hanya jika ukuran dan lisensinya sesuai.
•	Arab: pilih font Arab/Naskh yang nyaman dibaca dan mendukung tanda baca/harakat secara lengkap. Uji font fallback di Android dan iOS.
•	Teks Arab memiliki line-height lebih longgar daripada teks antarmuka; hindari ukuran terlalu kecil.
•	Jangan gunakan font dekoratif untuk lirik panjang.
11.3 Komponen dan Layout
Komponen	Pedoman
Header	Ringkas; logo/nama; navigasi yang tidak mengambil ruang baca berlebihan.
Search bar	Lebar nyaman, placeholder deskriptif, tombol clear, label aksesibel, dan fokus yang terlihat.
Kartu sholawat	Judul dominan, kategori/metadata sekunder, area klik yang jelas.
Kartu kategori	Ikon sederhana atau warna lembut; kategori tetap dapat dipahami tanpa ikon.
Blok lirik	Pisahkan Arab, Latin, terjemahan dengan label konsisten dan jarak cukup.
Tombol aksi	Target sentuh sekitar 44 x 44 CSS px sebagai sasaran desain. Status aktif/nonaktif jelas.
Empty state	Gunakan bahasa ramah dan berikan tindakan berikutnya, bukan hanya halaman kosong.

11.4 Responsif dan Navigasi
Gunakan pendekatan mobile-first. Pada smartphone, konten satu kolom dan kontrol utama mudah dijangkau. Pada tablet/desktop, lebar area baca dibatasi agar baris tidak terlalu panjang. Uji pada lebar 320, 360, 390, 768, 1024, dan 1440 px.
11.5 Layout per Halaman
Halaman	Susunan utama
Beranda	Header → hero dan pencarian → kategori → sholawat populer → terbaru/rekomendasi → footer.
Hasil pencarian/semua	Header → judul dan jumlah hasil → search/filter/sort → daftar kartu → pagination/render bertahap.
Detail	Breadcrumb/back → judul dan metadata → aksi favorit/salin/bagikan → blok lirik → sumber/catatan → sebelumnya/berikutnya.
Favorit	Header → judul → daftar favorit → empty state bila kosong.
Riwayat	Header → judul → daftar yang terakhir dibuka dan timestamp sederhana.
Pengaturan	Tema → ukuran teks → preferensi baca → informasi penyimpanan lokal dan tombol reset data lokal.

12. Data Structure
Konten katalog disimpan dalam berkas JSON statis. Pisahkan metadata sholawat, kategori, dan konten lirik. Simpan teks Arab asli sebagaimana telah diperiksa; jangan melakukan normalisasi tampilan secara otomatis. Nilai slug harus unik dan stabil agar tautan tidak berubah ketika judul diperbaiki.
12.1 Skema data sholawat
{
  "id": "sh-0001",
  "slug": "ya-nabi-salam-alaika",
  "title": "Ya Nabi Salam Alaika",
  "aliases": ["Ya Nabi Salam Alayka"],
  "categoryIds": ["cat-maulid"],
  "description": "Deskripsi singkat bila tersedia.",
  "keywords": ["maulid", "salam"],
  "lyrics": {
    "arabic": ["...teks Arab per bait..."],
    "latin": ["...transliterasi per bait..."],
    "translation": ["...terjemahan per bait..."]
  },
  "isPopular": true,
  "addedAt": "2026-12-08",
  "updatedAt": "2026-12-08",
  "sources": [
    {"label": "Nama sumber", "url": "https://example.org/source"}
  ],
  "contentStatus": "reviewed",
  "notes": "Catatan variasi/ejaan jika diperlukan"
}

12.2 Skema kategori
{
  "id": "cat-maulid",
  "slug": "sholawat-maulid",
  "name": "Sholawat Maulid",
  "description": "Kumpulan sholawat yang terkait dengan tradisi maulid.",
  "sortOrder": 1
}

12.3 Skema penyimpanan lokal
Key LocalStorage	Contoh nilai	Keterangan
aj:favorites:v1	["sh-0001","sh-0005"]	Array ID favorit.
aj:history:v1	[{"id":"sh-0001","lastOpenedAt":"...","scrollY":420}]	Riwayat dan posisi scroll opsional.
aj:preferences:v1	{"theme":"dark","fontScale":"large"}	Preferensi tema dan teks.
aj:schemaVersion	1	Versi skema penyimpanan untuk migrasi sederhana.

12.4 Aturan validasi data
•	id dan slug wajib ada serta unik.
•	title wajib terisi; categoryIds harus mengacu pada ID kategori yang tersedia.
•	lyrics.arabic harus berupa array string; jumlah bait Arab, Latin, dan terjemahan tidak harus identik bila ada bagian yang memang tidak tersedia, tetapi pasangan bait harus jelas.
•	sources wajib dicatat untuk konten yang diterbitkan; sumber perlu diperiksa dan tidak boleh berupa URL contoh.
•	contentStatus hanya boleh bernilai draft, needs-review, reviewed, atau published. Hanya data published yang tampil di publik.
•	Teks harus diperiksa manual, terutama huruf Arab, harakat, transliterasi, dan pemenggalan bait.
INTEGRITAS KONTEN
PRD tidak menetapkan bahwa semua lirik otomatis bebas digunakan. Sebelum publikasi, pastikan teks, transliterasi, terjemahan, dan rekaman audio (jika kelak ada) memiliki dasar penggunaan yang sesuai. Catat sumber dan atribusi; lakukan verifikasi sebelum diberi status published.

13. Technical Architecture
13.1 Arsitektur MVP
Pengguna (Browser)
      │
      ├── HTML pages / semantic structure
      ├── CSS (responsive layout, themes, typography)
      └── Vanilla JavaScript modules
              │
              ├── data/sholawat.json
              ├── data/categories.json
              ├── search.js
              ├── favorites.js
              ├── history.js
              ├── preferences.js
              └── share-copy.js
                      │
                      └── Browser LocalStorage / Web APIs

Static Hosting + HTTPS
Tidak ada API server/database pada MVP

13.2 Struktur folder yang direkomendasikan
ashabul-jannah/
├── index.html
├── sholawat/
│   ├── index.html
│   └── {slug}/index.html        # bila memakai halaman detail statis
├── kategori/index.html
├── favorit/index.html
├── riwayat/index.html
├── pengaturan/index.html
├── assets/
│   ├── images/
│   └── icons/
├── css/
│   ├── tokens.css
│   ├── base.css
│   ├── layout.css
│   └── components.css
├── js/
│   ├── app.js
│   ├── data-service.js
│   ├── search.js
│   ├── favorites.js
│   ├── history.js
│   ├── preferences.js
│   └── share-copy.js
└── data/
    ├── sholawat.json
    └── categories.json

13.3 Keputusan implementasi
Area	Keputusan / batasan
Rendering	HTML semantik dan Vanilla JS untuk interaksi. Pilih multi-page statis atau routing ringan yang dapat di-deep-link.
Data source	JSON dipublikasikan bersama website. Data dibaca menggunakan fetch; server harus mengizinkan file JSON diakses dari origin yang sama.
Search	Pencarian client-side dari katalog yang telah dimuat. Jika katalog tumbuh besar, evaluasi indeks dan pemuatan per kategori.
Local data	LocalStorage untuk favorit, riwayat, tema, dan ukuran teks. Gunakan try/catch dan validasi saat membaca/menulis.
Hosting	Static hosting melalui HTTPS. GitHub Pages, Cloudflare Pages, atau layanan sejenis dapat digunakan; konfigurasi URL dan fallback harus diuji.
Routing & SEO	Untuk SEO per item, utamakan halaman detail statis atau metadata HTML per slug. SPA murni tanpa prerender dapat membatasi indexing dan preview tautan.
Share URL	Gunakan URL canonical halaman detail. Jika platform tidak mendukung Web Share, sediakan WhatsApp share URL dan copy link.
PWA	Service worker dan manifest ditambahkan kemudian; cache harus memiliki strategi update dan invalidasi versi.

13.4 Penanganan LocalStorage
•	Semua akses LocalStorage dibungkus try/catch karena storage dapat dinonaktifkan atau penuh.
•	Validasi tipe dan bentuk data ketika data dibaca; jangan mengasumsikan JSON selalu valid.
•	Jika storage tidak tersedia, fitur inti seperti pencarian dan membaca tetap berfungsi; favorit/riwayat dapat memberi pemberitahuan bahwa penyimpanan tidak tersedia.
•	Sediakan tombol untuk menghapus data lokal dengan konfirmasi dan penjelasan dampaknya.
13.5 Keamanan
•	Jangan menjalankan HTML mentah dari data lirik. Render teks sebagai textContent atau node teks.
•	Jangan menyimpan rahasia/API key di JavaScript frontend.
•	Batasi sumber eksternal; hindari dependensi yang tidak dibutuhkan.
•	Gunakan HTTPS untuk Clipboard API, Web Share, dan keamanan transport.
•	Jika kelak menerima kiriman pengguna, lakukan validasi server-side, moderasi, rate limiting, dan proteksi spam.
14. MVP Scope
Fitur	Prioritas	Termasuk MVP	Catatan
Homepage	P0	Ya	Identitas, pencarian, kategori, populer, terbaru.
Pencarian judul/lirik	P0	Ya	Client-side dari JSON; hasil langsung dan empty state.
Kategori dan daftar	P0	Ya	Kategori dinamis dari JSON.
Detail lirik	P0	Ya	Arab, Latin, terjemahan opsional, sumber.
Favorit	P0	Ya	LocalStorage; per perangkat/browser.
Salin dan bagikan	P0	Ya	Clipboard + Web Share/fallback WhatsApp.
Responsive	P0	Ya	Mobile-first; tablet dan desktop.
Dark/Light mode	P1	Disarankan	Bila kapasitas terbatas, mulai dari tema terang dengan struktur token siap dark mode.
Riwayat dan posisi baca	P1	Opsional pada MVP	Dapat masuk rilis minor setelah alur utama stabil.
Audio/PWA/Admin/akun	P2	Tidak	Tahap berikutnya dengan dependensi tambahan.

14.1 Definisi MVP berhasil
MVP dapat dinyatakan siap rilis ketika pengguna dapat membuka website dari HP, menemukan sholawat berdasarkan judul atau potongan lirik, membaca detail dengan arah teks benar, menyimpan favorit, menyalin atau membagikan konten, serta menggunakan navigasi utama tanpa error kritis.
15. Future Development Roadmap
Tahap	Fokus	Fitur / hasil	Dependensi
Tahap 0: Persiapan	Kualitas konten dan desain	Struktur JSON, kurasi awal konten, desain sistem, prototipe dan validasi alur.	Sumber konten; pemeriksaan teks; keputusan UI.
Tahap 1: MVP	Katalog baca	Homepage, pencarian, kategori, detail, favorit, salin/bagikan, responsive.	Static hosting HTTPS; JSON; LocalStorage.
Tahap 1.1: Stabilitas	Penyempurnaan pengalaman	Dark mode, riwayat, ukuran teks, posisi baca, optimasi performa dan aksesibilitas.	Umpan balik pengguna; pengujian browser.
Tahap 2: PWA	Akses lebih tangguh	Manifest, service worker, cache aset/katalog, halaman offline.	HTTPS; strategi cache dan update; pengujian offline.
Tahap 3: Administrasi	Manajemen konten	Admin dashboard, login admin, API, database, audit perubahan, preview sebelum publikasi.	Backend, database, autentikasi, hosting server.
Tahap 4: Fitur lanjutan	Ekosistem konten	Audio player, akun, sinkronisasi favorit, usulan konten dan moderasi.	Hak audio; backend; penyimpanan; moderasi dan kebijakan privasi.

CATATAN BACKEND
Admin dashboard yang dapat menyimpan perubahan ke katalog publik, akun, sinkronisasi lintas perangkat, dan kontribusi pengguna tidak dapat dilakukan secara aman hanya dengan file HTML/CSS/JS statis dan LocalStorage. Fitur tersebut memerlukan backend/API, database, dan autentikasi sesuai kebutuhan.

16. Acceptance Criteria
Setiap kriteria di bawah dapat digunakan sebagai dasar test case. Given menggambarkan kondisi awal; When adalah aksi; Then adalah hasil yang harus terlihat.
ID / Fitur	Given / When / Then
AC-01 Homepage	Given pengguna membuka URL website. When halaman selesai dimuat. Then identitas produk, kolom pencarian, kategori, dan bagian konten utama terlihat tanpa error.
AC-02 Responsif	Given halaman dibuka pada lebar 320 px, 360 px, 768 px, dan 1440 px. When pengguna menggulir dan menggunakan kontrol. Then tidak ada elemen utama terpotong atau scroll horizontal yang tidak disengaja.
AC-03 Pencarian judul	Given katalog berisi judul yang diketahui. When pengguna mengetik judul tersebut. Then hasil yang cocok tampil dan dapat dibuka.
AC-04 Pencarian lirik	Given potongan lirik terdapat pada data. When pengguna mengetik potongan tersebut. Then item terkait muncul pada hasil pencarian.
AC-05 Normalisasi	Given judul tersimpan dengan kapitalisasi tertentu. When pengguna mengetik dengan huruf besar/kecil atau spasi berlebih. Then hasil yang sama tetap ditemukan.
AC-06 Hasil kosong	Given tidak ada konten yang cocok. When pencarian selesai. Then tampil pesan hasil tidak ditemukan dan pengguna dapat mengubah kata kunci.
AC-07 Detail	Given pengguna memilih hasil. When detail dibuka. Then judul, kategori, lirik tersedia, dan sumber ditampilkan bila tercatat.
AC-08 Arah teks	Given detail berisi teks Arab dan Latin. When halaman dibuka pada HP dan desktop. Then Arab dirender RTL dan Latin/terjemahan LTR tanpa urutan karakter rusak.
AC-09 Favorit tambah	Given detail sholawat terbuka. When pengguna menekan tombol favorit. Then status berubah menjadi tersimpan dan item muncul di halaman Favorit.
AC-10 Favorit persisten	Given item sudah disimpan. When halaman dimuat ulang pada browser yang sama. Then item tetap ada di daftar Favorit.
AC-11 Favorit hapus	Given item ada di Favorit. When pengguna menghapusnya. Then item hilang dari daftar dan status favorit pada detail diperbarui.
AC-12 Salin	Given detail memiliki teks lirik. When pengguna menekan Salin. Then teks yang dipilih masuk clipboard atau fallback disediakan, dengan umpan balik hasil.
AC-13 Bagikan	Given perangkat mendukung Web Share. When pengguna menekan Bagikan. Then dialog berbagi perangkat terbuka dengan judul/tautan yang benar. Jika tidak didukung, fallback tersedia.
AC-14 Tema	Given pengguna mengubah tema. When halaman dimuat ulang. Then tema pilihan dipulihkan dari preferensi lokal.
AC-15 Kegagalan data	Given berkas JSON tidak dapat dimuat. When aplikasi memulai. Then pesan error dan opsi coba lagi tampil; tidak ada layar kosong tanpa penjelasan.
AC-16 Storage gagal	Given LocalStorage tidak tersedia. When pengguna membaca konten. Then konten tetap dapat digunakan; fitur penyimpanan lokal menjelaskan keterbatasannya.
AC-17 Aksesibilitas dasar	Given pengguna hanya memakai keyboard. When berpindah antarkontrol. Then kontrol dapat difokuskan, urutannya logis, dan fokus terlihat.
AC-18 Data tidak valid	Given ada item JSON tanpa ID/slug/judul yang diwajibkan. When katalog divalidasi. Then item ditandai gagal validasi dan tidak menyebabkan seluruh aplikasi crash.

17. Risks & Mitigation
Risiko	Dampak	Mitigasi
Kesalahan teks Arab/harakat	Informasi salah atau membingungkan pengguna.	Proses verifikasi dua tahap; simpan sumber; uji font dan rendering; sediakan kanal koreksi.
Variasi judul/transliterasi	Pencarian gagal menemukan konten.	Simpan aliases dan keywords; normalisasi untuk indeks pencarian; jangan ubah teks asli.
Hak penggunaan konten	Risiko klaim hak cipta atau permintaan penghapusan.	Catat sumber dan status penggunaan; gunakan konten yang boleh dipublikasikan; cek izin terjemahan/transliterasi/audio.
LocalStorage terhapus	Favorit/riwayat hilang.	Jelaskan bahwa data tersimpan lokal; sediakan opsi ekspor/impor pada tahap berikutnya bila dibutuhkan.
Data JSON membesar	Pemuatan dan pencarian menjadi lambat.	Ukur ukuran katalog; optimalkan JSON; paginasi/render bertahap; pecah file per kategori bila perlu.
SEO halaman detail lemah	Konten tidak mudah ditemukan melalui mesin pencari.	Gunakan halaman statis per slug atau strategi prerender; metadata unik per halaman.
Hosting statis/routing salah	Deep link gagal saat dibuka langsung.	Uji refresh dan direct URL pada hosting target; buat file index per rute atau atur fallback.
Browser API berbeda	Salin/berbagi/fullscreen tidak konsisten.	Deteksi fitur; sediakan fallback; uji di Safari iOS dan Chrome Android.
Konten kontribusi tidak dimoderasi	Spam atau informasi tidak akurat.	Jangan buka kontribusi publik sebelum ada backend, moderasi, dan kebijakan.

18. Success Metrics
Metrik berikut merupakan target awal untuk mengevaluasi kualitas MVP. Karena analitik pengguna belum menjadi bagian dari MVP, pengukuran awal dapat dilakukan melalui pengujian tugas dengan responden dan pengujian QA. Analitik web hanya ditambahkan kemudian jika kebutuhan, kebijakan privasi, dan persetujuannya sudah jelas.
Metrik	Definisi	Target awal
Search success rate	Persentase tugas pencarian yang berujung pada pembukaan hasil yang benar.	≥ 80% pada usability test dengan daftar tugas.
Time to find	Waktu dari mulai mengetik hingga membuka hasil yang tepat.	Median ≤ 15 detik pada tugas sederhana.
Zero-result rate	Persentase kueri uji yang tidak menghasilkan hasil padahal kontennya ada.	≤ 5% pada kumpulan query uji yang disiapkan.
Task completion	Persentase responden berhasil membaca detail, menyimpan favorit, dan membagikan.	≥ 90% untuk tugas inti tanpa bantuan.
Core Web Vitals / performance	Lulus evaluasi performa pada halaman utama/detail di perangkat uji.	Sasaran awal: Lighthouse Performance ≥ 85 pada profil uji yang konsisten.
Content QA coverage	Persentase item publik yang memiliki sumber dan status reviewed.	100% item berstatus published.
Critical defects	Bug yang menghalangi pencarian, detail, favorit, atau navigasi.	0 bug kritis saat rilis.

Catatan: target perlu ditinjau setelah baseline tersedia. Hindari mengumpulkan data personal yang tidak dibutuhkan hanya untuk mengejar metrik.
19. Release, QA, dan Definition of Done
19.1 Rencana pengujian minimum
•	Fungsional: seluruh acceptance criteria P0 dieksekusi pada daftar test case.
•	Cross-browser: Chrome Android, Safari iOS, Chrome/Edge desktop, dan Firefox desktop.
•	Responsive: 320/360/390/768/1024/1440 px; cek scroll horizontal, pemotongan, dan target sentuh.
•	Konten: sampling seluruh tipe data; verifikasi Arab, Latin, terjemahan, pemenggalan baris, dan sumber.
•	Storage: uji LocalStorage normal, data rusak, storage penuh/ditolak, serta penghapusan data.
•	Jaringan: uji koneksi lambat, fetch JSON gagal, reload, dan deep link.
•	Aksesibilitas: navigasi keyboard, fokus, label, struktur heading, kontras, dan pembaca layar dasar.
•	Keamanan: cek tidak ada konten lirik yang dieksekusi sebagai HTML; cek dependensi dan konfigurasi HTTPS.
19.2 Definition of Done
•	Semua fitur P0 selesai dan memenuhi acceptance criteria yang relevan.
•	Tidak ada bug kritis/tinggi yang belum diselesaikan pada alur pencarian dan membaca.
•	Halaman utama dan detail berfungsi pada ukuran layar target.
•	Konten yang dipublikasikan telah ditinjau dan memiliki sumber yang dicatat.
•	Tidak ada error JavaScript fatal pada console saat alur inti dijalankan.
•	Deep link halaman detail diuji dengan membuka URL langsung dan melakukan refresh.
•	Dokumentasi cara menambah sholawat/kategori melalui JSON disertakan.
•	Versi rilis, catatan perubahan, dan prosedur rollback hosting disiapkan.
20. Asumsi, Keputusan, dan Pertanyaan Terbuka
20.1 Asumsi yang digunakan dalam PRD
•	Rilis pertama menggunakan Bahasa Indonesia untuk antarmuka.
•	Pengguna tidak perlu login untuk mengakses konten atau menggunakan favorit lokal.
•	Katalog awal dipelihara developer melalui file JSON dan dirilis bersama website.
•	Sebagian konten mungkin hanya memiliki Arab dan Latin atau hanya sebagian terjemahan; UI harus mendukung data opsional.
•	Koneksi internet dibutuhkan pada MVP untuk memuat website dan JSON; offline penuh ditunda ke tahap PWA.
•	Tidak ada klaim bahwa semua teks, transliterasi, terjemahan, atau audio otomatis bebas hak cipta.
20.2 Keputusan produk yang direkomendasikan
Keputusan	Rekomendasi
Strategi rilis	Mulai dengan MVP statis tanpa akun.
Data awal	Siapkan kumpulan konten terkurasi dan terverifikasi sebelum promosi publik.
Pencarian	Cari judul, alias, transliterasi, kata kunci, dan potongan lirik; tambahkan pencarian Arab dengan normalisasi terpisah.
Favorit	Gunakan LocalStorage dan jelaskan sifatnya lokal.
URL detail	Gunakan slug stabil dan deep link yang dapat dibagikan.
Konten	Simpan sumber dan status pemeriksaan pada setiap record.
Fitur lanjutan	Tunda admin, akun, audio, dan kontribusi sampai kebutuhan dan backend diputuskan.

20.3 Pertanyaan terbuka sebelum development
•	Berapa jumlah sholawat yang akan disertakan pada rilis pertama?
•	Apakah semua entri wajib memiliki Arab, Latin, dan terjemahan, atau field boleh opsional per entri?
•	Apakah perlu mencantumkan sumber/rujukan pada setiap bait atau cukup per judul?
•	Siapa yang bertanggung jawab melakukan proofreading konten Arab dan terjemahan?
•	Apakah nama/logo dan identitas warna sudah ditetapkan? Rekomendasi awal: emerald, gold, dan cream.
•	Apakah SEO per judul merupakan prioritas tinggi sehingga halaman detail statis per slug perlu disiapkan sejak awal?
Lampiran A. Contoh JSON Lengkap
Contoh di bawah adalah struktur ilustratif untuk developer. Teks lirik memakai placeholder dan tidak boleh dipublikasikan sebagai konten final. Ganti dengan teks yang sudah diverifikasi dan memiliki sumber penggunaan yang sesuai.
[
  {
    "id": "sh-0001",
    "slug": "contoh-judul-sholawat",
    "title": "Contoh Judul Sholawat",
    "aliases": ["Contoh Alias"],
    "categoryIds": ["cat-populer"],
    "description": "Deskripsi singkat yang sudah diperiksa.",
    "keywords": ["contoh", "sholawat"],
    "lyrics": {
      "arabic": ["[teks Arab bait pertama]", "[teks Arab bait kedua]"],
      "latin": ["[transliterasi bait pertama]", "[transliterasi bait kedua]"],
      "translation": ["[terjemahan bait pertama]", "[terjemahan bait kedua]"]
    },
    "isPopular": false,
    "addedAt": "2026-12-08",
    "updatedAt": "2026-12-08",
    "sources": [
      {"label": "Rujukan yang telah diverifikasi", "url": "https://domain-valid.example/rujukan"}
    ],
    "contentStatus": "draft",
    "notes": "Placeholder untuk dokumentasi; bukan lirik publikasi."
  }
]

Lampiran B. Checklist Konten sebelum Publikasi
•	Judul dan slug benar serta tidak duplikat.
•	Kategori sesuai dan ID kategori valid.
•	Teks Arab telah diperiksa karakter, harakat, tanda baca, dan pemenggalan bait.
•	Transliterasi konsisten dan tidak menyesatkan.
•	Terjemahan diperiksa dan tidak dipaksakan bila tidak tersedia.
•	Sumber dicatat dan hak penggunaan teks/terjemahan diperiksa.
•	Status konten diubah menjadi published hanya setelah review.
•	Tampilan diuji pada Android dan iOS, termasuk font fallback Arab.
•	Pencarian judul dan potongan lirik diuji.
PENUTUP
PRD ini adalah baseline kebutuhan produk versi 1.0. Perubahan ruang lingkup, arsitektur, dan prioritas setelah review harus dicatat pada kontrol dokumen atau backlog agar developer, designer, dan pemilik produk bekerja dari acuan yang sama.

