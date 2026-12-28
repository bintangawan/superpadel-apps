# Menjalankan pilot SuperPadel

## Persiapan

1. Pasang Node.js 24 dan jalankan `npm ci` di root repositori.
2. Jika belum ada, salin [.env.example](../.env.example) ke `.env`. Isi empat variabel sesuai [panduan Supabase](../README.md#supabase-auth). Pertahankan file yang sudah terisi. Jalankan `git check-ignore .env` dan pastikan hasilnya memuat `.env`.
3. Gunakan proyek Supabase yang sama untuk Auth, runtime dan migrasi dalam satu lingkungan. Untuk lokal, Site URL dapat memakai `http://localhost:3000`. Pastikan template email memuat token OTP seperti di [panduan UI](ui-docs/README.md).
4. Jalankan `npm run env:check` untuk memeriksa format konfigurasi dan `npm run db:check` untuk memeriksa konsistensi migrasi lokal. Keduanya belum membuktikan bahwa skema telah diterapkan ke server.

## Migrasi Drizzle

Periksa target sebelum menulis. Untuk database berisi data, siapkan cadangan dan uji pemulihan di lingkungan terpisah. Gunakan koneksi direct atau session pooler port 5432 untuk `DATABASE_MIGRATION_URL`. Koneksi runtime Supabase menggunakan transaction pooler port 6543.

| Migrasi | Perubahan |
| --- | --- |
| [0000](../drizzle/0000_app_schema.sql) | Membuat schema aplikasi. |
| [0001](../drizzle/0001_domain.sql) | Membuat tabel domain awal. |
| [0002](../drizzle/0002_integrity.sql) | Mengikat profil ke Auth, mengaktifkan btree_gist, mencegah bentrok alokasi aktif dan mencabut akses PUBLIC pada schema. |
| [0003](../drizzle/0003_booking_policy.sql) | Menambah tipe lapangan, trial, pembayaran dan batas perubahan booking. |
| [0004](../drizzle/0004_live_catalog.sql) | Menambah katalog Basic dan Pro, ketentuan order, metadata venue, lapangan, paket serta nomor persetujuan. |

Jalankan `npm run db:migrate` dari root. [Migrator](../scripts/migrate.mts) membaca folder Drizzle dan menutup koneksi setelah selesai. Verifikasi dari SQL Editor proyek tujuan dengan kueri baca berikut.

```sql
select id, created_at, hash
from drizzle.__drizzle_migrations
order by created_at;

select conname, convalidated
from pg_constraint
where connamespace = 'app'::regnamespace
  and conname in ('profiles_auth_user_fk', 'no_active_overlap');

select name, monthly, yearly, quota from app.plans order by monthly;
```

Pada pemasangan baru sampai 0004, harapkan lima entri jurnal, kedua constraint tervalidasi dan dua paket awal. Bandingkan jurnal dengan [metadata migrasi](../drizzle/meta/_journal.json). Jika berbeda, periksa target, riwayat dan hak role. Hindari mengedit jurnal atau SQL yang telah diterapkan. Untuk perbaikan, tambahkan migrasi baru dan uji pada salinan database.

## Venue contoh dan akses awal

Hanya pada proyek pilot, jalankan `npm run db:seed`. [Seeder](../scripts/seed-venue.ts) memakai URL migrasi dan melewati slug yang sudah ada. Data berikut berlaku saat pembuatan awal. Panel pengelolaan bisa mengubahnya kemudian.

| Lapangan | Jam lokal setiap hari | Sebelum 17.00 | Mulai 17.00 |
| --- | --- | ---: | ---: |
| Court 1 Indoor | 07.00–23.00 | Rp180.000/jam | Rp220.000/jam |
| Court 2 Outdoor | 07.00–22.00 | Rp140.000/jam | Rp180.000/jam |

Rally Padel Kemang dibuat aktif dengan pembayaran di venue dan trial 30 hari. Menjalankan seed kembali tidak memperpanjang trial. Seeder tidak membuat akun, pemilik atau admin platform.
### Akses pemilik secara manual

Pendaftaran venue mandiri ditutup. Pembuatan akun pemain tidak memberi akses pengelola.

1. Pemilik membuat akun pemain dan memverifikasi email. Minta pemilik membuka profil agar baris di `app.profiles` tersedia.
2. Pengelola database yang berwenang memverifikasi identitas dan hak pengelolaan venue. Cocokkan UUID Supabase Auth dengan profil. Periksa slug dan pemilik yang sudah terdaftar untuk menghindari duplikasi.
3. Untuk venue baru, buat baris `app.venues` berstatus `draft` dengan nama, slug unik, alamat dan zona waktu. Hubungkan UUID venue dan pengguna di `app.venue_members` dengan role `owner` dalam transaksi yang sama. Untuk venue yang sudah ada gunakan ID yang telah diverifikasi. Tidak perlu mengubah hak admin platform.
4. Pemilik membuka profil, memilih venue, lalu membuat invoice dari menu Langganan. Setelah pembayaran diverifikasi, periksa lapangan, jam dan tarif sebelum publikasi. Pemilik tetap dapat mengundang staf lewat UI.

## Pemeriksaan sebelum rilis

- Jalankan `npm run dev`. Buka [health](http://localhost:3000/api/trpc/health), [direktori](http://localhost:3000/venue) dan [jadwal pilot](http://localhost:3000/venue/rally-padel-kemang/jadwal). Health hanya memeriksa respons server. Direktori dan jadwal membaca database.
- Jalankan `npm run lint`, `npm run typecheck` dan [tes terisolasi](ui-docs/README.md#mengulang-tes-browser-lokal-di-windows). Gunakan database tes khusus karena fixture menulis data serta membuat akun berhak tinggi.
- Tutup terminal dengan variabel simulasi. Di terminal bersih, jalankan `npm run build` lalu `npm run start` di port kosong. Verifikasi nilai publik saat build. Simpan URL migrasi hanya di lingkungan migrasi.
- Atur Site URL HTTPS tujuan dan uji OTP dengan kotak masuk nyata. Konfirmasi akses pemain, staf, pemilik dan platform menggunakan akun masing-masing. Pastikan bukti pembayaran cocok sebelum mengubah status menjadi lunas.
- Jika rilis aplikasi bermasalah, kembalikan versi aplikasi terakhir yang kompatibel dengan schema aktif. Periksa dampak perubahan schema secara terpisah sebelum pemulihan database.

## Diagnosis cepat

| Gejala | Pemeriksaan |
| --- | --- |
| Health berhasil, direktori gagal | Periksa URL runtime, akses baca schema app, ketersediaan pooler dan migrasi 0004. |
| Venue ada, slot kosong | Periksa status, trial atau langganan, zona waktu, jam buka, durasi, blok dan alokasi aktif. |
| Login kembali ke halaman akses | Periksa konfirmasi email, cookie pada origin yang sama, role dan slug venue. |
| Timeout setelah konfirmasi | Periksa riwayat dan status order sebelum mencoba lagi. Ikuti [aturan retry](api-docs/README.md#batas-waktu-dan-pemulihan). |
| Harga berubah atau slot bentrok | Ambil ulang jadwal dan minta pemain menyetujui harga serta jam terbaru. |
| Nomor pengingat tetap pending | Worker WhatsApp belum aktif pada pilot. Tinjau draf manual dan periksa persetujuan pemain. |
| Kredensial terpapar | Rotasi kredensial terkait, perbarui konfigurasi lokal dan layanan yang memakainya, mulai ulang lalu verifikasi koneksi. Jangan menyalin rahasia ke Git atau log. |
