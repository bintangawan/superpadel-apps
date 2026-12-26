# PRD SuperPadel Apps

| Atribut | Keputusan |
| --- | --- |
| Status | Rancangan untuk implementasi dan handoff desain |
| Produk | SaaS booking dan operasional venue padel |
| Bahasa dan mata uang | Indonesia, IDR |
| Model layanan | Multi-venue, satu langganan per venue, satu akun pemain lintas venue |
| Acuan bisnis | [NEEDS.md](./NEEDS.md) |
| Brief visual | [STITCH.md](./STITCH.md) |

## 1. Tujuan produk

SuperPadel memberi venue satu kalender untuk reservasi dari web, WhatsApp, telepon, dan walk-in. Pemain dapat melihat tarif dan slot secara publik, memesan dan menyelesaikan pembayaran, lalu membuka booking, bukti transaksi, dan saldo paket dari ponsel. Admin bisa mengelola harga, pencatatan pembayaran, perubahan jadwal, anggota, dan langganan SaaS.

Uji keberhasilan pilot dengan mengukur persentase booking terkonfirmasi dari web, okupansi per lapangan, penyelesaian checkout, selisih antara tagihan dan pembayaran diterima, serta perpanjangan paket yang berasal dari tautan pengingat. Catat baseline sebelum pilot dan tinjau mingguan dengan venue. Target mutlaknya adalah tidak ada dua booking terkonfirmasi yang bertabrakan pada satu lapangan.

## 2. Pengguna dan akses

| Peran | Akses utama |
| --- | --- |
| Pengunjung | Landing, profil venue, slot dan tarif, katalog paket, harga SaaS, masuk atau daftar venue. |
| Penyewa | Checkout dan transaksi sendiri, booking serta paket sendiri, profil dan persetujuan WhatsApp per venue. |
| Staf venue | Kalender, blok jadwal, booking dan pembayaran manual, data anggota seperlunya, serta operasi reschedule, batal, dan no-show di venue yang ditugaskan. |
| Pemilik venue | Akses staf ditambah lapangan, tarif, katalog paket, laporan, profil venue, anggota tim, pengaturan pembayaran, langganan, dan integrasi WhatsApp. |
| Admin platform | Daftar venue dan status langganan, rekonsiliasi, dan audit. Akses operasional bersifat eksplisit dan tercatat. |

Peran venue disimpan per keanggotaan. Email terverifikasi mengikat akun ke ID Supabase Auth. Cek peran serta akses resource pada server untuk setiap tindakan. Pemilik yang juga bermain dapat beralih ke area penyewa dengan akun yang sama.

## 3. Paket SaaS dan aturan tagihan

| Paket | Bulanan | Tahunan dibayar di muka | Hemat tahunan | Hak fitur |
| --- | ---: | ---: | ---: | --- |
| Basic | Rp150.000 | Rp1.530.000 | Rp270.000 | Halaman publik, operasional booking/pembayaran, dashboard venue dan pemain, paket kredit jam, laporan dan CSV, pengingat WA manual. |
| Pro | Rp275.000 | Rp2.805.000 | Rp495.000 | Seluruh Basic, WhatsApp Web otomatis dengan kuota 100 percobaan per bulan kalender, riwayat pengiriman, dan atribusi perpanjangan. |

Diskon tahunan 15%. Harga per venue dan mencakup semua lapangan. Langganan aktif setelah invoice terverifikasi. Perpanjangan memakai invoice baru. Hitung upgrade dari selisih harga pada siklus yang sedang aktif, dikali proporsi waktu yang tersisa pada periode itu dan dibulatkan ke rupiah terdekat. Terapkan hak Pro setelah pembayaran upgrade terverifikasi. Jadwalkan downgrade, perubahan siklus dan penghentian pada akhir periode. Saat langganan habis, staf masih dapat menyelesaikan booking lama. Tahan booking, penjualan paket pemain, dan pengingat otomatis baru sampai langganan aktif kembali.

Pisahkan tagihan langganan venue, pembayaran sewa, dan penjualan paket pemain. Tampilkan biaya transaksi pemain beserta total sebelum konfirmasi. Pembayaran melalui transfer pada pilot masuk verifikasi manual untuk invoice SaaS atau pembelian paket. Sewa dapat dilunasi di venue bila opsi tersebut diaktifkan.

## 4. Kebutuhan fungsional

