# SuperPadel Apps — brief desain Google Stitch

Gunakan dokumen ini untuk mendesain seluruh pengalaman SuperPadel dalam satu sistem visual. SuperPadel adalah web app booking padel Indonesia dengan halaman publik, area pemain, dashboard venue, dan dashboard admin platform. Tujuan utama pemain adalah menemukan slot dan menyelesaikan booking. Tujuan utama tim venue adalah mengelola jadwal, pembayaran, dan member dari satu tempat.

Gunakan Bahasa Indonesia untuk UI, IDR untuk uang, dan jam 24 jam. Referensi foto akan diberikan terpisah. Gunakan foto tersebut untuk nuansa, material, dan sudut pengambilan gambar. Selama referensi belum ada, pakai placeholder foto realistis lapangan padel berlabel singkat untuk hero venue dan kartu lapangan. Identitas visual, komponen, dan hierarki mengikuti dokumen ini.

## Instruksi pengerjaan

- Susun empat kelompok layar dalam satu proyek dengan token dan komponen yang sama. Gunakan nama frame **ID · Nama layar · Desktop/Mobile** sesuai daftar di bawah.
- Buat versi desktop 1440 px dan seluler 390 px untuk setiap layar dasar. Periksa lebar 320 px untuk navigasi, checkout, dan dialog. Gunakan 768 px untuk mengecek peralihan kalender, dashboard dan tabel.
- Siapkan frame varian untuk status penting. Hubungkan prototipe dari venue ke checkout dan bukti, dari kalender ke booking manual, dari paket pemain ke perpanjangan, serta dari pengaturan Pro ke penautan QR dan kuota.
- Pakai nama venue, foto, transaksi, dan pengguna contoh yang konsisten. Tampilkan QR placeholder untuk desain alur. Gunakan teks komponen yang bisa dibaca dan diedit.
- Pada setiap kelompok, dahulukan contoh layar lengkap, lalu gunakan ulang komponen untuk layar berikutnya. Pertahankan fitur dan keadaan yang tercantum bila pengerjaan perlu dibagi menjadi beberapa sesi Stitch.

## Identitas visual

Arah visualnya cerah, energik, sejuk, dan profesional. Gunakan foto lapangan untuk memberi konteks olahraga, bidang terang untuk ruang baca, dan aksen warna yang membantu orang menemukan tindakan. Pakai kombinasi judul kuat, ruang putih, ikon garis sederhana, serta garis lapangan yang halus di area pemasaran bila ruangnya mendukung. Untuk dashboard, utamakan kalender, tabel, dan tindakan yang dibutuhkan staf selama operasional.

### Warna

| Token | Hex | Penggunaan |
| --- | --- | --- |
| Kanvas | `#F5FAFC` | Latar area publik dan dashboard. |
| Permukaan | `#FFFFFF` | Kartu, kalender, form, dan dialog. |
| Teks utama | `#10243A` | Judul, isi, dan angka penting. |
| Teks sekunder | `#465B70` | Metadata, label sekunder dan isi ringan. |
| Teal utama | `#00766A` | Tombol primer dengan teks putih. |
| Teal hover | `#005B52` | Interaksi pada tombol primer, teks putih. |
| Mint | `#2FE0B6` | Aksen brand, sorotan ilustrasi dan panel promosi dengan teks utama. |
| Lime | `#D8F561` | Aksen olahraga dan penanda visual ringan dengan teks utama. |
| Cobalt | `#245BCC` | Tautan, fokus, dan kontrol navigasi terpilih. |
| Garis halus | `#D6E1EB` | Pemisah dan batas visual pada kartu atau tabel. |
| Batas kontrol | `#71869A` | Garis input dan kontrol yang perlu terlihat jelas. |

| Status | Latar | Teks | Label contoh |
| --- | --- | --- | --- |
| Berhasil | `#E0F7EC` | `#106445` | Terkonfirmasi, lunas, aktif, tersambung. |
| Menunggu | `#FFF1D5` | `#7B4600` | Menunggu bayar, perlu tindak lanjut, kuota hampir habis. |
| Galat | `#FCE7EC` | `#9D2540` | Gagal, kedaluwarsa, terputus. |
| Informasi | `#E7F0FF` | `#204C9C` | Dijadwalkan, hasil verifikasi, pemberitahuan. |
| Netral | `#EDF2F7` | `#465B70` | Penuh, diblokir, dijeda, atau tidak aktif. |

