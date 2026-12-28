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
| / | Pemilih venue, tanggal lokal dan durasi. Kartu lapangan menampilkan slot satu jam hari ini dan tarif terendah yang masih tersedia. Foto utama adalah ilustrasi promosi, foto lapangan mengikuti data venue |
| /venue | Cari berdasarkan nama atau alamat venue yang dipublikasikan |
| /venue/rally-padel-kemang dan /jadwal di bawahnya | Profil, lapangan, harga PostgreSQL, tanggal, durasi, filter dan slot. Jadwal diperbarui setiap 30 detik |
| /masuk dan /verifikasi | OTP email Supabase. Pilihan jadwal kembali melalui next setelah verifikasi |
| /checkout/sewa | Verifikasi akun, cek harga dan metode, konfirmasi transaksi |
| /checkout/sewa/status?booking=UUID | Status dari server, instruksi transfer bila aktif dan bukti yang bisa diunduh |
| /akun/booking dan /akun/booking/[id] | Filter, riwayat, rincian, pindah jadwal dan pembatalan sesuai kebijakan |
| /akun/profil | Nama dan email akun terverifikasi. Keluar mengakhiri sesi lokal |
| /admin/[venueSlug] | Ringkasan reservasi dan pembayaran hari ini |
| /admin/[venueSlug]/kalender | Kalender harian atau mingguan, booking manual, DP, blokir dan lepas blokir |
| /admin/[venueSlug]/booking dan halaman detail | Pencarian, detail, catat pelunasan, no-show, selesai, pembatalan dan pindah slot |

## Halaman operasional

- /venue menampilkan direktori publik dari katalog. Sampul, deskripsi, nomor, fasilitas, aturan, harga dan jadwal berasal dari PostgreSQL. Pilihan venue di landing mengikuti direktori. Harga Basic dan Pro mengikuti tabel plans.
- /daftar-venue memerlukan login. Lengkapi alamat halaman unik, zona waktu, paket dan siklus. Invoice masuk ke rekonsiliasi platform. Setelah pembayaran dan konfigurasi lapangan, publikasikan venue melalui Pengaturan. Pemilik membuka panel dari /akun/profil.
- Panel venue menyediakan edit profil dan metode bayar, jam buka, tarif, paket, staf, anggota, laporan CSV, riwayat pembayaran, tagihan dan status WhatsApp. Jam operasional disimpan per hari terpilih dengan satu rentang yang sama dari form. Dashboard dan kalender mengikuti zona venue.
- Bagikan tautan undangan staf secara pribadi. Penerima harus masuk dengan email yang diundang dan menekan Terima undangan di profil. Email undangan tidak dikirim otomatis.
- /venue/[slug]/paket membuka pembelian paket. Di Pembayaran, owner memeriksa dana sebelum mengaktifkan kredit. /akun/paket membaca periode dan ledger. Checkout sewa menampilkan saldo yang memenuhi syarat, jumlah menit yang dipakai dan sisa kredit.
- Admin platform melihat venue, invoice, kasus pembayaran dan log audit. Atur instruksi transfer sebelum membuat invoice baru. Status paid hanya boleh diberikan setelah memeriksa penerimaan dana.

## Batas integrasi

Data operasional berasal dari database. Label, penjelasan produk dan kondisi kosong tetap berada di antarmuka. Tidak ada fallback transaksi ke localStorage. Penautan nomor WhatsApp, verifikasi kode melalui pesan masuk dan pengiriman otomatis memerlukan worker yang belum aktif. Persetujuan baru tetap pending hingga diverifikasi. QRIS, refund otomatis dan pengiriman email dari outbox belum tersedia. Status pembayaran dalam aplikasi memakai verifikasi manual. Perubahan paket SaaS yang dibuat sebagai invoice baru berlaku pada periode berikutnya, tanpa prorata otomatis.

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

## Pemeriksaan responsif dan jaringan

Jalankan `npm run test:ui` dengan server pengujian terisolasi seperti di atas. Setiap rute diperiksa pada lebar 1280, 390 dan 320 piksel. Tes juga memeriksa penerusan tanggal dan durasi dari beranda ke jadwal. Periksa menu seluler dengan keyboard dan gulir tabel atau kalender di dalam panel masing-masing.

Dua skrip berikut hanya membaca data publik. Pastikan ada venue aktif dengan lapangan. Gunakan port 3011 untuk build lokal, atau hapus TEST_PORT untuk server dev pada port 3000.

```powershell
$env:TEST_PORT='3011'
node scripts/network-smoke.mjs
node scripts/performance.mjs
```

Tes jaringan memutus koneksi lalu memulihkannya, kemudian menahan request dan mencoba ulang secara manual. Tes performa membuka beranda di dua konteks browser baru tanpa pembatasan jaringan atau CPU. LCP mengukur waktu render elemen terbesar. CLS di sini menjumlahkan pergeseran selama pemuatan awal. Angka ini hanya sampel lab. Skrip mendeteksi permintaan direktori ganda, aset gagal dan halaman yang lebih lebar dari viewport.

Pada mode pilot, staf dapat meninjau draf pesan di detail member aktif. Periksa persetujuan dan nomor secara manual. Membuka draf tidak mengirim WhatsApp atau mengurangi kuota. Ringkasan laporan memakai total durasi reservasi berdasarkan periode pilihan. Perbandingan antarlapangan menggunakan durasi tertinggi sebagai acuan.