| ID | Area | Syarat rilis |
| --- | --- | --- |
| F01 | Akuisisi venue | Landing SaaS, harga bulanan/tahunan, daftar venue, onboarding pemilik, undangan staf, status halaman publik. |
| F02 | Pencarian slot | Katalog per venue, jumlah lapangan aktif, foto dan tipe, jam operasi, harga dan slot, pilihan tanggal/jam/durasi, serta saran slot lain saat penuh. |
| F03 | Reservasi | Checkout terverifikasi, kalender yang sama untuk booking web dan staf, blokir jadwal, hold, pencegahan tabrakan, reschedule, pembatalan, dan no-show. |
| F04 | Pembayaran | Tunai atau pencatatan transfer sesuai kanal pilot, DP/lunas, bukti transaksi, refund, rekonsiliasi, dan integrasi QRIS melalui sandbox sebelum diaktifkan di produksi. |
| F05 | Operasional venue | Hari/minggu per lapangan, ringkasan, pencarian booking, tarif dasar/peak/off-peak/akhir pekan/tanggal khusus, kebijakan venue, laporan dan CSV. |
| F06 | Akun pemain | Booking dan transaksi sendiri, riwayat, saldo paket, pembelian/perpanjangan, profil, dan preferensi pengingat. |
| F07 | Membership venue | Paket kredit menit, syarat slot, pembelian dan masa aktif, pemakaian, pengembalian berdasarkan kebijakan, penyesuaian dan riwayat saldo. |
| F08 | Pengingat Pro | Hubungkan WhatsApp Web, simpan persetujuan, jadwalkan pengingat, hitung kuota, tampilkan status kirim dan ukur perpanjangan dari tautan. |
| F09 | Langganan dan platform | Entitlement Basic/Pro, invoice, pengelolaan akhir periode, rekonsiliasi lintas venue oleh admin berwenang, dan audit. |

### Alur pemain dan petugas

1. Pemain membuka halaman venue, memilih tanggal, lapangan, jam, dan durasi. Server menyiapkan harga per interval dan total. Prioritas tarif adalah tanggal khusus, tarif hari/jam termasuk akhir pekan, lalu tarif dasar. Admin menyelesaikan konflik aturan setingkat sebelum menyimpan tarif.
2. Pemain masuk atau memverifikasi email. Pilihan slot dibawa kembali ke checkout. Server mengecek ketersediaan dan tarif lagi, lalu menampilkan kebijakan, metode bayar, dan saldo akhir sebelum pemain menyetujui.
3. Bayar online membuat hold 15 menit setelah konfirmasi checkout. Bayar di venue tanpa DP dapat langsung mengonfirmasi reservasi sebagai belum lunas jika kebijakan mengizinkan. Kredit paket yang menutup nilai sewa digunakan dalam transaksi yang sama dengan konfirmasi booking. Staf memakai aturan bentrok yang sama untuk booking manual dan blok jadwal.
4. QRIS menunggu verifikasi server melalui webhook atau pengecekan status penyedia. Staf berwenang mencatat DP, pelunasan, atau transfer yang dikonfirmasi. Bukti memuat kode, venue/lapangan, jam lokal, total, jumlah dibayar, sisa, dan kebijakan. Tampilkan di dashboard dan kirim email setelah konfirmasi.
5. Jika hold habis, slot kembali tersedia. Pembayaran yang diterima setelah hold dilepas menjadi kasus rekonsiliasi. Pemain melihat status tindak lanjut dan kontak venue. Dana tidak memulihkan reservasi yang sudah dilepaskan.
6. Reschedule menampilkan perubahan harga dan kebijakan. Reservasi lama tetap aktif sampai slot pengganti berhasil diamankan dan kewajiban pembayaran dipenuhi. Perpindahan terjadi sekali dalam transaksi. Bila gagal atau kedaluwarsa, reservasi lama tetap dapat digunakan. Batalkan dengan jejak audit, lepaskan slot, dan tangani refund uang atau pengembalian kredit asal sesuai kebijakan.

Simpan snapshot harga, item, metode bayar, kebijakan dan zona waktu saat konfirmasi. Status booking meliputi menunggu pembayaran, terkonfirmasi, selesai, kedaluwarsa, dibatalkan, dan no-show. Status pembayaran bisa menunggu, gagal, belum lunas, dibayar sebagian, lunas, perlu tindak lanjut, dan refund sebagian/seluruhnya. Status refund mengikuti transaksi pengembalian dan dikonfirmasi terpisah.

### Membership pemain