Tombol teal memakai teks putih. Aksen mint atau lime memakai teks gelap. Label status menyertakan kata yang jelas dan ikon bila membantu. Beri slot terpilih garis fokus dan tanda centang. Beri slot penuh atau diblokir label dan perlakuan visual yang berbeda. Pakai tingkat kontras WCAG AA. Pastikan fokus keyboard terlihat pada kanvas, kartu, dan dialog.

### Tipografi dan komponen

- **Inter** untuk seluruh antarmuka. Gunakan bobot 400 untuk isi, 500 untuk label, 600 untuk tombol dan subjudul, 700 untuk judul serta angka utama. Gunakan angka tabular untuk jam, harga, kode booking jika berupa angka, saldo, dan tabel.
- Hero desktop 48–56 px, hero seluler 32–36 px. Judul dashboard 26–32 px, judul bagian 20–24 px, isi 16 px, tabel 14–15 px, dan metadata 13–14 px. Gunakan sentence case serta tinggi baris yang memberi ruang baca.
- Desktop memakai grid 12 kolom untuk halaman publik dan sidebar yang bisa diciutkan untuk dashboard. Konten pemasaran dibatasi sekitar 1200 px. Pakai ritme jarak kelipatan 4/8 px, kartu radius 12–16 px dan input/tombol 8–10 px. Hindari dekorasi yang menyamarkan batas elemen.
- Buat komponen yang dapat dipakai ulang untuk tombol, input, nominal rupiah, pilih tanggal, slot, filter, tabel, kartu lapangan, kartu paket, ringkasan harga, label status, dialog, side panel, toast, skeleton, dan keadaan kosong.
- Aksi utama punya tinggi minimal 44 px di seluler. Tampilkan ringkasan checkout dan tombol lanjut yang mudah dijangkau. Kalender seluler menggunakan daftar harian per lapangan. Tabel admin beralih ke kartu ringkas atau daftar yang dapat dibuka untuk detail. Dialog panjang berubah menjadi halaman atau bottom sheet yang dapat digulir.
- Pakai bingkai fokus yang jelas dan label bidang permanen. Tautan mempunyai penanda selain warna. Pertahankan tata letak ketika proses memuat. Untuk pembatalan, refund, dan putus koneksi, tampilkan ringkasan konsekuensi serta aksi konfirmasi spesifik.

## Aturan isi dan contoh

- **Langganan venue** bernama Basic dan Pro dengan harga per venue. Basic Rp150.000/bulan atau Rp1.530.000/tahun, hemat Rp270.000. Pro Rp275.000/bulan atau Rp2.805.000/tahun, hemat Rp495.000. Tahunan dibayar di muka dengan diskon 15%. Seluruh lapangan di venue tercakup.
- Basic memiliki halaman venue, katalog, kalender, booking, pembayaran, dashboard, paket member, laporan, dan pengingat manual. Pro menambahkan WhatsApp Web otomatis, kuota, riwayat pengiriman, dan pelacakan perpanjangan.
- **Paket member** dibeli pemain dari venue. Gunakan contoh **Paket 10 Jam**, Rp1.200.000, berlaku 30 hari, dengan syarat lapangan dan jam yang dijelaskan di kartu. Tampilkan tab **Paket saya** pada area pemain dan **Langganan venue** di area admin.
- Gunakan venue contoh **Rally Padel Kemang**, **Court 1 · Indoor** dan **Court 2 · Outdoor**. Contoh slot pukul 17.00–18.00 WIB seharga Rp220.000. Jika contoh DP 30%, tampilkan DP Rp66.000 dan sisa Rp154.000.
- Booking online bisa memiliki hold 15 menit. Status contoh mencakup menunggu pembayaran, terkonfirmasi, selesai, kedaluwarsa, dibatalkan dan no-show. Gunakan label pembayaran terpisah seperti belum lunas, DP diterima, lunas, gagal, perlu tindak lanjut, dan dikembalikan.
- Pengingat Pro dikirim H−7 dan H−1 pukul 10.00 waktu lokal venue, maksimal dua kali per periode paket, dengan kuota 100 percobaan otomatis per venue per bulan kalender. Tampilkan sisa kuota, reset pada tanggal 1, dan persetujuan per venue. Status daftar mencakup antre, dicoba, terkirim, gagal, dan dilewati.

