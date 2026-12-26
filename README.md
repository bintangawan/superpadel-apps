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
