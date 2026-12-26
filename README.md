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

Salin `.env.example` ke `.env` jika belum ada. Isi URL proyek dan publishable key dari dashboard Supabase, lalu jalankan ulang Next.js. Aktifkan konfirmasi email di konfigurasi Auth untuk alur login pemain. Simpan kredensial privat di variabel server tanpa awalan `NEXT_PUBLIC_`.

Proxy Next.js menangani penyegaran cookie pada area privat. Prosedur tRPC yang memerlukan login memakai `protectedProcedure` untuk memverifikasi akun dan email. Otorisasi venue dan data tetap diterapkan di use case masing-masing saat fitur ditambahkan.