- Simpan kredit dalam menit. Paket mendefinisikan harga, jumlah menit, durasi berlaku, lapangan dan rentang waktu yang memenuhi syarat. Pemain melihat saldo dalam jam dan menit.
- Aktifkan paket sekali per pembelian terverifikasi. Perpanjangan memulai periode berikutnya setelah periode yang sudah dibayar berakhir. Sisa saldo memakai masa berlaku periode asal.
- Booking hanya boleh menggunakan periode yang mencakup seluruh waktu bermain, dengan durasi yang cukup dan lapangan/jam yang diizinkan. Kunci saldo saat debit. Catat pembelian, pemakaian, pengembalian, dan penyesuaian pada ledger. Staf harus menyertakan alasan untuk penyesuaian.
- Transfer yang masih dalam verifikasi tampil sebagai pembelian tertunda. Pemain kembali ke halaman paket setelah dana dikonfirmasi. Jika pesan pembaruan paket sudah dikirim, tautannya menyimpan konteks atribusi dan kembali ke dashboard setelah autentikasi.

### WhatsApp Pro

- Pemilik menautkan satu nomor operasional melalui QR Perangkat tertaut. Nomor terhubung unik lintas venue. Worker Node.js dengan Chromium menjalankan `whatsapp-web.js` dan menyimpan sesi secara persisten, terisolasi per venue.
- Pemain mengaktifkan pengingat dari dashboard dan mengirim kode sekali pakai ke nomor venue untuk memverifikasi nomor. Simpan persetujuan per akun, venue, dan nomor. Tarik persetujuan lewat dashboard atau `STOP`. Pergantian nomor meminta verifikasi dan persetujuan lagi.
- Jadwalkan H−7 dan H−1 pukul 10.00 waktu lokal venue. Isi pesan adalah nama venue, masa aktif, saldo jam, dan tautan perpanjang. Maksimal dua pengingat per periode paket.
- Kuota 100 percobaan per venue per bulan kalender. Reset tanggal 1 pukul 00.00 waktu lokal venue. Reservasi kuota dan klaim job terjadi atomik sebelum memanggil pengiriman. Ketidakpastian sesudah percobaan tetap memakai kuota. Pengingat yang dilewati sebelum mencoba tidak memakai kuota. Pergantian sesi atau nomor tidak meresetnya.
- Tepat sebelum kirim, cek Pro aktif, koneksi sehat, opt-in berlaku, tanggal relevan, belum diperpanjang, dan kuota masih ada. Hentikan otomatisasi saat sesi putus, akun dibatasi, atau pemilik menjeda. Job lewat tanggal dilewati. Hasil pengiriman yang tidak pasti ditinjau manual. Tampilkan alasan gagal atau dilewati, sisa kuota, status koneksi, dan tautan ke daftar member.
- Kuota ini batas internal. `whatsapp-web.js` tidak resmi dan akun dapat dibatasi walau kuota dipatuhi. Mulai pilot otomatisasi hanya saat worker tersedia. Saat belum tersedia, daftar member dan aksi tinjau pesan manual tetap bisa dipakai sesuai hak akses. [Dokumentasi whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js)

## 5. Peta halaman

Daftar ini menetapkan rute, sedangkan dialog dan keadaan tiap layar dirinci di brief desain. Gunakan ID layar yang sama untuk desain, implementasi, dan QA. [STITCH.md](./STITCH.md)

| Area | ID dan rute |
| --- | --- |
| Publik dan autentikasi | P01 `/` dan `/#harga`, P02 `/venue/[slug]`, P03 `/venue/[slug]/jadwal`, P04 `/venue/[slug]/paket`, P05 `/masuk`, P06 `/verifikasi`, P07 `/checkout/[draftId]`, P08 `/checkout/[draftId]/status`, P09 `/daftar-venue`, P10 keadaan 403/404/galat. |
| Penyewa | R01 `/akun/booking`, R02 `/akun/booking/[id]`, R03 `/akun/paket`, R04 `/akun/paket/[id]`, R05 `/akun/profil`, R06 `/akun/pengingat`. |
| Venue operasional | V01 `/admin/[venueSlug]`, V02 `/admin/[venueSlug]/kalender`, V03 `/admin/[venueSlug]/booking`, V04 `/admin/[venueSlug]/booking/[id]`, V05 `/admin/[venueSlug]/lapangan`, V06 `/admin/[venueSlug]/tarif`, V07 `/admin/[venueSlug]/paket`, V08 `/admin/[venueSlug]/member`, V09 `/admin/[venueSlug]/member/[id]`, V10 `/admin/[venueSlug]/laporan`. |
| Venue pengaturan | V11 `/admin/[venueSlug]/pengaturan`, V12 `/admin/[venueSlug]/staf`, V13 `/admin/[venueSlug]/pembayaran`, V14 `/admin/[venueSlug]/langganan`, V15 `/admin/[venueSlug]/whatsapp`. |
| Platform | O01 `/platform/venue`, O02 `/platform/venue/[id]`, O03 `/platform/rekonsiliasi`, O04 `/platform/audit`. |

