# API SuperPadel

Gunakan [router](../../src/server/trpc/router.ts) sebagai sumber tipe dan [koleksi Postman](superpadel.postman_collection.json) sebagai contoh HTTP. Satu endpoint Next.js melayani /api/trpc/{prosedur}. Query memakai GET dengan parameter input berupa JSON yang di-URL-encode. Mutasi memakai POST dengan body JSON dan Content-Type application/json. Client React menggunakan httpBatchLink dan cookie sesi pada origin yang sama.

## Identitas dan akses

[Server Action registerPlayer](../../src/server/register-player.ts) menerima FormData dari /daftar. [Validator](../../src/lib/player-registration.ts) memeriksa displayName, email, phone, password dan confirmPassword. Hanya displayName dan phone diteruskan sebagai metadata profil ke Supabase signUp. Konfirmasi kata sandi dipakai untuk validasi. Password dikelola Supabase Auth. Nilai role dari formulir atau metadata tidak menentukan hak akses.

Setelah sesi terverifikasi, requirePlayer menginisialisasi profil yang belum ada dari metadata yang divalidasi ulang. Profil tersimpan tidak ditimpa saat login. Tabel profiles yang sudah ada mencukupi tanpa migrasi tambahan.

Login mendukung signInWithPassword dan signInWithOtp dengan shouldCreateUser bernilai false. Pengiriman ulang verifikasi pendaftaran memakai resend dengan tipe signup. Browser memverifikasi kode menggunakan verifyOtp dengan tipe email. Proxy menyegarkan cookie. Pada setiap request privat, server memanggil auth.getUser dan memeriksa email_confirmed_at. Context tRPC memakai hasil yang sama untuk satu batch. Server menentukan pemilik dari sesi, bukan dari parameter pengguna. Query daftar dan detail selalu membatasi ID pemain atau keanggotaan venue. Layout platform memeriksa profiles.platform_admin. Jangan memberi role elevated kepada akun yang baru mendaftar.

| Prosedur | Metode | Input dan efek |
| --- | --- | --- |
| health | GET | Mengembalikan status ok tanpa mengakses DB |
| publicVenue.availability | GET | slug, date, duration. Mengembalikan zona waktu, metode yang tersedia, cutoff, daftar lapangan, items dan total per slot. Tidak memuat identitas pelanggan |
| booking.createCheckout | POST | Pilihan, expectedAmount, key dan method. Mengembalikan id booking |
| booking.getMine | GET | Tanpa input, 500 reservasi pemain terbaru menurut jam mulai |
| booking.detail | GET | id UUID. Detail milik pemain, termasuk jumlah dibayar dan batas hold |
| booking.cancel | POST | id dan reason sepanjang 1–200 karakter |
| booking.reschedule | POST | id, pilihan baru dan expectedAmount. Mengganti slot di venue yang sama |
| venueCalendar.list | GET | slug, opsional date dan id. Maksimal 500 baris per permintaan |
| venueCalendar.blocks | GET | slug dan date. Blok aktif hari lokal tersebut |
| venueCalendar.block | POST | Pilihan dan reason. Membuat alokasi blok |
| venueCalendar.unblock | POST | slug dan id blok |
| venueCalendar.createManualBooking | POST | Checkout dengan method venue, customer, source walk-in/phone/whatsapp, opsional contact dan paid dalam rupiah |
| venueCalendar.update | POST | slug, id, reason, action berupa paid, cancel, completed atau no_show |
| venueCalendar.reschedule | POST | Input sama seperti perubahan jadwal pemain. Memerlukan akses staf |

## Membaca jadwal dari terminal

Contoh PowerShell ini hanya membaca data di server lokal. Ganti slug jika proyek tidak memakai seed pilot. Untuk venue di zona waktu berbeda, pilih tanggal sesuai waktu lokal venue.

```powershell
$base = 'http://localhost:3000/api/trpc'
$directory = Invoke-RestMethod "$base/catalog.directory"
$directory.result.data.venues | Select-Object name, slug, timezone | Format-Table
$selection = @{
    slug = 'rally-padel-kemang'
    date = (Get-Date).AddDays(1).ToString('yyyy-MM-dd')
    duration = 1
} | ConvertTo-Json -Compress
$encoded = [uri]::EscapeDataString($selection)
$response = Invoke-RestMethod "$base/publicVenue.availability?input=$encoded"
$response.result.data.courts | ForEach-Object {
    $court = $_
    $court.slots | Where-Object status -eq 'Tersedia' |
        Select-Object @{Name='courtId'; Expression={$court.id}}, start, total
} | Format-Table
```

