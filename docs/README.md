# Implementasi SuperPadel

Urutan pekerjaan mengikuti PRD bagian 2, 4 dan 8.

1. Versikan migrasi dan konfigurasi Drizzle yang sudah diterapkan. Cek riwayat SQL dan isolasi schema app.
2. Ganti OTP contoh dengan Supabase Auth, verifikasi identitas di server dan batasi akses pemain, staf dan platform.
3. Tambahkan kebijakan venue, ketersediaan publik, checkout atomik, riwayat dan operasi kalender melalui tRPC.
4. Hubungkan jadwal, checkout, akun dan kalender. Verifikasi build, rute, akses anonim, bentrok transaksi, dan pengulangan permintaan.

Lihat [kontrak API](api-docs/README.md) dan [alur UI](ui-docs/README.md). Tahap ini fokus pada reservasi sewa. QRIS, pengiriman WhatsApp dan penagihan SaaS membutuhkan integrasi lanjutan.