## Grup 1 — Publik, onboarding dan checkout

Shell publik memakai logo SuperPadel, navigasi ringkas, opsi masuk, dan tombol daftar venue pada landing produk. Halaman venue berfokus pada ketersediaan dan kontak venue. Checkout memakai shell yang ringkas dengan link kembali yang jelas.

| ID dan rute | Rancangan layar, tindakan, dan varian |
| --- | --- |
| **P01 · Landing SuperPadel** `/`, `/#harga` | Hero dengan manfaat booking dan kalender satu pintu. Aksi **Daftarkan venue** dan **Lihat harga**. Tunjukkan cara kerja singkat untuk pengelola, contoh tampilan jadwal, perbandingan fitur Basic/Pro, pilihan bulanan/tahunan, total terutang, dan nilai penghematan. Buat varian harga tahunan aktif dan tampilan CTA seluler. |
| **P02 · Landing venue** `/venue/[slug]` | Foto, nama, lokasi dan peta, jumlah lapangan aktif, fasilitas, jam buka, aturan bermain, kontak WA. Kartu lapangan dengan tipe/foto, jadwal pilihan hari dan pintasan paket. Aksi **Cek jadwal** terlihat di awal. Buat varian venue belum menerima booking. |
| **P03 · Jadwal dan katalog slot** `/venue/[slug]/jadwal` | Tanggal mudah diganti, filter tipe lapangan, jam dan durasi. Desktop menampilkan slot per lapangan dalam grid, seluler memakai kartu lapangan dan daftar jam. Tiap slot memuat jam mulai/selesai, durasi, harga, dan status. Ringkasan pilihan + **Lanjut booking**. Buat varian terpilih, penuh, sedang ditahan/tidak tersedia, jadwal tutup, slot berubah, dan daftar slot alternatif. Informasi pelanggan hanya ada di area berizin. |
| **P04 · Katalog paket member** `/venue/[slug]/paket` | Kartu paket dengan harga, kuota jam, masa aktif, aturan jadwal/lapangan, serta **Beli paket** atau **Perpanjang**. Detail aturan dalam panel atau dialog. Buat varian belum ada paket, paket tidak tersedia, dan paket aktif yang bisa diperpanjang. |
| **P05 · Masuk** `/masuk` | Form email, tombol **Lanjut dengan email**, konteks kembali ke booking atau undangan, dan tautan bantuan. Keadaan email tidak valid, sedang dikirim, dan gagal kirim. Jika datang dari katalog, pertahankan venue dan pilihan slot. |
| **P06 · Verifikasi email** `/verifikasi` | Tunjukkan email tujuan, instruksi kode atau tautan sesuai metode masuk, ganti alamat, dan kirim ulang dengan feedback. Buat varian sukses, kode/link kedaluwarsa, belum menerima email, dan undangan staf diterima. |
| **P07 · Checkout** `/checkout/[draftId]` | Ringkasan venue, lapangan, waktu, durasi, tarif, aturan, biaya, total, DP dan sisa bila ada. Kelompok pilihan bayar penuh, DP, kredit paket, atau bayar di venue sesuai opsi aktif. Tampilkan kredit yang dipakai dan sisa, persetujuan kebijakan, lalu aksi **Lanjut bayar** atau **Konfirmasi booking**. Buat varian pemesanan sewa, pembelian/perpanjangan paket, dan invoice langganan venue. Varian harga berubah memerlukan persetujuan ulang. |
| **P08 · Pembayaran dan hasil** `/checkout/[draftId]/status` | Untuk QRIS, tampilkan QR contoh, nominal, tenggat hold dan status verifikasi. Untuk transfer paket/invoice, tampilkan rekening, nominal, referensi, dan menunggu verifikasi. Buat frame bayar di venue, DP terbayar, lunas/booking terkonfirmasi, gagal, hold habis, dan dana perlu tindak lanjut. Pada sukses, tampilkan kode booking, jadwal, saldo pelunasan, akses bukti, dan **Lihat booking**. Pada hold habis, tampilkan **Pilih jadwal lain**. |
| **P09 · Daftarkan venue** `/daftar-venue` | Form bertahap dengan identitas pemilik, nama venue, lokasi, zona waktu, serta pilih paket/siklus. Pertahankan data saat mundur. Tampilkan ringkasan paket, pembayaran invoice, panduan tambah lapangan, dan keadaan setup belum selesai. |
| **P10 · Galat dan akses** | Layout 404 dengan kembali ke venue/beranda, akses ditolak dengan pindah akun atau venue, gangguan sementara dengan **Coba lagi**, serta sesi habis dengan masuk ulang. Simpan konteks bila bisa dipulihkan. |

