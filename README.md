# Setia Tani

Aplikasi web untuk petani: katalog hasil tani, autentikasi pengguna, dan konten
editorial. Dibangun dengan Next.js 16 (App Router), Prisma 7, PostgreSQL, dan
Sanity sebagai CMS.

## Tech stack

| Bagian | Teknologi |
| --- | --- |
| Framework | Next.js 16 (App Router) |
| Database | PostgreSQL (Supabase, project bersama) |
| ORM | Prisma 7 + `@prisma/adapter-pg` |
| Auth | JWT (`jose`) + `bcryptjs`, session disimpan di tabel `sessions` |
| CMS | Sanity |
| Styling | Tailwind CSS 4 |

## Prasyarat

- Node.js **20.12+** (dipakai `process.loadEnvFile`)
- Akses ke project Supabase tim — **jangan bikin project sendiri**
- Git

## Setup pertama kali

```bash
# 1. Install dependency
npm install

# 2. Buat file .env dari template
#    PowerShell
Copy-Item .env.example .env
#    Git Bash / macOS / Linux
cp .env.example .env

# 3. Isi DATABASE_URL dan DIRECT_URL
#    Supabase Dashboard > project > Connect > copy connection string
#    Detailnya ada di komentar .env.example

# 4. Tes koneksi database
npm run db:check

# 5. Terapkan schema database
npm run db:generate
npm run db:deploy

# 6. Jalankan aplikasi
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

Kalau langkah 4 gagal, jangan lanjut. Baca bagian [Troubleshooting](#troubleshooting)
— pesan errornya sudah menjelaskan penyebabnya.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Jalankan server development |
| `npm run db:check` | Tes koneksi database + tampilkan status migration |
| `npm run db:generate` | Generate Prisma Client setelah schema berubah |
| `npm run db:migrate` | Buat migration baru dari perubahan `schema.prisma` (**hanya 1 orang**) |
| `npm run db:deploy` | Terapkan migration yang sudah ada ke database |
| `npm run db:studio` | Buka GUI database di browser |
| `npm run typecheck` | Cek tipe TypeScript tanpa build |
| `npm run lint` | Cek lint |

## Aturan tim untuk database

Ini bagian yang paling sering bikin error kalau dilanggar.

1. **Satu database, satu `DATABASE_URL`.** Semua orang nembak ke project
   Supabase yang sama. Jangan ada yang bikin database lokal sendiri lalu heran
   datanya beda.

2. **Hanya satu orang yang menjalankan `npm run db:migrate`.** Perintah ini
   membuat file migration dan mengubah database. Kalau dua orang jalan
   bersamaan, migration bisa bentrok.

3. **Anggota lain cukup `npm run db:deploy`.** Setelah `git pull` dan ada folder
   baru di `prisma/migrations/`, jalankan `db:deploy` (bukan `db:migrate`).

4. **Siapa pun yang mengubah `prisma/schema.prisma` wajib lapor di grup** dan
   menjalankan `npm run db:generate` setelah pull.

5. **`.env` tidak pernah di-commit.** Bagikan isinya lewat tempat privat
   (password manager / file bersama), bukan chat yang tenggelam. Kalau password
   database direset, semua orang harus update `.env` masing-masing.

6. **`JWT_SECRET` harus sama di semua environment lokal.** Kalau beda, session
   login yang dibuat satu orang tidak dikenali di mesin orang lain.

## Troubleshooting

| Gejala | Penyebab | Solusi |
| --- | --- | --- |
| `[GAGAL] Password database salah` | Password di `.env` salah, atau sudah direset orang lain | Reset di Supabase > Project Settings > Database, lalu update `.env` semua orang |
| `[GAGAL] Tidak bisa menjangkau server database` | Project Supabase free tier auto-pause setelah ~7 hari tanpa aktivitas | Buka Supabase Dashboard, restore project, coba lagi |
| `DATABASE_URL belum di-set` | Belum ada `.env`, atau variabel tidak terbaca | Copy `.env.example` jadi `.env`, jalankan `npm run db:check` |
| `Tenant or user not found` | Username pooler salah, atau project paused | Username harus `postgres.<PROJECT_REF>`, cek juga status project |
| `prisma migrate` gagal / hang di Supabase | Lewat pooler (port 6543) yang tidak mendukung prepared statement | Isi `DIRECT_URL` (port 5432), Prisma CLI otomatis memakainya |
| Error `did not initialize yet` / Prisma Client hilang | Client belum digenerate | `npm run db:generate` |
| `JWT_SECRET tidak ditemukan` | `.env` belum diisi | Tambahkan `JWT_SECRET` (generate dengan `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`) |
| Data berbeda antar anggota | Ada yang pakai database lokal | Samakan `DATABASE_URL` ke project Supabase tim |

Catatan: password database Supabase **tidak bisa dilihat lagi** setelah project
dibuat. Satu-satunya jalan kalau lupa adalah reset. Karena itu simpan di tempat
yang bisa diakses tim.

## Struktur proyek

```
app/
  layout.tsx           # root layout: html, body, font
  (site)/              # halaman publik: Navbar + Footer dipasang di layout ini
    layout.tsx
    page.tsx           # landing page (merakit section)
    dashboard/
  (auth)/              # halaman login & register (tanpa Navbar)
    layout.tsx
    login/
    register/
  studio/              # Sanity Studio
  error.tsx            # error boundary
  loading.tsx          # loading state
  not-found.tsx        # halaman 404
proxy.ts               # guard /dashboard (redirect ke /login)
components/
  sections/            # Hero, About, Products, Articles, Cta
  auth/                # LoginForm, RegisterForm
prisma/
  schema.prisma        # definisi model (User, Session, dst.)
  migrations/          # riwayat migration, ikut di-commit
sanity/                # konfigurasi & schema Sanity
scripts/
  db-check.mjs         # pengecekan koneksi database
src/
  actions/auth/        # server action login, register, logout
  lib/prisma.ts        # singleton Prisma Client
  lib/session.ts       # helper session JWT
  lib/auth.ts          # requireUser() untuk halaman yang wajib login
  lib/rate-limit.ts
  types/
docs/
  jobdesk/             # pembagian tugas per anggota
  arsip/               # dokumen lama yang sudah tidak dipakai
```

Alias import yang tersedia (lihat `tsconfig.json`):

| Alias | Folder |
| --- | --- |
| `@/components/*` | `components/` |
| `@/lib/*` | `src/lib/` |
| `@/actions/*` | `src/actions/` |
| `@/types/*` | `src/types/` |
| `@/sanity/*` | `sanity/` |

## Deploy

Tambahkan `DATABASE_URL`, `DIRECT_URL`, `JWT_SECRET`, dan `NEXT_PUBLIC_APP_URL`
di environment variables platform hosting (misalnya Vercel). Jalankan
`npm run db:deploy` saat ada migration baru.
