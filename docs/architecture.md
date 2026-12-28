# Arsitektur SuperPadel

SuperPadel berjalan sebagai satu aplikasi Next.js App Router. Supabase Auth mengelola identitas. Drizzle dan Postgres.js menghubungkan server dengan PostgreSQL. Browser memakai tRPC pada origin aplikasi. Schema `app` menyimpan data operasional.

## Alur satu reservasi

```mermaid
sequenceDiagram
    participant P as Pemain
    participant U as UI Next.js
    participant A as Supabase Auth
    participant R as tRPC
    participant D as PostgreSQL
    P->>U: Pilih venue, tanggal, durasi
    U->>R: publicVenue.availability
    R->>D: Baca jam, tarif dan alokasi
    R-->>U: Slot dan harga
    opt Belum masuk
        U->>A: Masuk dengan kata sandi atau OTP
        A-->>U: Sesi
    end
    U->>R: booking.createCheckout
    R->>A: Verifikasi pengguna
    R->>D: Transaksi reservasi
    alt Harga atau slot berubah
        D-->>R: Batalkan transaksi
        R-->>U: Muat ulang pilihan
    else Reservasi berhasil
        D-->>R: ID booking
        R-->>U: Buka status dan bukti
    end
```

## Peta perubahan kode

| Tanggung jawab | Lokasi | Hal yang perlu dipertahankan |
| --- | --- | --- |
| Rute dan komposisi halaman | [App Router](../src/app), [fitur](../src/features) | Layout memeriksa akses halaman. Server memeriksa akses data pada setiap operasi privat. |
| Komponen bersama | [Primitives](../src/ui/primitives.tsx), [form dan query](../src/ui/live.tsx), [tema](../src/app/globals.css) | Pisahkan status kosong, gagal, memuat, dan sukses. |
| Transport | [Provider](../src/app/providers.tsx), [batas waktu](../src/lib/request.ts), [handler](../src/app/api/trpc/%5Btrpc%5D/route.ts) | Pertahankan pembatalan request dan hindari retry otomatis untuk mutasi. |
| Identitas | [Proxy](../src/proxy.ts), [verifikasi](../src/server/integrations/supabase/identity.ts), [akses halaman](../src/server/access.ts) | Gunakan identitas terverifikasi dari server. |
| Kontrak dan otorisasi | [Router](../src/server/trpc/router.ts), [context](../src/server/trpc/init.ts), [role](../src/server/trpc/access.ts) | Validasi input, role dan cakupan venue sebelum membaca atau menulis data. |
| Reservasi | [Ketersediaan](../src/server/booking/availability.ts), [pembacaan](../src/server/booking/read.ts), [transaksi](../src/server/booking/write.ts), [kredit](../src/server/booking/credit.ts) | Hitung ulang harga, periksa konflik dan perbarui saldo dalam transaksi. |
| Katalog, anggota dan keuangan | [Katalog](../src/server/trpc/catalog.ts), [komunitas](../src/server/trpc/community.ts), [transaksi](../src/server/trpc/commerce.ts), [pengelolaan](../src/server/trpc/management.ts) | Bedakan pembelian paket pemain, langganan venue dan pembayaran sewa. |
| Persistensi | [Koneksi](../src/server/db/index.ts), [schema](../src/server/db/schema.ts), [SQL](../drizzle) | Tinjau constraint kustom saat menambah migrasi. |

## Penerapan SOLID dan batasnya

- **Single responsibility** — pembacaan booking, kalkulasi slot, perubahan reservasi dan mutasi saldo memiliki modul tersendiri. Beberapa router bisnis masih memuat SQL dan aturan domain bersama.
- **Open/closed** — kelompok prosedur disusun di router utama. Penambahan kanal pembayaran tetap perlu meninjau validator, transaksi, UI dan skema.
- **Liskov substitution** — fungsi yang menerima koneksi atau transaksi harus mempertahankan perilaku baca yang sama. Operasi yang mensyaratkan transaksi tetap menerima tipe transaksi. Proyek tidak bergantung pada hierarki pewarisan kelas.
- **Interface segregation** — prosedur jadwal publik, kalender staf, inventaris pemilik dan pengelolaan platform memiliki cakupan berbeda. Hindari mengirim identitas pemain dalam respons publik.
- **Dependency inversion** — context tRPC menerima fungsi pemuat pengguna dan database. Pengujian dapat mengganti sumber identitas. Lapisan data masih memakai tipe Drizzle dan SQL PostgreSQL secara langsung.

## Aturan konsistensi

1. Kalender menggunakan tanggal dan jam lokal venue. Dua interval yang hanya bersentuhan di batas akhir dapat dipakai berurutan.
2. Slot yang muncul di layar tetap diperiksa lagi saat checkout. Kunci idempotensi mengikuti satu payload. Setelah timeout, periksa riwayat dan gunakan kunci semula bila mengulangi payload identik.
3. Pembayaran uang dan kredit waktu dicatat terpisah. Pembatalan yang sah mengembalikan menit ke periode asal. Uji dua pemesanan bersamaan saat mengubah perhitungan kredit.
4. Konfirmasi membuat pekerjaan di outbox. Dalam mode pilot, status terkonfirmasi tidak membuktikan email terkirim.

Lihat [kontrak API](api-docs/README.md) dan [pengujian browser](ui-docs/README.md) untuk contoh dan langkah verifikasi.