## Grup 2 — Dashboard pemain

Gunakan navigasi **Booking**, **Paket**, dan **Profil**. Akses preferensi pengingat dari profil. Tampilkan nama venue pada setiap booking atau paket karena satu akun dipakai di beberapa venue. Pada seluler, jaga navigasi utama tetap terjangkau tanpa menutupi tindakan checkout.

| ID dan rute | Rancangan layar, tindakan, dan varian |
| --- | --- |
| **R01 · Booking saya** `/akun/booking` | Tab mendatang dan riwayat, filter venue/status, serta kartu berisi jadwal, lapangan, kode, status booking dan pembayaran. Aksi lihat detail dan lanjut bayar jika relevan. Buat varian daftar kosong dan pemesanan tertunda. |
| **R02 · Detail booking** `/akun/booking/[id]` | Kode, venue dan peta, tanggal/jam, lapangan, status, rincian DP/sisa, riwayat pembayaran, aturan, unduh bukti, dan kontak venue. Buat panel reschedule dengan harga selisih dan slot pengganti, panel pembatalan dengan estimasi refund, serta status perubahan diajukan/selesai, booking dibatalkan dan refund tertunda/selesai. |
| **R03 · Paket saya** `/akun/paket` | Kartu per venue dengan badge status, saldo jam, masa aktif, perpanjangan yang sudah dibeli dan tanggal mulai. Tab aktif dan riwayat. Aksi **Pakai paket**, **Beli paket**, atau **Perpanjang** sesuai keadaan. Buat varian belum punya paket dan paket hampir berakhir. |
| **R04 · Detail paket dan perpanjangan** `/akun/paket/[id]` | Saldo jam/menit yang tersedia, aturan pemakaian, periode aktif/berikutnya, riwayat kredit dan transaksi. Aksi perpanjang menuju checkout. Buat varian saldo habis, paket kedaluwarsa, pembelian diverifikasi, dan saldo tidak cukup untuk slot pilihan. |
| **R05 · Profil** `/akun/profil` | Nama, email terverifikasi, nomor WhatsApp, simpan perubahan dan pintasan pengingat. Saat nomor berubah, tampilkan permintaan untuk verifikasi ulang sebelum pengingat aktif. |
| **R06 · Pengingat WhatsApp** `/akun/pengingat` | Daftar opt-in per venue dengan status berbeda. Tampilkan cara menyalin atau membuka chat untuk mengirim kode verifikasi, status menunggu dan aktif, serta **Berhenti menerima pengingat**. Buat varian kode kedaluwarsa, penerimaan dihentikan, dan koneksi venue belum tersedia. |

## Grup 3 — Dashboard venue

Desktop memakai sidebar berkelompok **Operasional**, **Member & laporan**, dan **Pengaturan**. Seluler memakai menu ringkas dengan kalender mudah diakses. Header menampilkan venue aktif dan pemilih venue jika pengguna berhak pada beberapa venue. Staf melihat operasional yang diizinkan. Pemilik melihat konfigurasi, langganan, dan pengaturan Pro.

