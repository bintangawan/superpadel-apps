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

Domain deployment belum diperlukan. Browser memanggil `/api/trpc` pada origin yang sama. Untuk pengembangan, atur **Authentication → URL Configuration → Site URL** ke `http://localhost:3000`. Saat rilis, gunakan URL HTTPS produksi dan daftarkan redirect yang benar-benar digunakan. Lihat [panduan redirect](https://supabase.com/docs/guides/auth/redirect-urls).

| Field di `.env` | Sumber di dashboard Supabase | Pemakaian |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Connect → Project URL | Client dan SSR |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Settings → API Keys → Publishable key (`sb_publishable_...`) | Client dan SSR |
| `DATABASE_URL` | Connect → Transaction pooler, 6543 | Server Next.js |
| `DATABASE_MIGRATION_URL` | Connect → Direct connection, atau Session pooler untuk jaringan IPv4, 5432 | Lokal atau CI migrasi |

Gunakan satu proyek per environment. Ikuti [petunjuk koneksi Supabase](https://supabase.com/docs/guides/database/connecting-to-postgres), ganti placeholder password dengan password role PostgreSQL yang di-URL-encode dan gunakan SSL. Jangan masukkan secret key atau service role ke browser. Aplikasi saat ini tidak membutuhkan key admin, URL frontend tambahan, atau kredensial pembayaran dan WhatsApp.

Salin `.env.example` ke `.env` jika belum ada. Isi URL proyek dan publishable key dari dashboard Supabase, lalu jalankan ulang server dev. Untuk deployment, isi variabel publik sebelum menjalankan `npm run build`. Aktifkan konfirmasi email di konfigurasi Auth untuk alur login pemain. Simpan kredensial privat di variabel server tanpa awalan `NEXT_PUBLIC_`.

Proxy Next.js menangani penyegaran cookie pada area privat. Prosedur tRPC yang memerlukan login memakai `protectedProcedure` untuk memverifikasi akun dan email. Otorisasi venue dan data tetap diterapkan di use case masing-masing saat fitur ditambahkan.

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

Route tRPC menyuntikkan pembaca identitas Supabase ke context. Logika ketersediaan demo terpisah dari React dan bisa diuji dengan `node --test scripts/availability.test.mjs`. Hanya prosedur health yang sudah tersedia. Otorisasi per venue, transaksi booking, integrasi pembayaran, Storage, Cron dan worker masih perlu implementasi sebelum memakai data nyata.

## Pratinjau UI

Buka `/masuk` lalu pilih **Pratinjau dashboard** untuk melihat area pemain, venue, atau platform. Contoh venue publik tersedia di `/venue/rally-padel-kemang`. Kode verifikasi demo adalah `123456`.

Booking dan profil demo tersimpan di browser. Pembayaran, pengingat, dan pengaturan yang ditampilkan menggunakan data contoh. Gunakan proses aplikasi terpisah untuk menghubungkan fitur UI ke backend.