Pakai nilai `total` sebagai `expectedAmount`. Jika tidak ada baris, periksa apakah venue aktif dan cobalah tanggal lain. Respons satu request menggunakan `result.data`. Klien React dapat menggabungkan beberapa request dalam batch.

## Contoh reservasi

Baca jadwal untuk mendapatkan courtId dan harga terbaru. Gunakan tanggal mendatang dalam zona waktu venue. Contoh body POST /api/trpc/booking.createCheckout berikut memakai UUID ilustratif.

```json
{
  "slug": "rally-padel-kemang",
  "date": "2027-01-04",
  "courtId": "02e44de6-3fd1-4314-8c48-30de7e0b54c6",
  "start": 17,
  "duration": 1,
  "expectedAmount": 220000,
  "method": "venue",
  "key": "5c7ca74a-0200-40d8-968b-728a2b992d70"
}
```

Pilihan terdiri dari slug, date (YYYY-MM-DD), courtId, start (jam lokal 0–23) dan duration (1–3 jam penuh). Gunakan crypto.randomUUID() sekali per checkout dan ulangi key yang sama untuk retry payload identik. Respons sukses berbentuk `{"result":{"data":{"id":"..."}}}`. Jangan memakai ulang key setelah mengubah payload.

- Dalam transaksi, server mengunci lapangan dalam urutan ID, melepas hold kedaluwarsa, memeriksa akses langganan atau trial, jam buka, tarif, dan konflik. Constraint GiST menjaga interval [mulai, selesai). Tarif tanggal khusus mengungguli aturan jam atau weekday, lalu tarif dasar. Contoh JSON aturan `{"weekday":6,"from":17,"to":23}` dengan Minggu bernilai 0. Tarif tumpang tindih setingkat ditolak.
- venue mengonfirmasi sewa belum lunas jika kebijakan mengizinkan. transfer tersedia bila transfer_instructions terisi. Hold berlaku 15 menit, staf memverifikasi penerimaan sebelum waktu habis. Kalender langsung mengabaikan hold lewat waktu. Pembersihan fisik terjadi saat operasi slot berikutnya.
- DP pada booking manual dan pelunasan menghasilkan entri payments terpisah. Perubahan reservasi yang sudah menerima uang dibatasi sampai alur rekonsiliasi tersedia. Audit dan histori ditulis dalam transaksi. Konfirmasi memasukkan job ke outbox. Pengiriman email konfirmasi, refund dan webhook QRIS belum aktif.

| Kode | Tindakan client |
| --- | --- |
| BAD_REQUEST 400 | Periksa tanggal, UUID, durasi, metode atau nominal |
| UNAUTHORIZED 401 | Minta sesi terverifikasi |
| FORBIDDEN 403 | Periksa role, langganan atau batas waktu |
| NOT_FOUND 404 | Jangan tampilkan data yang tidak dimiliki pengguna |
| CONFLICT 409 | Muat ulang harga, slot atau status |
| INTERNAL_SERVER_ERROR 500 | Periksa hasil operasi sebelum mencoba lagi. Ulangi hanya permintaan yang mendukung retry aman |

## Katalog, tagihan dan pengelolaan

Semua nama berikut memakai prefiks /api/trpc/. Getter adalah query GET. Aksi tulis adalah POST. Lihat [router katalog](../../src/server/trpc/catalog.ts), [komunitas](../../src/server/trpc/community.ts), [transaksi](../../src/server/trpc/commerce.ts) dan [pengelolaan](../../src/server/trpc/management.ts) untuk validator lengkap.

| Kelompok | GET | POST | Akses |
| --- | --- | --- | --- |
| catalog | directory, packages | — | Publik. Hanya venue terbit dan paket aktif |
| catalog | inventory | settings, court, rate, removeRate, product | Owner, slug wajib |
| community | me, mine, ledger, preferences | save, consent, accept | Pemain terverifikasi. Ledger dibatasi ke periode sendiri |
| community | members | adjust | Staf atau owner sesuai slug. Koreksi membutuhkan alasan, delta menit dan key UUID |
| community | team | invite, revoke | Owner. Token sekali pakai terikat email dan berlaku 48 jam |
| commerce | order | register, buy | Akun terverifikasi. Tagihan hanya terlihat oleh pembeli atau pemilik terkait |
| commerce | billing | subscribe, confirmMembership | Owner sesuai slug |
| commerce | — | confirmInvoice | Admin platform |
| management | report, payments, whatsapp | pause | Owner. Rentang laporan menggunakan from dan to menurut zona venue |
| management | venues, reconciliation, audit, instructions | changeStatus, resolve, configure | Admin platform. Audit menampilkan 500 entri terbaru |
| venueCalendar | schedule | — | Staf dan owner, termasuk kalender venue draf |
| booking | eligible | createCheckout | Pemain. Gunakan pilihan jadwal untuk mengambil periode kredit yang cocok |

