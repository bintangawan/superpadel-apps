# SuperPadel

Aplikasi reservasi dan pengelolaan venue padel dengan Next.js App Router, TypeScript, Tailwind CSS, tRPC, Supabase Auth dan PostgreSQL melalui Drizzle.

**Mode pilot.** Pembayaran dilakukan di venue, melalui transfer yang diperiksa manual, atau dengan kredit paket yang memenuhi syarat. QRIS, refund otomatis, pengiriman email konfirmasi dan worker WhatsApp belum aktif.

Mulai dari [indeks dokumentasi](docs/README.md), [setup dan migrasi](docs/operations.md), [peta halaman](docs/ui-docs/routes.md) atau [referensi API](docs/api-docs/README.md). Target produk ada di [PRD](PRD.md) dan [brief desain](STITCH.md).

## Jalankan lokal

Gunakan Node.js 24 dan npm. Siapkan konfigurasi Supabase di bawah untuk login dan data venue.

```sh
npm ci
npm run dev
```

Buka [localhost:3000](http://localhost:3000). Gunakan `npm run lint`, `npm run typecheck`, dan `npm run build` untuk verifikasi.

## API

Route handler tRPC tersedia di `/api/trpc`. Cek endpoint publik `/api/trpc/health` untuk memastikan server merespons.

## Supabase Auth

Domain deployment belum diperlukan. Browser memanggil `/api/trpc` pada origin yang sama. Untuk pengembangan, atur **Authentication → URL Configuration → Site URL** ke `http://localhost:3000`. Saat rilis, gunakan URL HTTPS produksi dan daftarkan redirect yang benar-benar digunakan. Lihat [panduan redirect](https://supabase.com/docs/guides/auth/redirect-urls).

| Field di `.env` | Sumber di dashboard Supabase | Pemakaian |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Connect → Project URL | Client dan SSR |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Settings → API Keys → Publishable key (`sb_publishable_...`) | Client dan SSR |
| `DATABASE_URL` | Connect → Transaction pooler, 6543 | Server Next.js |
| `DATABASE_MIGRATION_URL` | Connect → Direct connection, atau Session pooler untuk jaringan IPv4, 5432 | Lokal atau CI migrasi |

Gunakan satu proyek per environment. Ikuti [petunjuk koneksi Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres), ganti placeholder password dengan password role PostgreSQL yang di-URL-encode dan gunakan SSL. Jangan masukkan secret key atau service role ke browser. Aplikasi saat ini tidak membutuhkan key admin, URL frontend tambahan, atau kredensial pembayaran dan WhatsApp.

Salin `.env.example` ke `.env` jika belum ada. Isi URL proyek dan publishable key dari dashboard Supabase, lalu jalankan ulang server dev. Untuk deployment, isi variabel publik sebelum menjalankan `npm run build`. Aktifkan konfirmasi email di konfigurasi Auth untuk alur login pemain. Simpan kredensial privat di variabel server tanpa awalan `NEXT_PUBLIC_`.

Proxy Next.js menangani penyegaran cookie pada area privat. Prosedur tRPC yang memerlukan login memakai `protectedProcedure` untuk memverifikasi akun dan email. Prosedur reservasi memeriksa pemilik booking atau keanggotaan venue pada server.

## Database

- `DATABASE_URL` memakai **transaction pooler** Supabase untuk runtime. Drizzle mengakses PostgreSQL melalui Postgres.js dengan prepared statements dimatikan.
- `DATABASE_MIGRATION_URL` memakai koneksi **direct** atau **session pooler** Supabase untuk migrasi. Pakai role migrasi terpisah dan simpan kedua URL di sisi server.
- Schema `app` berisi data aplikasi. Biarkan schema ini di luar daftar exposed schemas Supabase Data API.
- Halaman awal dan endpoint health dapat dijalankan dengan `.env` kosong. Operasi database dan Auth yang nyata memerlukan konfigurasi Supabase.

### Proyek Supabase baru

1. Gunakan proyek development terlebih dahulu. Pastikan role migrasi dapat membuat schema `app` dan `drizzle`, memiliki hak `USAGE` pada schema `auth` dan `REFERENCES` pada `auth.users(id)`. Aktifkan ekstensi `btree_gist` terlebih dahulu jika role migrasi tidak dapat membuatnya. Untuk instalasi yang sudah menjalankan 0000, gunakan pemilik schema atau role dengan hak setara.
2. Periksa target dan jalankan perintah berikut dari root proyek. `env:check` memeriksa format dan kecocokan project ref standar tanpa menghubungi server. Di CI migrasi cukup pasang `DATABASE_MIGRATION_URL`. Perintah migrasi memakai migrator Drizzle ORM dengan riwayat bawaan `drizzle.__drizzle_migrations`.

```sh
npm run env:check
npm run db:check
npm run db:migrate
```

3. Berikan role runtime `USAGE` pada schema `app` dan hak per tabel sesuai kebutuhan fitur. Contoh untuk membaca venue dan lapangan dengan role yang sudah dibuat, `GRANT USAGE ON SCHEMA app TO superpadel_runtime` dan `GRANT SELECT ON app.venues, app.courts TO superpadel_runtime`. Hindari hak DDL dan akses tulis kolom admin untuk runtime. Jangan pasang URL migrasi di deployment web.
4. Untuk perubahan model, edit `src/server/db/schema.ts`, jalankan `npm run db:generate`, tinjau SQL dan commit bersama metadata. Pertahankan FK Auth dan exclusion constraint pada migrasi kustom. Jalankan `psql -v ON_ERROR_STOP=1 -f scripts/test-integrity.sql` pada database uji yang sudah dimigrasikan dengan target psql diatur melalui PGHOST, PGUSER, PGDATABASE dan PGPORT. Tes memakai transaksi yang di-rollback.

### Batas implementasi

Migrasi 0001 membuat 30 tabel. Migrasi 0002 menghubungkan profil ke Supabase Auth dan mencegah alokasi aktif bertumpuk. Semua klaim slot harus membuat alokasi pada transaksi yang sama dengan booking. Lepas hold kedaluwarsa dengan mengisi `released_at` sebelum mengklaim slot baru. FK profil tidak otomatis membuat profil saat signup.

Migrasi 0003 menambahkan kebijakan pembayaran, perubahan jadwal, periode uji dan tipe lapangan. Jalankan `npm run db:seed` hanya untuk venue contoh pada proyek pilot. tRPC melayani jadwal publik, checkout, daftar dan detail pemain, perubahan jadwal, pembatalan, kalender staf, blokir, DP dan pelunasan. Lihat [rincian API dan batas fitur](docs/api-docs/README.md).

Migrasi 0004 menambahkan katalog harga langganan dan metadata venue, lapangan, paket serta order. UI publik, pemain, venue dan platform membaca tRPC. Lihat [panduan operasional](docs/ui-docs/README.md) untuk mengundang staf, menerbitkan venue, mengaktifkan paket, dan menggunakan kredit.

## Login dan pengujian

Jalankan `npm test` dengan TEST_DATABASE_URL lokal untuk mengaktifkan uji integrasi PostgreSQL. Ikuti [panduan pengujian browser](docs/ui-docs/README.md) untuk menjalankan `npm run test:ui` dalam lingkungan terpisah.

Pemain baru dapat [mendaftar](http://localhost:3000/daftar) dengan nama, email, WhatsApp dan kata sandi. [Masuk](http://localhost:3000/masuk) mendukung kata sandi atau kode email untuk akun lama. Pendaftaran venue mandiri ditutup. Hak admin platform dan [akses pemilik venue](docs/operations.md#akses-pemilik-secara-manual) diberikan manual.

Aktifkan provider email Supabase. Sertakan `{{ .Token }}` dalam template Magic Link dan Confirm signup agar pengguna menerima kode OTP. Gunakan tab yang sama selama verifikasi. Lihat [panduan UI](docs/ui-docs/README.md) dan [kontrak API](docs/api-docs/README.md).
