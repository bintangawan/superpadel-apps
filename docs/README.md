# Implementasi SuperPadel

## Mulai dari kebutuhanmu

| Kebutuhan | Bacaan |
| --- | --- |
| Memahami tujuan produk dan batas pilot | [PRD](../PRD.md), [kebutuhan](../NEEDS.md), [brief desain](../STITCH.md) |
| Menjalankan aplikasi | [Konfigurasi environment](../README.md#supabase-auth), [migrasi, seed dan diagnosis](operations.md) |
| Mengubah kode | [Arsitektur, alur reservasi dan penerapan SOLID](architecture.md) |
| Menelusuri akses dan navigasi | [Peta 38 halaman](ui-docs/routes.md), [alur pengguna](ui-docs/README.md) |
| Mengintegrasikan API | [Referensi tRPC](api-docs/README.md), [koleksi Postman](api-docs/superpadel.postman_collection.json) |
| Mengulang pengujian | [Setup browser terisolasi](ui-docs/README.md#mengulang-tes-browser-lokal-di-windows), [uji jaringan dan performa](ui-docs/README.md#pemeriksaan-responsif-dan-jaringan) |

## Tahap implementasi

Urutan pekerjaan mengikuti PRD bagian 2, 4 dan 8.

1. Versikan migrasi dan konfigurasi Drizzle yang sudah diterapkan. Cek riwayat SQL dan isolasi schema app.
2. Ganti OTP contoh dengan Supabase Auth, verifikasi identitas di server dan batasi akses pemain, staf dan platform.
3. Tambahkan kebijakan venue, ketersediaan publik, checkout atomik, riwayat dan operasi kalender melalui tRPC.
4. Hubungkan jadwal, checkout, akun dan kalender. Verifikasi build, rute, akses anonim, bentrok transaksi, dan pengulangan permintaan.
5. Hubungkan katalog, tarif, paket, staf, tagihan dan laporan ke database. Uji aktivasi paket, pemakaian kredit serentak dan pengembalian saat pembatalan.
6. Perbarui tampilan beranda dan dashboard, batasi waktu tunggu jaringan dan database, lalu ukur tampilan responsif dan waktu render.

Lihat [kontrak API](api-docs/README.md) dan [alur UI](ui-docs/README.md). Tagihan SaaS tercatat di database dan transfer diverifikasi manual. QRIS otomatis, pengiriman WhatsApp dan email konfirmasi booking belum aktif.

## Hasil verifikasi 28 Desember 2026

- TypeScript, Biome, Drizzle Kit dan production build berhasil. Mesin uji menggunakan Node 26.12.1. Target proyek tetap Node 24.
- Tujuh tes unit dan integrasi lulus dengan PostgreSQL lokal, termasuk dua permintaan serentak, harga berubah, kepemilikan, kedaluwarsa hold, rollback, DP, pelunasan dan lepas blokir, serta dua booking bersamaan yang mencoba memakai saldo paket yang sama.
- Playwright berhasil memuat 38 rute dengan PostgreSQL lokal dan simulator Auth. Alur yang lulus mencakup registrasi pemain, validasi profil tanpa akses admin, pengiriman ulang kode simulasi, login password, checkout, aktivasi dan pemakaian paket, penolakan pendaftaran venue mandiri dan pembuatan tagihan oleh pemilik yang ditetapkan manual, booking manual staf sampai lunas, pembatalan dan logout.
- Postman lulus 11 dari 11 pemeriksaan ke Next.js dev dengan Supabase asli. Endpoint pengaturan Supabase mengonfirmasi provider email aktif. Pengiriman OTP nyata dan hak akses akun nyata masih memerlukan verifikasi terpisah.

## Audit UI dan performa beranda

Pada build produksi lokal dengan data publik Supabase, tiga pengukuran per lebar layar melalui Edge tanpa simulasi jaringan lambat menghasilkan angka berikut.

| Lebar | LCP median | Rentang LCP | Pergeseran awal |
| --- | ---: | ---: | ---: |
| 390 px | 624 ms | 452–1808 ms | 0 |
| 1440 px | 284 ms | 248–316 ms | 0 |

Keenam kunjungan masing-masing memuat direktori satu kali. Tidak ada respons HTTP gagal yang terdeteksi. LCP mengukur elemen terbesar di layar, sedangkan direktori dan jadwal dimuat terpisah. Durasi permintaan direktori berkisar 277–919 ms dan jadwal 358–448 ms. Hasil ini belum mewakili perangkat fisik, trafik bersamaan atau jaringan produksi.

Pengujian terisolasi memeriksa 38 rute pada tiga lebar layar tanpa overflow horizontal pada dokumen. Simulasi kehilangan koneksi dan request yang tertahan lulus. Lihat [cara mengulang pemeriksaan](ui-docs/README.md#pemeriksaan-responsif-dan-jaringan).

## Riwayat perubahan berdasarkan pekerjaan

Gunakan `git show --stat <hash>` untuk melihat cakupan sebuah commit. Tabel ini mencatat implementasi hingga pembaruan tema dan footer pada 28 Desember 2026.

| Pekerjaan | Commit | Hasil |
| --- | --- | --- |
| Kebutuhan dan desain | 6374438, bde82b6, 7937a6b | Spesifikasi produk, kuota pengingat dan brief UI |
| Fondasi | 02aa4fd, 56165f5, f16ee64, 3cc76dd | Next.js, tRPC, React Query, Supabase SSR dan Drizzle |
| Antarmuka awal | 73bced9, 85d7093, a4e071d, 61d01e9, 2419374 | Publik, pemain, venue, platform dan navigasi checkout |
| Migrasi dan akses | bd1905d, a637101, c04804c | Riwayat SQL, OTP, proteksi halaman dan seed pilot |
| Reservasi | e23d2fb, 9520b6a, 4ff9057 | Transaksi, checkout pemain, kalender, DP dan pelunasan |
| Pengujian awal | ccf045a, ce94fb4 | Pengujian browser, kontrak anonim dan panduan setup |
| Integrasi data | 0ccba6f, 19112b2, 4b989ee | Katalog, billing, laporan dan dashboard berbasis backend |
| Kredit dan API | f84f8ac, fcffb9d | Debit dan pengembalian kredit serta perluasan koleksi API |
| Ketahanan koneksi | 01a0741, 9f9f81e | Pemulihan jaringan dan batas waktu database |
| Desain ulang | 71046cb, 8cc5fce | Pencarian, tampilan responsif, metrik dan draf pengingat |
| Audit performa | fc06238 | Skrip pengukuran dan hasil awal |
| Registrasi pemain | 7345a81, 6816893, 1bad609 | Validasi server, profil pemain, login password, verifikasi email dan tes browser |
| Scrollbar | 3f01548 | Warna dan ukuran scrollbar mengikuti tema |
| Akses pemilik | 9fe6cc2, 01066dd, 6bd2932 | Penutupan pendaftaran venue mandiri dan uji akses manual |
| Formulir dan tema | afcdde3, c0f0539 | Validasi lima kolom, warna bersama dan footer responsif |

### Konvensi commit

Gunakan pola `tipe(cakupan): ringkasan` dengan satu tujuan per commit. Contoh yang dipakai di proyek ini adalah `feat(ui)`, `fix(db)`, `perf`, `test(perf)` dan `docs(api)`. Periksa perubahan dengan `git diff --cached` sebelum commit. Jangan sertakan kredensial, hasil build atau data uji lokal.
