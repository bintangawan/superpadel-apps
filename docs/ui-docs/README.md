# Alur UI dan pengujian

## Menyiapkan Supabase

1. Isi empat field di .env sesuai [README](../../README.md). Jalankan npm run env:check, npm run db:check, lalu npm run db:migrate. Jalankan npm run db:seed hanya untuk proyek pilot. Seeder membuat Rally Padel Kemang dengan dua lapangan, tarif dasar dan malam, akses uji 30 hari dan opsi bayar di venue. Pengulangan tidak mengubah venue lama dan tidak memperpanjang trial.
2. Aktifkan provider email dan izin pendaftaran bila dibutuhkan. Di Authentication → Email Templates sertakan `{{ .Token }}` di Magic Link dan Confirm signup. Atur Site URL sesuai origin. Login kode memakai tab yang sama. Periksa konfigurasi SMTP dan batas pengiriman sebelum rilis.
3. Pemain baru membuka /daftar dan memverifikasi email. Pengguna lama membuka /masuk dengan kata sandi atau kode email. Profil dibuat ketika halaman privat pertama dibuka. Untuk venue yang sudah memiliki pemilik, buka halaman Staf dan buat tautan undangan. Lihat [panduan akses awal](../operations.md#venue-contoh-dan-akses-awal) untuk venue hasil seed.

Lihat [seluruh 38 rute beserta role dan prosedur terkait](routes.md).

## Pendaftaran pemain

1. Buka **Daftar** di header desktop, **Daftar pemain** di menu seluler atau **Daftar sekarang** dari halaman masuk. Saat datang dari checkout, gunakan tautan di formulir untuk mempertahankan tujuan.
2. Semua kolom bertanda bintang wajib diisi. Pesan kesalahan muncul di bawah kolom yang perlu diperbaiki. Isi nama lengkap, email, WhatsApp Indonesia, kata sandi dan konfirmasi. Kata sandi harus sama persis dan sepanjang 8–128 karakter. Tombol mata mengatur visibilitas masing-masing kolom.
3. Saat konfirmasi email aktif, gunakan kode dari email di tab yang sama. Gunakan **Kirim ulang** bila diperlukan. Jika konfirmasi otomatis aktif dan Supabase memberi sesi, aplikasi langsung membuka tujuan.
4. Cek nama dan nomor di **Profil**. Nomor disimpan dengan awalan +62. Pengisian nomor tidak mengaktifkan persetujuan pengingat.
5. Untuk akun lama yang memakai OTP, pilih **Masuk dengan kode email**. Login OTP tidak membuat akun baru. Hak admin platform ditetapkan manual. Pendaftaran pemain tidak memberi hak tim venue.

## Tampilan publik dan dashboard

Tema memakai latar krem, kontrol teal dan aksen aprikot. Warna bersama ada di [globals.css](../../src/app/globals.css). [Footer publik](../../src/features/public/footer.tsx) menampilkan logo SuperPadel, tautan pencarian, booking pemain, cara kerja dan tombol kembali ke atas. Foto dekoratif lapangan saat senja dimuat secara lazy dari [dusk.webp](../../public/dusk.webp). Foto ini merupakan ilustrasi promosi buatan AI. Data dan foto venue tetap mengikuti katalog.

Saat menguji formulir, tekan **Buat akun** dengan semua input kosong. Kelima kolom harus ditandai, fokus berpindah ke nama, dan belum ada request pendaftaran. Periksa juga tautan footer dengan keyboard dan tombol kembali ke atas pada layar kecil.

Scrollbar mengikuti tema hijau dengan lebar dan tinggi 6 piksel pada browser yang mendukung pseudo-elemen WebKit. Browser lain memakai mode thin bila tersedia. Pengaturan kontras paksa mengikuti sistem.

## Halaman yang terhubung

| Rute | Perilaku |
| --- | --- |
| / | Pemilih venue, tanggal lokal dan durasi. Kartu lapangan menampilkan slot satu jam hari ini dan tarif terendah yang masih tersedia. Foto utama adalah ilustrasi promosi, foto lapangan mengikuti data venue |
| /venue | Cari berdasarkan nama atau alamat venue yang dipublikasikan |
| /venue/rally-padel-kemang dan /jadwal di bawahnya | Profil, lapangan, harga PostgreSQL, tanggal, durasi, filter dan slot. Jadwal diperbarui setiap 30 detik |
| /daftar, /masuk dan /verifikasi | Registrasi, login kata sandi dan OTP email Supabase. Pilihan jadwal kembali melalui next setelah verifikasi |
| /checkout/sewa | Verifikasi akun, cek harga dan metode, konfirmasi transaksi |
| /checkout/sewa/status?booking=UUID | Status dari server, instruksi transfer bila aktif dan bukti yang bisa diunduh |
| /akun/booking dan /akun/booking/[id] | Filter, riwayat, rincian, pindah jadwal dan pembatalan sesuai kebijakan |
| /akun/profil | Nama dan email akun terverifikasi. Keluar mengakhiri sesi lokal |
| /admin/[venueSlug] | Ringkasan reservasi dan pembayaran hari ini |
| /admin/[venueSlug]/kalender | Kalender harian atau mingguan, booking manual, DP, blokir dan lepas blokir |
| /admin/[venueSlug]/booking dan halaman detail | Pencarian, detail, catat pelunasan, no-show, selesai, pembatalan dan pindah slot |

## Halaman operasional

- /venue menampilkan direktori publik dari katalog. Sampul, deskripsi, nomor, fasilitas, aturan, harga dan jadwal berasal dari PostgreSQL. Pilihan venue di landing mengikuti direktori. Harga Basic dan Pro mengikuti tabel plans.
- Pendaftaran venue mandiri ditutup. Setelah tim operasional menyiapkan venue dan pemilik secara manual, buka Profil → Akses saya → Langganan untuk membuat invoice. Setelah verifikasi platform dan konfigurasi lapangan, pemilik dapat menerbitkan venue dari Pengaturan.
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

## Memeriksa hydration di beranda

Jalankan `node scripts/hydration-smoke.mjs` saat Next.js dev aktif di port 3000 dan direktori venue dapat dibaca. Skrip membuka tiga halaman terpisah. Sesi bersih dan simulasi atribut ekstensi `bis_skin_checked="1"` harus menghasilkan nol peringatan. Kontrol sengaja menambahkan `data-test-mismatch` dan harus memunculkan peringatan React di log dev.

Pada mode pengembangan, [instrumentasi klien](../../src/instrumentation-client.ts) hanya menghapus penanda yang dikenal pada div sebelum hydration. Tidak ada pengamat DOM permanen. Jika muncul peringatan baru, periksa selisih atribut dan bandingkan dengan sesi tanpa ekstensi. Perubahan yang terjadi setelah instrumentasi tetap bisa terdeteksi.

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