| ID dan rute | Rancangan layar, tindakan, dan varian |
| --- | --- |
| **V01 · Ringkasan venue** `/admin/[venueSlug]` | Tampilkan booking hari ini, okupansi per lapangan, pembayaran tertunda, pemasukan diterima, saldo pelunasan, dan member yang mendekati kedaluwarsa. Sediakan **Buka kalender** dan **Booking manual**. Buat varian venue baru dengan petunjuk menyiapkan lapangan, serta langganan kedaluwarsa. |
| **V02 · Kalender** `/admin/[venueSlug]/kalender` | Hari dan minggu, lajur lapangan, jam bisnis, legenda status dan sumber web/WA/telepon/walk-in. Gunakan label untuk hold, booking terkonfirmasi, dan blok. Sediakan filter waktu dan kontrol pindah tanggal yang dapat digunakan dengan keyboard. Buat panel **Booking manual** dengan pelanggan, slot, harga, metode/DP dan sumber, serta panel **Blokir slot** dengan alasan. Tunjukkan varian konflik slot dan hari tanpa booking. |
| **V03 · Reservasi** `/admin/[venueSlug]/booking` | Cari kode/nama/nomor. Filter tanggal, lapangan, sumber, status booking/pembayaran. Tabel menampilkan jadwal, pelanggan, lapangan, total, status dan aksi. Buat tampilan seluler dengan detail yang dapat dibuka, filter kosong, dan hasil tidak ditemukan. |
| **V04 · Detail reservasi** `/admin/[venueSlug]/booking/[id]` | Ringkasan jadwal, pelanggan, sumber, status, kebijakan, lini masa, dan transaksi. Panel catat DP/pelunasan, reschedule dan selisih, pembatalan, no-show, serta refund dengan nominal dan alasan. Buat varian tindakan tidak diizinkan, pembayaran ganda terdeteksi, dan rekonsiliasi diperlukan. |
| **V05 · Lapangan** `/admin/[venueSlug]/lapangan` | Daftar status lapangan, foto, tipe, jam operasional, durasi booking, dan jeda minimum. Form tambah/edit dan konfirmasi nonaktifkan yang menjelaskan dampaknya pada jadwal mendatang. Buat varian belum ada lapangan. |
| **V06 · Tarif** `/admin/[venueSlug]/tarif` | Tarif dasar, peak/off-peak, hari kerja/akhir pekan, dan pengecualian tanggal. Form lapangan, hari, rentang jam, tarif, prioritas dan pratinjau harga. Tunjukkan pesan aturan bertumpuk dan bahwa perubahan berlaku untuk booking baru. |
| **V07 · Katalog paket** `/admin/[venueSlug]/paket` | Daftar paket aktif/nonaktif dengan kuota jam, masa aktif, harga, syarat slot, dan jumlah member. Form buat/edit dengan pratinjau kartu serta konfirmasi nonaktifkan produk. |
| **V08 · Daftar member** `/admin/[venueSlug]/member` | Pencarian, filter paket dan kedaluwarsa, saldo, masa aktif, opt-in, dan status perpanjangan. Aksi detail dan kontak WA manual sesuai persetujuan. Buat keadaan daftar pengingat saat otomatisasi dijeda atau kuota habis. |
| **V09 · Detail member** `/admin/[venueSlug]/member/[id]` | Identitas, paket, status persetujuan, saldo, tanggal akhir, ledger, dan pembelian tertunda. Sediakan verifikasi transfer, penyesuaian saldo dengan alasan, dan riwayat pengingat yang bisa diakses sesuai paket dan peran. |
| **V10 · Laporan** `/admin/[venueSlug]/laporan` | Filter periode, lapangan, dan tipe transaksi. Tampilkan okupansi, nilai booking, pemasukan diterima, DP/pelunasan tertunda, refund dan penjualan paket dalam kartu/tabel dengan definisi ringkas. Pakai chart hanya bila membantu membaca tren. Sediakan **Ekspor CSV**, status kosong, dan proses ekspor. |
| **V11 · Pengaturan venue** `/admin/[venueSlug]/pengaturan` | Profil publik, foto, lokasi, peta, fasilitas, jam buka, kebijakan DP/pembatalan/reschedule/refund, kontak, dan pratinjau halaman publik. Buat keadaan data belum dipublikasikan, kesalahan input dan tersimpan. |
| **V12 · Staf dan undangan** `/admin/[venueSlug]/staf` | Daftar staf, peran, status undangan, dan aksi undang, kirim ulang, ubah akses atau cabut akses. Tampilkan email, penjelasan singkat cakupan peran, dan dialog konfirmasi perubahan. |
| **V13 · Pembayaran venue** `/admin/[venueSlug]/pembayaran` | Pengaturan pembayaran di venue, DP, rekening transfer, status QRIS, dan daftar transaksi. Filter status dan jenis transaksi. Buat keadaan verifikasi transfer, detail referensi, refund, dan penanganan pembayaran terlambat. Akses kredensial provider terlihat sebagai status konfigurasi. |
| **V14 · Langganan venue** `/admin/[venueSlug]/langganan` | Paket dan siklus aktif, tanggal akhir, invoice, riwayat, harga upgrade proporsional, serta tindakan perpanjang, upgrade, downgrade, ubah siklus atau akhiri. Buat keadaan invoice menunggu transfer, gagal, jadwal perubahan tersimpan, kedaluwarsa, dan aktif. |
| **V15 · WhatsApp Pro** `/admin/[venueSlug]/whatsapp` | Status nomor, QR penautan, tombol jeda/lanjut/putus, kuota terpakai dan sisa, reset, jadwal H−7/H−1, filter dan riwayat untuk upaya kirim, serta jumlah perpanjangan dari tautan pengingat. Buat varian Basic dengan **Lihat Pro**, worker belum tersedia, menunggu scan, tersambung, dijeda, putus, kuota habis, hasil belum diketahui, dan panel panduan kirim manual. |