## 6. Stack dan deployment

Versi stabil berikut dibaca dari tag `latest` registry npm pada 26 Desember 2026. Saat bootstrap, pin dependensi yang lulus pengecekan peer dependency, typecheck, dan build dalam lockfile. Gunakan baseline berikut untuk verifikasi pertama.

| Lapisan | Pilihan |
| --- | --- |
| Web dan runtime | Next.js 16.5.3 App Router, React/React DOM 19.3.1, TypeScript 7.1.2 dengan strict mode dan file `.tsx`, Node.js 24 LTS. |
| Styling | Tailwind CSS 4.3.5 dengan token CSS-first, Inter dari `next/font`, komponen React berbasis HTML semantik. |
| API internal | tRPC 11.37.2, TanStack React Query 5.108.10, Zod 4.6.7. Samakan versi paket tRPC dan integrasi Query. |
| Data | PostgreSQL di Supabase, Drizzle ORM 0.45.4, Drizzle Kit 0.31.11, Postgres.js 4.4.0. |
| Auth dan media | Supabase Auth dengan email terverifikasi dan cookie SSR, `@supabase/ssr` 0.12.7 dan `@supabase/supabase-js` 2.121.0, Supabase Storage untuk foto. |
| Pekerjaan terjadwal | Supabase Cron dan outbox PostgreSQL. Worker WhatsApp opsional untuk fase pilot, dengan `whatsapp-web.js` 1.34.8. |