Harga paket berasal dari app.plans atau app.membership_products. Server memeriksa expectedAmount, menyimpan snapshot ketentuan di orders.terms dan menunggu verifikasi manual. Pendaftaran membuat venue draf beserta kepemilikan dan invoice. Verifikasi invoice mengaktifkan periode langganan. Verifikasi pembelian paket memberi kredit tepat sekali. Perpanjangan dimulai setelah periode yang sudah dibayar. Ketika instruksi transfer belum diisi, halaman tagihan meminta pelanggan menghubungi pengelola.

Untuk membayar sewa dengan saldo, kirim method **credit** dan membershipId dari booking.eligible. Transaksi mengunci periode, memeriksa venue, pemilik, jam mulai dan selesai, serta sisa menit. Kredit dipotong di ledger tanpa menambah kas. Pembatalan sesuai kebijakan mengembalikan menit ke periode asal. Pindah jadwal untuk transaksi kredit dilakukan dengan membatalkan lalu memesan ulang. Perubahan reservasi dengan pembayaran uang masih dibatasi.

## Referensi transaksi dan verifikasi manual

| Operasi | Input POST | Hasil dalam result.data |
| --- | --- | --- |
| booking.createCheckout | Pilihan sewa, expectedAmount, key, method dan membershipId untuk kredit | Objek berisi id booking |
| commerce.buy | productId, expectedAmount, key | UUID order paket |
| commerce.register | slug, name, address, timezone, plan, yearly, expectedAmount, key | UUID order langganan pertama |
| commerce.subscribe | slug, plan, yearly, expectedAmount, key | UUID order langganan |
| commerce.confirmMembership | slug dan id order paket | UUID order terverifikasi |
| commerce.confirmInvoice | id order langganan | UUID order terverifikasi |

Gunakan bilangan bulat rupiah untuk nominal dan boolean untuk `yearly`. Ambil harga produk dari `catalog.packages` dan harga langganan dari `catalog.directory`. Gunakan ID booking untuk `booking.detail`, ID order untuk `commerce.order` dan ID periode keanggotaan untuk `community.ledger`. ID produk hanya menunjuk produk di katalog.

Saat koneksi putus setelah pendaftaran, periksa `community.me` dan `commerce.billing` sebelum membuat ulang venue. Pendaftaran ulang dengan slug yang sudah tersimpan dapat menghasilkan 409. Untuk pembayaran, cocokkan dana, nominal dan referensi sebelum konfirmasi. Order yang sudah paid tidak memberikan kredit kedua saat diverifikasi ulang.

Lihat [peta UI](../ui-docs/routes.md) untuk menemukan halaman yang memakai suatu prosedur.

## Uji kontrak dan integrasi

Dengan server lokal port 3000 dan venue contoh tersedia, jalankan `postman collection run docs/api-docs/superpadel.postman_collection.json` tanpa cookie. Sebelas pemeriksaan mencakup health, direktori, jadwal, produk, input salah dan akses anonim. Untuk pengujian transaksi gunakan database uji lokal kosong dengan fixture auth.users dan migrasi sesuai [petunjuk UI](../ui-docs/README.md). Jalankan `npm test` dengan TEST_DATABASE_URL. Tanpa variabel tersebut tes PostgreSQL dilewati. Skrip membuat data acak dalam database uji.

## Batas waktu dan pemulihan

Klien membatasi setiap fetch tRPC dan Supabase Auth hingga 15 detik. PostgreSQL memakai maksimal tiga koneksi per proses, antrean lima detik, koneksi delapan detik, dan kueri sepuluh detik. Permintaan yang terdiri dari beberapa kueri tetap bisa melampaui batas klien. Pembatalan fetch tidak menjamin transaksi dibatalkan. Periksa riwayat sebelum mengulang transaksi yang hasilnya belum jelas. Mutasi tidak diulang otomatis.

Direktori memakai cache klien 60 detik. Ringkasan slot beranda diperbarui tiap menit saat aktif. Jadwal diperbarui tiap 30 detik dan divalidasi ulang saat checkout. Pemantauan invoice berhenti ketika status keluar dari pending.
