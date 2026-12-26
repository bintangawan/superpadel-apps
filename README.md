# SuperPadel

Fondasi web app booking dan pengelolaan venue padel menggunakan Next.js App Router, TypeScript, dan Tailwind CSS. Lihat [PRD](./PRD.md) dan [brief desain](./STITCH.md).

## Jalankan lokal

Gunakan Node.js 24 dan npm.

```sh
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000). Gunakan `npm run lint`, `npm run typecheck`, dan `npm run build` untuk verifikasi.

## API

Route handler tRPC tersedia di `/api/trpc`. Cek endpoint publik `/api/trpc/health` untuk memastikan server merespons.

## Supabase Auth

Salin `.env.example` ke `.env` jika belum ada. Isi URL proyek dan publishable key dari dashboard Supabase, lalu jalankan ulang server dev. Untuk deployment, isi variabel publik sebelum menjalankan `npm run build`. Aktifkan konfirmasi email di konfigurasi Auth untuk alur login pemain. Simpan kredensial privat di variabel server tanpa awalan `NEXT_PUBLIC_`.

Proxy Next.js menangani penyegaran cookie pada area privat. Prosedur tRPC yang memerlukan login memakai `protectedProcedure` untuk memverifikasi akun dan email. Otorisasi venue dan data tetap diterapkan di use case masing-masing saat fitur ditambahkan.

## Database

- `DATABASE_URL` memakai **transaction pooler** Supabase untuk runtime. Drizzle mengakses PostgreSQL melalui Postgres.js dengan prepared statements dimatikan.
- `DATABASE_MIGRATION_URL` memakai koneksi **direct** atau **session pooler** Supabase untuk migrasi. Pakai role migrasi terpisah dan simpan kedua URL di sisi server.
- Schema `app` berisi data aplikasi. Biarkan schema ini di luar daftar exposed schemas Supabase Data API.
- Halaman awal dan endpoint health dapat dijalankan dengan `.env` kosong. Operasi database dan Auth yang nyata memerlukan konfigurasi Supabase.

```sh
npm run db:generate   # buat migrasi dari perubahan schema Drizzle
npm run db:check      # periksa riwayat migrasi
npm run db:migrate    # terapkan migrasi ke database yang dikonfigurasi
```

## Pratinjau UI

Buka `/masuk` lalu pilih **Pratinjau dashboard** untuk melihat area pemain, venue, atau platform. Contoh venue publik tersedia di `/venue/rally-padel-kemang`. Kode verifikasi demo adalah `123456`.

Booking dan profil demo tersimpan di browser. Pembayaran, pengingat, dan pengaturan yang ditampilkan menggunakan data contoh. Gunakan proses aplikasi terpisah untuk menghubungkan fitur UI ke backend.
