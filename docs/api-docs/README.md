# API booking SuperPadel

Gunakan [router](../../src/server/trpc/router.ts) sebagai sumber tipe dan [koleksi Postman](superpadel.postman_collection.json) sebagai contoh HTTP. Satu endpoint Next.js melayani /api/trpc/{prosedur}. Query memakai GET dengan parameter input berupa JSON yang di-URL-encode. Mutasi memakai POST dengan body JSON dan Content-Type application/json. Client React menggunakan httpBatchLink dan cookie sesi pada origin yang sama.

## Identitas dan akses

Browser meminta kode email lewat Supabase signInWithOtp, lalu memanggil verifyOtp dengan type email. Proxy menyegarkan cookie. Pada setiap request privat, server memanggil auth.getUser dan memeriksa email_confirmed_at. Context tRPC memakai hasil yang sama untuk satu batch. Server menentukan pemilik dari sesi, bukan dari parameter pengguna. Query daftar dan detail selalu membatasi ID pemain atau keanggotaan venue. Layout platform memeriksa profiles.platform_admin. Jangan memberi role elevated kepada akun yang baru mendaftar.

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
| INTERNAL_SERVER_ERROR 500 | Coba kembali, gunakan key yang sama untuk retry |

## Uji kontrak dan integrasi

Dengan server lokal port 3000 dan venue contoh tersedia, jalankan `postman collection run docs/api-docs/superpadel.postman_collection.json` tanpa cookie. Lima pemeriksaan mencakup health, jadwal, input salah dan dua akses anonim. Untuk pengujian transaksi gunakan database uji lokal kosong dengan fixture auth.users dan migrasi sesuai [petunjuk UI](../ui-docs/README.md). Jalankan `npm test` dengan TEST_DATABASE_URL. Tanpa variabel tersebut tes PostgreSQL dilewati. Skrip membuat data acak dalam database uji.