## Grup 4 — Dashboard admin platform

Gunakan sidebar dengan **Venue**, **Rekonsiliasi**, dan **Audit**. Tampilkan konteks venue pada setiap tindakan admin. Untuk data sensitif, tunjukkan hanya informasi yang diperlukan agar admin dapat mengenali dan menyelesaikan kasus.

| ID dan rute | Rancangan layar, tindakan, dan varian |
| --- | --- |
| **O01 · Daftar venue** `/platform/venue` | Tabel/filter venue, paket, status langganan, onboarding, dan kasus yang perlu ditangani. Aksi ke detail venue. Buat varian tidak ada hasil serta penyaringan langganan kedaluwarsa. |
| **O02 · Detail venue** `/platform/venue/[id]` | Identitas venue, kontak pemilik yang diizinkan, paket dan invoice, timeline perubahan, serta kasus aktif. Buat panel verifikasi invoice atau penyesuaian status dengan alasan dan konfirmasi audit. |
| **O03 · Rekonsiliasi** `/platform/rekonsiliasi` | Daftar kasus berdasarkan venue, jenis order dan status. Detail menampilkan referensi, jumlah, tenggat, catatan, status booking dan pembayaran, serta tindakan pencocokan/refund yang diizinkan. Sediakan keadaan belum ada kasus dan sudah diselesaikan. |
| **O04 · Audit** `/platform/audit` | Filter tanggal, venue, pelaku, dan jenis perubahan. Tampilkan waktu, aksi, objek, alasan, dan hasil. Panel detail menjelaskan perubahan nilai yang relevan. Buat keadaan hasil kosong dan akses terbatas. |

## Keadaan lintas layar dan prototipe

- Tunjukkan loading, kosong, gagal, berhasil, akses terbatas, dan offline/gangguan pada fitur yang relevan. Untuk konflik slot, pertahankan filter dan arahkan ke slot alternatif. Saat pembayaran dicoba ulang, tampilkan status dan referensi transaksi yang sama.
- Prototipe pemain mengikuti P02 → P03 → P05/P06 bila perlu → P07 → P08 → R02. Prototipe paket mengikuti R03/R04 → P07/P08 → R04. Buat jalur pulang dari keadaan gagal dengan tindakan yang jelas.
- Prototipe staf mengikuti V02 → panel booking manual → V04 → catat pembayaran → V02. Prototipe pemilik mengikuti V14 → P07/P08 → V15 → hubungkan QR → lihat kuota/riwayat. Prototipe platform mengikuti O01 → O02 → O03/O04.
- Sebelum handoff, cek setiap frame menampilkan satu tindakan utama yang sesuai konteks. Periksa kesesuaian harga, urutan alur, status booking dan pembayaran, desain seluler, keterbacaan fokus, serta label pada kartu, tabel, filter dan dialog.
