# Setia Tani — The Real Local Product

Platform website *company profile*, katalog produk lokal, dan sistem manajemen terpadu **Setia Tani** berbasis Next.js yang dilengkapi dengan arsitektur keamanan **AAA (*Authentication, Authorization, and Accounting*)**[cite: 10].

---

## Link Video Demo

Video rekaman demo lengkap aplikasi **Setia Tani** (mencakup *Authentication*, *Authorization*, *Accounting*, *Data at Rest*, *Data in Transit*, *Key Management*, dan *Digital Signature*):

- **YouTube:** https://youtu.be/6TqjcAK4QJM

---

## Fitur Utama

### 1. Website Company Profile & Katalog Produk
- **Landing Page Responsif:** Menampilkan bagian *Hero*, Keunggulan Kami (*Features*), Katalog Produk Pilihan (*Product Grid*), Kegiatan & Liputan Media, serta *Call To Action* (CTA) terintegrasi[cite: 10].
- **Manajemen Konten (CMS):** Pengelolaan data produk dan artikel liputan secara dinamis menggunakan Sanity CMS.
- **Optimasi Performa & SEO:** Menggunakan aset terkompresi (`.webp`), tipografi *Plus Jakarta Sans* & *Manrope*, serta konfigurasi metadata SEO lengkap[cite: 10].

### 2. Sistem Keamanan AAA (*Authentication, Authorization, and Accounting*)
- **Authentication:** Sistem registrasi, login, logout, dan manajemen sesi pengguna yang aman.
- **Authorization (RBAC):** Kontrol akses berbasis peran (*Role-Based Access Control*) untuk membatasi hak akses fitur sensitif khusus bagi peran `SUPER_ADMIN`.
- **Accounting (Audit Trail & Reporting):** Pencatatan jejak aktivitas pengguna secara otomatis (*IP Address*, *User-Agent*, dan detail perubahan data JSON) ke database PostgreSQL, dilengkapi fitur filter riwayat log dan ekspor laporan ke format **CSV (UTF-8 BOM)**.

---

## Teknologi yang Digunakan

- **Framework:** Next.js (App Router) & TypeScript[cite: 10]
- **Styling & Tipografi:** Tailwind CSS, Plus Jakarta Sans & Manrope[cite: 10]
- **Database & ORM:** PostgreSQL & Prisma ORM
- **Content Management:** Sanity CMS
- **Deployment:** Vercel[cite: 10]

---

## Struktur Direktori Utama

```text
setia_tani/
├── app/                  # Halaman & routing aplikasi (Auth, Dashboard, & Landing Page)
├── components/           # Komponen UI (Auth Forms, Hero, Products, Articles, Navbar, Footer)
├── prisma/               # Skema database & riwayat migrasi PostgreSQL
├── public/               # Aset visual terkompresi (.webp) & logo
├── sanity/               # Konfigurasi & skema Sanity CMS
├── src/
│   ├── actions/          # Server Actions (Auth, Audit Log Viewer, CSV Export)
│   ├── lib/              # Utilitas inti (Prisma client, Auth helper, Audit Logger)
│   └── types/            # Definisi tipe TypeScript
└── docs/                 # Dokumentasi pengembangan & pembagian tugas tim
```

---

## Cara Menjalankan Proyek di Lokal

1. **Clone repository**
   ```bash
   git clone [https://github.com/m4ulanaash/setia_tani.git](https://github.com/m4ulanaash/setia_tani.git)
   cd setia_tani
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Konfigurasi Environment Variables**
   Salin file `.env.example` menjadi `.env`, lalu isi konfigurasi database PostgreSQL dan kredensial Sanity CMS:
   ```bash
   cp .env.example .env
   ```

4. **Migrasi Database & Generate Prisma Client**
   ```bash
   npx prisma migrate deploy
   npx prisma generate
   ```

5. **Jalankan Server Development**
   ```bash
   npm run dev
   ```
   Buka `http://localhost:3000` di browser.

---

## Tim Pengembang

| Nama Lengkap | NIM | Peran / Spesialisasi |
| :--- | :--- | :--- |
| **Maulana Syarif Hidayatullah** | `M0403241049` | Backend & Authentication Specialist |
| **Abdan Taris Hariri** | `G6401231049` | Security & Authorization Specialist |
| **Syahwali Khan Habibi Harahap** | `M0403241128` | Audit & Accounting Specialist |
| **Muhammad Andhika Putra Pratama** | `M0403241055` | Frontend UI/UX & Integration Specialist |
