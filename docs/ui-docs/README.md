# Alur UI dan pengujian

## Menyiapkan Supabase

1. Isi empat field di .env sesuai [README](../../README.md). Jalankan npm run env:check, npm run db:check, lalu npm run db:migrate. Jalankan npm run db:seed hanya untuk proyek pilot. Seeder membuat Rally Padel Kemang dengan dua lapangan, tarif dasar dan malam, akses uji 30 hari dan opsi bayar di venue. Pengulangan tidak mengubah venue lama dan tidak memperpanjang trial.
2. Aktifkan provider email dan izin pendaftaran bila dibutuhkan. Di Authentication → Email Templates sertakan `{{ .Token }}` di Magic Link dan Confirm signup. Atur Site URL sesuai origin. Login kode memakai tab yang sama. Periksa konfigurasi SMTP dan batas pengiriman sebelum rilis.
3. Buka /masuk, masukkan email dan verifikasi kode. Profil dibuat ketika halaman privat pertama dibuka. Untuk staf, pemilik proyek harus menambahkan keanggotaan secara eksplisit setelah memeriksa UUID akun dari Supabase Auth. Contoh SQL berikut memakai placeholder yang harus diganti.

```sql
insert into app.venue_members (venue_id, user_id, role)
select id, '<UUID_AKUN_TERVERIFIKASI>'::uuid, 'staff'
from app.venues where slug = 'rally-padel-kemang'
on conflict (venue_id, user_id) do nothing;
```

## Halaman yang terhubung

| Rute | Perilaku |
| --- | --- |
| /venue/rally-padel-kemang dan /jadwal di bawahnya | Profil, lapangan, harga PostgreSQL, tanggal, durasi, filter dan slot. Jadwal diperbarui setiap 30 detik |
| /masuk dan /verifikasi | OTP email Supabase. Pilihan jadwal kembali melalui next setelah verifikasi |
| /checkout/sewa | Verifikasi akun, cek harga dan metode, konfirmasi transaksi |
| /checkout/sewa/status?booking=UUID | Status dari server, instruksi transfer bila aktif dan bukti yang bisa diunduh |
| /akun/booking dan /akun/booking/[id] | Filter, riwayat, rincian, pindah jadwal dan pembatalan sesuai kebijakan |
| /akun/profil | Nama dan email akun terverifikasi. Keluar mengakhiri sesi lokal |
| /admin/[venueSlug] | Ringkasan reservasi dan pembayaran hari ini |
| /admin/[venueSlug]/kalender | Kalender harian atau mingguan, booking manual, DP, blokir dan lepas blokir |
| /admin/[venueSlug]/booking dan halaman detail | Pencarian, detail, catat pelunasan, no-show, selesai, pembatalan dan pindah slot |

Area pengaturan, laporan, membership, onboarding, checkout produk selain sewa, WhatsApp dan platform masih memakai contoh untuk sebagian atau seluruh isi. Jangan menggunakan halaman pratinjau tersebut sebagai bukti transaksi. Seed tidak menunjuk admin. Pengaturan venue tersimpan di PostgreSQL dan belum bisa diedit dari semua form UI. Tanggal awal kalender menggunakan WIB untuk venue pilot. Harga dan konversi waktu di server memakai zona waktu venue.

## Mengulang tes browser lokal di Windows

Gunakan database PostgreSQL sementara **khusus tes** yang mendukung btree_gist. Contoh memakai port 55473 dan database postgres kosong. Lakukan seluruh pengaturan menggunakan terminal uji tersendiri. Fixture membuat pengguna lokal berperan owner dan admin platform. Server Auth simulasi hanya mendengarkan loopback selama tes.

```powershell
$env:TEST_DATABASE_URL='postgresql://postgres@127.0.0.1:55473/postgres'
$env:DATABASE_MIGRATION_URL=$env:TEST_DATABASE_URL
$env:DATABASE_URL=$env:TEST_DATABASE_URL
$env:NEXT_PUBLIC_SUPABASE_URL='http://127.0.0.1:55474'
$env:NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY='sb_publishable_localtesting'
psql $env:TEST_DATABASE_URL -v ON_ERROR_STOP=1 -c "create schema auth; create table auth.users(id uuid primary key);"
npm run db:migrate
npm run db:seed
npm test
npm run build
npm run start -- --hostname 127.0.0.1 --port 3011
```

Di terminal kedua, set TEST_DATABASE_URL ke alamat uji yang sama. Jalankan `npm run test:ui`. Playwright memakai Edge secara default, atau pilih Chrome dengan BROWSER_CHANNEL=chrome. Tes membuka seluruh halaman dan mencoba checkout, login simulasi, kalender, detail, pembatalan dan logout. Database uji akan berisi data fixture. Setelah pengujian, hentikan server uji dan jalankan build baru dengan environment asli sebelum deployment. Public key dan URL ditanam pada waktu build.

Login nyata membutuhkan pengujian terpisah dengan email yang menerima OTP. Simulator hanya menguji komunikasi aplikasi dengan format respons Auth dan tidak membuktikan pengiriman email oleh Supabase.