- **Aplikasi inti.** Satu deploy Next.js pada hosting managed dengan runtime Node.js untuk UI dan API. Basis data, Auth dan Storage di Supabase. Jalankan migrasi lewat CI dengan akun terpisah. Tentukan layanan hosting sebelum rilis sesuai dukungan runtime, wilayah, batas penggunaan, dan hak penggunaan komersial.
- **Koneksi basis data.** Gunakan Supavisor transaction pooler untuk runtime serverless dengan prepared statements dimatikan pada Postgres.js. Migrasi menggunakan koneksi direct jika tersedia, atau session pooler. Pakai transaksi pendek dan hindari state yang bergantung pada sesi koneksi runtime.
- **Pekerjaan singkat.** Cron menangani pembersihan hold dan penjadwalan via basis data. Proses outbox email/rekonsiliasi dapat dipicu dari Cron melalui endpoint serverless terautentikasi dengan batch terbatas. Ketersediaan slot tetap benar bila jadwal pembersihan terlambat.
- **Pro otomatis.** WhatsApp Web membutuhkan proses Chromium yang bertahan dan profil sesi yang persisten. Jalankan worker di mesin yang menyala untuk pilot, lalu gunakan hosted worker dengan penyimpanan persisten saat dibutuhkan. Node.js/Chromium hidup di worker tersebut, sementara UI, API, dan basis data mengikuti deployment inti. Bila belum ada runtime worker, tampilkan pengingat otomatis sebagai belum tersedia dan gunakan pengiriman manual.
- **Biaya pilot.** Kembangkan lokal dan gunakan sandbox QRIS. Pakai pembayaran di venue atau transfer dengan verifikasi manual, serta SMTP yang tersedia atau jatah gratis yang memenuhi kebutuhan. Aktifkan QRIS produksi setelah biaya, pencairan, dan rekonsiliasi disetujui venue.
- **Sumber stack.** [Registry Next.js](https://registry.npmjs.org/next/latest) · [Next.js App Router](https://nextjs.org/docs/app) · [tRPC dan TanStack Query](https://trpc.io/docs/client/tanstack-react-query/setup) · [Supabase Auth SSR](https://supabase.com/docs/guides/auth/server-side/nextjs) · [Koneksi PostgreSQL Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres) · [Supabase Cron](https://supabase.com/docs/guides/cron)

## 7. Arsitektur modular dan S.O.L.I.D.

Gunakan modular monolith. Rute App Router fokus pada shell, autentikasi navigasi, dan komposisi. Modul domain mencakup venue, availability/booking, pembayaran, paket member, billing, pengingat, dan pelaporan. Route handlers tangani endpoint tRPC, callback autentikasi, webhook QRIS, serta trigger job. Server Components dapat mengakses tRPC server caller atau use case yang sama. Client Components memakai tRPC + TanStack Query untuk filter, formulir, mutasi, dan sinkronisasi kalender.

```text
src/
  app/                      # rute, shell, route handlers
  features/                 # komponen dan alur UI per peran/domain
  server/
    trpc/                   # context, middleware, root router
    modules/                # use case, aturan, dan port per domain
    db/                     # schema Drizzle, akses query, transaksi
    integrations/           # adapter pembayaran, email, dan worker
  ui/                       # komponen bersama dan token desain
drizzle/                    # migrasi SQL terurut
workers/whatsapp/           # proses Node.js tersendiri dengan sesi persisten
```

| Prinsip | Penerapan |
| --- | --- |
| Single Responsibility | Procedure memvalidasi input dan otorisasi, use case menegakkan aturan bisnis, penyimpanan mengelola query, adapter mengirim pesan atau mengakses penyedia. |
| Open/Closed | Ganti kanal pembayaran atau pengingat melalui adapter dengan kontrak yang sama. Perubahan provider tidak menduplikasi alur booking, kuota, atau audit. |
| Liskov Substitution | Adapter nyata dan fake uji memenuhi kontrak status yang sama. Hasil pengiriman yang tidak pasti tetap hasil eksplisit di semua adapter. |
| Interface Segregation | Pisahkan port pembayaran, pengiriman reminder, dan email sesuai kebutuhan pemakai. Query baca kalender memakai kontrak lebih kecil daripada mutasi booking. |
| Dependency Inversion | Use case menerima port atau dependensi sempit. Entry point menyusun Drizzle, Supabase, gateway, worker, dan jam sesuai lingkungan. Logika domain dapat diuji dengan dependency terkontrol. |

Prosedur tRPC dibagi berdasarkan resource dan akses, misalnya `publicVenue.availability`, `booking.createCheckout`, `booking.getMine`, `venueCalendar.createManualBooking`, `membership.purchase`, `billing.getOverview` dan `reminders.getStatus`. Kalkulasi harga, otorisasi resource, state transition, serta validasi idempotensi berada di sisi server. Mutasi konflik mengembalikan status yang dapat dipetakan UI ke slot berubah, tak tersedia, akses ditolak, atau proses masih berjalan.

## 8. Model data dan integritas

| Kelompok | Entitas utama dan batasan |
| --- | --- |
| Identitas | Profil pengguna terkait akun Supabase, `venues`, `venue_members` unik per venue dan pengguna, peran platform eksplisit, serta undangan staf terbatas waktu. |
| Inventaris | `courts`, jam operasional, aturan tarif, blok jadwal, dan `court_allocations` untuk hold, booking, dan blok. |
| Booking | `bookings`, riwayat status, snapshot kebijakan/harga, serta permintaan reschedule/cancel. Setiap booking mempunyai kode yang unik di venue. |
| Pembayaran | `orders` dengan jenis sewa/paket/SaaS, `payments`, `refunds`, `payment_events`, dan kasus rekonsiliasi. Referensi provider dan idempotency key unik pada lingkup yang tepat. |
| Paket pemain | `membership_products`, periode paket pemain, dan ledger kredit terhubung ke transaksi asal. |
| Langganan SaaS | Paket, periode billing, invoice, perubahan terjadwal, dan sejarah entitlement per venue. |
| WhatsApp | Koneksi per venue, opt-in, tanda verifikasi sekali pakai, `reminder_jobs`, catatan percobaan, dan pemakaian kuota unik per venue dan bulan lokal. |
| Operasional | `audit_log`, `outbox_jobs`, serta metadata media dan ekspor. |

- Semua alokasi satu lapangan menggunakan rentang `[mulai, selesai)`. Terapkan constraint exclusion GiST pada alokasi aktif melalui migrasi SQL dengan `btree_gist`. Bersihkan hold kedaluwarsa secara transaksional sebelum klaim slot. Kalender publik mengabaikan hold yang waktu kedaluwarsanya sudah lewat. Saat berpindah lapangan atau slot, kunci lapangan terkait dengan urutan deterministik.
- Waktu disimpan sebagai `timestamptz`, zona waktu venue berupa IANA, nilai rupiah dan kredit menit berupa bilangan bulat. Setiap entitas yang terikat venue memiliki kunci venue dan relasi yang menjaga konsistensi lintas tabel.
- Otorisasi memakai akun terverifikasi dan cakupan venue/resource. Simpan tabel aplikasi di schema yang tidak diekspos ke Data API publik, dengan role DB runtime berhak minimum. Terapkan kebijakan Storage untuk foto privat/draft dan batasi foto venue yang dipublikasikan. Lindungi payload pribadi, kredensial, QR penautan, dan file sesi dari klien umum serta log.
- Efek webhook, verifikasi transfer, debit kredit, dan aktivasi paket dijaga idempotency key serta constraint unik. Panggilan jaringan terjadi di luar transaksi DB. Klaim outbox dengan lease, dan verifikasi status sebelum retry. Simpan peralihan penting dalam audit yang mencatat pelaku, venue, waktu, aksi, dan alasan.
- Batasi permintaan publik dan autentikasi, validasi input, lindungi callback dan redirect, sanitasi referensi CSV yang dapat dibaca sebagai formula, dan lindungi job endpoint. Batasi data pribadi pada akses serta tujuan yang relevan. Siapkan observabilitas, backup, dan uji pemulihan sebelum rilis.

## 9. Arah desain dan batas kualitas

Gunakan **Inter** untuk judul dan isi, bobot 400–700, dengan angka tabular pada harga, jadwal dan laporan. Palet menggabungkan teal gelap sebagai tombol utama, mint dan lime sebagai aksen yang cerah, cobalt untuk fokus dan tautan, serta permukaan putih dan biru pucat. Token produk utama adalah teal `#00766A`, mint `#2FE0B6`, lime `#D8F561`, cobalt `#245BCC`, teks `#10243A`, kanvas `#F5FAFC`, dan putih `#FFFFFF`. Detail pasangan warna dan status ada di [STITCH.md](./STITCH.md).

Desain dimulai dari seluler. Gunakan keyboard, label input, fokus terlihat, status dengan teks, dan target sentuh 44 px untuk aksi utama. Targetkan WCAG 2.2 AA, termasuk kontras teks normal 4,5:1 dan komponen penting 3:1. Sertakan keadaan loading, kosong, galat, konflik slot, sesi habis, dan hasil tertunda. Hindari cache privat lintas pengguna. Landing publik dan gambar boleh dipercepat melalui caching, sementara ketersediaan dan harga checkout selalu diverifikasi ulang di server.

## 10. Tahapan dan penerimaan

| Tahap | Kriteria penerimaan |
| --- | --- |
| 1. Fondasi | Build Next.js, auth dan peran, seed venue, desain token, landing, katalog, dan onboarding. Dua venue uji tidak dapat membaca atau memutasi data satu sama lain. |
| 2. Kalender dan checkout | Pemain dan staf menyentuh kalender yang sama. Dua request atas slot bertabrakan tidak bisa sama-sama mendapat alokasi aktif. Uji hold kedaluwarsa, tarif berubah, bayar di venue, QRIS sandbox, webhook duplikat, serta pembayaran terlambat. |
| 3. Paket dan operasi | Dashboard penyewa, anggota, saldo, reschedule/cancel, refund, laporan, dan CSV. Uji dua pemakaian kredit paralel, pengembalian ke periode asal, dan kesesuaian total laporan dengan ledger. |
| 4. Billing dan Pro | Invoice tepat sesuai tabel, perubahan hak fitur sesuai periode, opt-in dan STOP berlaku, pergantian sesi tidak mereset kuota, percobaan ke-101 ditolak, serta worker ganda tidak mengirim ulang. Uji putus sesi, tanggal lokal, dan pengingat yang dibatalkan setelah perpanjangan. |
| 5. Pilot dan kesiapan rilis | Uji E2E alur pemain/staf/pemilik pada ponsel dan desktop, akses keyboard, kontrol akses, serta pemulihan gagal. Jalankan dengan satu venue pilot, aktifkan integrasi opsional berdasarkan kesiapan, dan verifikasi data laporan dari transaksi nyata pilot. |

Gunakan unit test untuk tarif, proration, waktu lokal, dan kredit. Uji concurrency dan hak akses pada PostgreSQL. Jalankan skenario Playwright untuk alur utama. Siapkan akun uji serta konfigurasi terpisah untuk development, staging, dan produksi. Sebelum peluncuran tentukan hosting web, cakupan pilot WhatsApp dan penyimpanan sesi, SMTP, serta konfigurasi QRIS bila diaktifkan.
