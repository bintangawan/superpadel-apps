# Implementasi SuperPadel

Urutan pekerjaan mengikuti PRD bagian 2, 4 dan 8.

1. Versikan migrasi dan konfigurasi Drizzle yang sudah diterapkan. Cek riwayat SQL dan isolasi schema app.
2. Ganti OTP contoh dengan Supabase Auth, verifikasi identitas di server dan batasi akses pemain, staf dan platform.
3. Tambahkan kebijakan venue, ketersediaan publik, checkout atomik, riwayat dan operasi kalender melalui tRPC.
4. Hubungkan jadwal, checkout, akun dan kalender. Verifikasi build, rute, akses anonim, bentrok transaksi, dan pengulangan permintaan.

Lihat [kontrak API](api-docs/README.md) dan [alur UI](ui-docs/README.md). Tahap ini fokus pada reservasi sewa. QRIS, pengiriman WhatsApp dan penagihan SaaS membutuhkan integrasi lanjutan.

## Hasil verifikasi 28 Desember 2026

- TypeScript, Biome, Drizzle Kit dan production build berhasil. Mesin uji menggunakan Node 26.12.1. Target proyek tetap Node 24.
- PostgreSQL lokal lulus tiga kelompok uji, termasuk dua permintaan serentak, harga berubah, kepemilikan, kedaluwarsa hold, rollback, DP, pelunasan dan lepas blokir.
- Playwright berhasil memuat 37 rute dengan PostgreSQL lokal dan simulator Auth. Alur pemain dari pilihan slot sampai pembatalan dan logout, serta booking manual staf sampai lunas, berhasil.
- Postman lulus 5 dari 5 pemeriksaan ke Next.js dev dengan Supabase asli. Endpoint pengaturan Supabase mengonfirmasi provider email aktif. Pengiriman OTP nyata dan hak akses akun nyata masih memerlukan verifikasi terpisah.
