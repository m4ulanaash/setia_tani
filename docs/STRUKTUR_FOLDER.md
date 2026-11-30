# 📁 Struktur Folder Proyek Setia Tani

Dokumen ini menjelaskan susunan folder dan file utama dalam proyek **Setia Tani** (Next.js 16 + Prisma 7 + Supabase + Sanity). Dibuat sebagai bagian dari tugas struktur folder.

---

## 🌳 Pohon Struktur (Ringkas)

```text
setia_tani/
│
├── app/                          # App Router (Next.js 16)
│   ├── (auth)/                   # Route group: halaman autentikasi
│   │   ├── layout.tsx
│   │   ├── login/page.tsx
│   │   └── register/page.tsx
│   ├── (site)/                   # Route group: halaman utama publik
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── dashboard/page.tsx
│   ├── dashboard/layout.tsx
│   ├── studio/[[...tool]]/       # Sanity Studio (CMS)
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── unauthorized/page.tsx     # Halaman 403 (akses ditolak)
│   ├── error.tsx
│   ├── loading.tsx
│   ├── not-found.tsx
│   ├── globals.css
│   └── layout.tsx                # Root layout
│
├── components/                   # Komponen UI reusable
│   ├── auth/                     # Form Login & Register
│   │   ├── LoginForm.tsx
│   │   └── RegisterForm.tsx
│   ├── sections/                 # Section halaman landing
│   │   ├── About.tsx
│   │   ├── Articles.tsx
│   │   ├── Cta.tsx
│   │   ├── Hero.tsx
│   │   └── Products.tsx
│   ├── CarouselWrapper.tsx
│   ├── Footer.tsx
│   └── Navbar.tsx
│
├── src/                          # Logika bisnis (server-side)
│   ├── actions/                  # Server Actions
│   │   ├── audit/                # Query & export CSV audit log
│   │   │   ├── export-csv.ts
│   │   │   └── get-logs.ts
│   │   ├── auth/                 # Login, register, logout, session
│   │   │   ├── form-actions.ts   # Wrapper FormData -> action
│   │   │   ├── get-logs.ts
│   │   │   ├── login.ts
│   │   │   ├── logout.ts
│   │   │   └── register.ts
│   │   └── users/
│   │       └── update-role.ts    # Ubah role (SUPER_ADMIN only)
│   ├── lib/                      # Utility & helper server
│   │   ├── audit-logger.ts       # createAuditLog()
│   │   ├── auth.ts               # requireUser()
│   │   ├── auth-guards.ts        # requireAuth(), requireRole(), requirePermission()
│   │   ├── permissions.ts        # Matrix role -> permission
│   │   ├── prisma.ts             # Singleton Prisma Client
│   │   ├── rate-limit.ts         # Anti brute-force login
│   │   └── session.ts            # JWT + sesi database
│   └── types/
│       ├── auth.ts               # Kontrak tipe autentikasi & audit
│       └── content.ts
│
├── prisma/                       # Database schema & migrasi
│   ├── migrations/
│   │   ├── 20261126153212_init_auth/
│   │   ├── 20261129155308_add_audit_log/
│   │   ├── 20261130014719_add_rbac_role_enum/
│   │   └── migration_lock.toml
│   └── schema.prisma             # Model: User, Session, AuditLog + enum Role
│
├── sanity/                       # Konfigurasi Sanity CMS
│   ├── lib/                      # client.ts, image.ts
│   ├── schemaTypes/              # article.ts, product.ts, index.ts
│   ├── env.ts
│   └── structure.ts
│
├── docs/                         # Dokumentasi tim
│   ├── jobdesk/                  # Jobdesk Triple AAA (4 anggota)
│   │   ├── JOBDESK_AAA.md
│   │   ├── ORANG_1_AUTHENTICATION.md
│   │   ├── ORANG_2_AUTHORIZATION.md
│   │   ├── ORANG_3_ACCOUNTING.md
│   │   └── ORANG_4_FRONTEND_UI.md
│   ├── arsip/                    # Arsip perencanaan & demo UI
│   ├── ci.yml.example
│   └── STRUKTUR_FOLDER.md        # ← file ini
│
├── scripts/
│   └── db-check.mjs              # Cek koneksi Supabase sebelum coding
│
├── public/images/                # Aset statis (logo, background)
│
├── proxy.ts                      # Route guard (menggantikan middleware.ts di Next 16)
├── prisma.config.ts              # Konfigurasi Prisma CLI
├── sanity.config.ts
├── sanity.cli.ts
├── next.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── postcss.config.mjs
├── package.json
├── package-lock.json
├── .env.example                  # Template variabel lingkungan (AMAN, tanpa secret asli)
├── .gitignore                    # Mengabaikan .env*, node_modules, .next
├── README.md
├── AGENTS.md
└── CLAUDE.md
```

---

## 🧩 Pemetaan Folder ke Pilar Triple AAA

| Pilar | Folder / File Utama | Penanggung Jawab |
|---|---|---|
| **Authentication** | `src/actions/auth/`, `src/lib/session.ts`, `components/auth/` | Orang 1 |
| **Authorization (RBAC)** | `src/lib/permissions.ts`, `src/lib/auth-guards.ts`, `src/actions/users/update-role.ts`, `proxy.ts` | Orang 2 |
| **Accounting (Audit)** | `src/lib/audit-logger.ts`, `src/actions/audit/`, model `AuditLog` di `prisma/schema.prisma` | Orang 3 |
| **Frontend / UI** | `app/(auth)/`, `app/(site)/`, `components/` | Orang 4 |

---

## 📝 Catatan Penting

1. **`proxy.ts`** — Sejak Next.js 16, `middleware.ts` diganti menjadi `proxy.ts`. File ini menjaga rute `/dashboard/:path*` dan memverifikasi JWT sebelum halaman dirender.
2. **`src/actions/`** berisi Server Actions (direktif `"use server"`), bukan API Route Handler. Form di `components/auth/` memanggil wrapper `form-actions.ts` karena `<form action={...}>` mengirim `FormData`.
3. **Prisma 7** memakai `@prisma/adapter-pg` (lihat `src/lib/prisma.ts`) dan konfigurasi CLI ada di `prisma.config.ts` (bukan di dalam `schema.prisma`).
4. **`.env*` diabaikan Git**, kecuali `.env.example`. Jangan pernah commit kredensial asli. Cek dengan `npm run db:check`.
5. **Route group** `(auth)` dan `(site)` tidak muncul di URL — hanya untuk pengelompokan layout.
6. `app/unauthorized/page.tsx` adalah halaman 403 ketika role user tidak memenuhi syarat akses.

---

## 🚀 Perintah Umum

```bash
npm run dev          # Jalankan server development
npm run build        # Build produksi
npm run typecheck    # Cek tipe TypeScript
npm run lint         # Cek ESLint
npm run db:check     # Cek koneksi database Supabase
npm run db:studio    # Buka Prisma Studio (lihat/edit tabel)
npm run db:migrate   # Jalankan migrasi baru
```
