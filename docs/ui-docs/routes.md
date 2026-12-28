# Peta halaman dan akses

Daftar ini mengikuti 39 berkas `page.tsx` dalam [App Router](../../src/app). Nama dalam kurung siku merupakan parameter URL. Kolom terakhir menunjukkan sumber utama atau aksi yang tersedia. Lihat [kontrak API](../api-docs/README.md) untuk metode, input dan batas akses.

**Pemain** berarti akun dengan email terverifikasi. **Tim** mencakup staf dan pemilik venue yang bersangkutan. **Platform** memerlukan hak admin platform. Peran platform tidak otomatis memberi keanggotaan tim venue. Halaman checkout memeriksa identitas, lalu server memeriksa hak atas transaksi.

| Rute | Akses | Tugas | Sumber atau aksi |
| --- | --- | --- | --- |
| `/` | Publik | Pencarian, slot hari ini dan harga langganan | `catalog.directory`, `publicVenue.availability` |
| `/venue` | Publik | Filter nama dan alamat | `catalog.directory` |
| `/venue/[slug]` | Publik | Profil, fasilitas, aturan dan lapangan | `publicVenue.availability` |
| `/venue/[slug]/jadwal` | Publik | Filter jam, tipe, tanggal dan durasi | `publicVenue.availability` |
| `/venue/[slug]/paket` | Publik | Produk keanggotaan aktif | `catalog.packages` |
| `/daftar` | Publik | Buat akun pemain dan lanjutkan verifikasi | Server Action registerPlayer, Supabase signUp |
| `/masuk` | Publik | Masuk dengan kata sandi atau kode email | Supabase signInWithPassword, signInWithOtp |
| `/verifikasi` | Publik | Konfirmasi kode dan lanjutkan tujuan | Supabase verifyOtp |
| `/akses` | Publik | Sesi berakhir atau akses ditolak | Halaman informasi |
| `/daftar-venue` | Pemain | Buat draf venue, kepemilikan dan invoice | `commerce.register` |
| `/checkout/[draftId]` | Pemain atau pemilik | Sewa, beli paket atau perpanjang langganan | `booking.eligible`, `booking.createCheckout`, `commerce.buy`, `commerce.subscribe` |
| `/checkout/[draftId]/status` | Pihak terkait | Bukti sewa atau status invoice | `booking.detail`, `commerce.order` |
| `/akun` | Pemain | Alihkan ke daftar booking | Redirect |
| `/akun/booking` | Pemain | Booking mendatang dan riwayat | `booking.getMine` |
| `/akun/booking/[id]` | Pemain | Bukti, pindah jadwal atau batalkan | `booking.detail`, `booking.reschedule`, `booking.cancel` |
| `/akun/paket` | Pemain | Periode dan saldo paket | `community.mine` |
| `/akun/paket/[id]` | Pemain | Mutasi kredit periode terpilih | `community.mine`, `community.ledger` |
| `/akun/profil` | Pemain | Profil, akses venue dan undangan | `community.me`, `community.save`, `community.accept` |
| `/akun/pengingat` | Pemain | Kelola persetujuan per venue | `community.preferences`, `community.consent` |
| `/admin/[venueSlug]` | Tim | Booking, pemasukan, sisa tagihan dan okupansi | `venueCalendar.list`, `venueCalendar.schedule` |
| `/admin/[venueSlug]/kalender` | Tim | Jadwal, blok dan booking manual | `venueCalendar.schedule`, `venueCalendar.blocks`, `venueCalendar.block`, `venueCalendar.unblock`, `venueCalendar.createManualBooking` |
| `/admin/[venueSlug]/booking` | Tim | Cari reservasi venue | `venueCalendar.list` |
| `/admin/[venueSlug]/booking/[id]` | Tim | Pembayaran, status dan pindah slot | `venueCalendar.list`, `venueCalendar.update`, `venueCalendar.reschedule` |
| `/admin/[venueSlug]/member` | Tim | Cari anggota dan periode paket | `community.members` |
| `/admin/[venueSlug]/member/[id]` | Tim | Saldo, koreksi beralasan dan draf pengingat | `community.members`, `community.adjust` |
| `/admin/[venueSlug]/lapangan` | Pemilik | Lapangan dan jam operasional | `catalog.inventory`, `catalog.court` |
| `/admin/[venueSlug]/tarif` | Pemilik | Atur dan hapus aturan harga | `catalog.inventory`, `catalog.rate`, `catalog.removeRate` |
| `/admin/[venueSlug]/paket` | Pemilik | Kelola produk dan masa berlaku | `catalog.inventory`, `catalog.product` |
| `/admin/[venueSlug]/pembayaran` | Pemilik | Riwayat dana dan aktivasi paket | `management.payments`, `commerce.confirmMembership` |
| `/admin/[venueSlug]/laporan` | Pemilik | Filter periode, durasi, rekap dan CSV | `management.report` |
| `/admin/[venueSlug]/pengaturan` | Pemilik | Profil, publikasi dan metode bayar | `catalog.inventory`, `catalog.settings` |
| `/admin/[venueSlug]/staf` | Pemilik | Undang staf dan cabut akses | `community.team`, `community.invite`, `community.revoke` |
| `/admin/[venueSlug]/langganan` | Pemilik | Periode SaaS, invoice dan akses perpanjangan | `commerce.billing` |
| `/admin/[venueSlug]/whatsapp` | Pemilik | Status koneksi, kuota dan percobaan | `management.whatsapp`, `management.pause` |
| `/platform` | Platform | Alihkan ke daftar venue | Redirect |
| `/platform/venue` | Platform | Cari venue dan lihat ringkasan | `management.venues` |
| `/platform/venue/[id]` | Platform | Periksa venue dan ubah status | `management.venues`, `management.changeStatus` |
| `/platform/rekonsiliasi` | Platform | Verifikasi invoice, kasus dan instruksi transfer | `management.reconciliation`, `management.resolve`, `management.instructions`, `management.configure`, `commerce.confirmInvoice` |
| `/platform/audit` | Platform | Riwayat aksi administratif | `management.audit` |

## Menelusuri alur antarhalaman

- **Sewa** — beranda meneruskan `tanggal` dan `durasi` ke jadwal venue. Pilih slot lalu lanjut ke `/checkout/sewa`. Selesai checkout, status dibuka dengan parameter `booking`.
- **Paket pemain** — pilih produk di halaman paket venue. Checkout `paket` memakai parameter `venue` dan `produk`. Pemilik memeriksa transfer di halaman pembayaran sebelum kredit aktif.
- **Langganan venue** — pendaftaran atau checkout `langganan` menghasilkan invoice. Admin platform melakukan verifikasi di rekonsiliasi. Status paket dan langganan memakai parameter `order`.
- **Undangan** — pemilik membuat tautan pada halaman staf. Penerima masuk dengan email yang diundang dan menerima lewat profil. Tautan berlaku sekali selama 48 jam. Jangan menyertakan token dalam laporan masalah atau tangkapan layar.
