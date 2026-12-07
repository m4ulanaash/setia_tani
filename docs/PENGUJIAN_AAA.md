# Dokumentasi Pengujian & Lampiran Fitur AAA — Setia Tani

Dokumen ini disusun untuk melengkapi **Bab V (Pengujian dan Analisis)** serta **Bab VIII (Lampiran VIII.1 & VIII.2)** pada laporan proyek *Penerapan Modul Keamanan Triple-A (Authentication, Authorization, Accounting) pada Sistem Informasi Web Profil UMKM Setia Tani* (Kelompok 6 — Keamanan Informasi K2).

Seluruh bukti tangkapan layar tersimpan di folder [`./screenshots-aaa/`](./screenshots-aaa/).

---

## V.1 Hasil Pengujian Fungsional (*Functional Testing*)

Pengujian dilakukan pada aplikasi Next.js (`http://localhost:3000`) yang terhubung langsung ke PostgreSQL 17.12 (Supabase) dengan seluruh migrasi Prisma aktif (`20261130050929_add_password_reset_token`).

| No | Skenario Pengujian | Hasil yang Diharapkan | Hasil Aktual | Status | Bukti |
| :-: | :--- | :--- | :--- | :-: | :--- |
| 1 | Registrasi akun baru (`/register`) | Akun tersimpan dengan password ter-hash `bcrypt` (cost 12) dan role default `USER` | Akun `budi.qa@setiatani.test` berhasil dibuat, indikator `✓ Password cocok` dan banner sukses tampil | **Berhasil (PASS)** | [Gambar 1](#gambar-1) |
| 2 | Login dengan password salah (`/login`) | Sistem menolak autentikasi dan mencatat kegagalan | Alert `Email atau password salah.` tampil; event `LOGIN_FAILED` tercatat di Audit Log | **Berhasil (PASS)** | [Gambar 2](#gambar-2) |
| 3 | Login dengan kredensial valid (`/login`) | Pengguna masuk, sesi JWT tersimpan di HTTP-Only cookie, Navbar menyesuaikan role | Redirect ke `/`, Navbar menampilkan nama `Budi Santoso` & badge `USER` tanpa menu `Dashboard Admin` | **Berhasil (PASS)** | [Gambar 3](#gambar-3) |
| 4 | Akses Dashboard & ubah profil (`/dashboard`) | Informasi profil tampil dan perubahan tersimpan ke database | Nama berhasil diubah menjadi `Budi Santoso QA` (`Profil berhasil diperbarui.`); event `PROFILE_UPDATE` tercatat | **Berhasil (PASS)** | [Gambar 4](#gambar-4) |
| 5 | Logout & proteksi rute tanpa sesi | Sesi berakhir dan halaman terproteksi menolak akses tanpa login | Klik `Keluar` mencatat `USER_LOGOUT`; akses langsung `/dashboard` otomatis diarahkan ke `/login` | **Berhasil (PASS)** | [Gambar 10](#gambar-10) |
| 6 | Permintaan lupa password (`/forgot-password`) | Sistem menerbitkan token reset sekali pakai (berlaku 1 jam) | Token reset diterbitkan (`/reset-password?token=...`) dan event `PASSWORD_RESET_REQUEST` tercatat | **Berhasil (PASS)** | [Gambar 6](#gambar-6) |
| 7 | Reset password menggunakan token (`/reset-password`) | Password diperbarui dan token ditandai sudah terpakai | Pesan `Password berhasil direset. Silakan login dengan password baru.` tampil; event `PASSWORD_RESET_SUCCESS` tercatat | **Berhasil (PASS)** | [Gambar 7](#gambar-7) |
| 8 | Akses fitur sesuai role (`SUPER_ADMIN`) | Halaman `/admin/users` dan `/admin/audit-logs` dapat diakses | Navbar menampilkan badge `ADMIN` & menu `Dashboard Admin`; seluruh panel admin terbuka normal | **Berhasil (PASS)** | [Gambar 8](#gambar-8) |
| 9 | Akses fitur admin menggunakan role `USER` | Sistem menolak akses (403 Forbidden) | Akses ke `/admin/users` dan `/admin/audit-logs` diarahkan ke `/unauthorized` (`403 Akses Ditolak`) | **Berhasil (PASS)** | [Gambar 5](#gambar-5) |
| 10 | Ubah role pengguna oleh `SUPER_ADMIN` | Role pengguna diperbarui secara atomik dan dicatat di Audit Log | Role `Budi Santoso QA` berubah dari `USER` menjadi `STAFF`, toast hijau tampil, event `ROLE_CHANGE` tercatat | **Berhasil (PASS)** | [Gambar 8](#gambar-8), [Gambar 9](#gambar-9) |
| 11 | Pemantauan & filter Audit Trail (`/admin/audit-logs`) | Seluruh log aktivitas tampil dan dapat difilter/dicari | 10 aktivitas uji tercatat lengkap dengan timestamp, user, badge warna, resource, IP (`::1`); filter `search=Budi` menampilkan 6 log akurat | **Berhasil (PASS)** | [Gambar 10](#gambar-10), [Gambar 11](#gambar-11) |
| 12 | Export laporan Audit Log ke CSV | File CSV terunduh (UTF-8 BOM) dan aktivitas ekspor tercatat | File `audit-log-export-2026-12-07.csv` berhasil diunduh dan event `AUDIT_EXPORT` tercatat di baris teratas | **Berhasil (PASS)** | [Gambar 12](#gambar-12) |

---

## V.2 Hasil Pengujian Keamanan (*Security Testing*)

| No | Skenario Keamanan | Mekanisme Proteksi di Sistem | Hasil Pengujian | Status |
| :-: | :--- | :--- | :--- | :-: |
| 1 | Login dengan password salah | Perbandingan *constant-time* `bcrypt.compare()` + dummy hash (anti timing-attack) | Ditolak dengan pesan generik `Email atau password salah.` dan tercatat `LOGIN_FAILED` | **PASS** |
| 2 | Proteksi *brute force* login | In-memory rate limiter (`src/lib/rate-limit.ts`, maks. 5 percobaan per IP / 15 menit) | Aktif di `loginUser()`; counter di-reset otomatis saat login berhasil | **PASS** |
| 3 | Akses halaman `/dashboard` tanpa login | Route guard di `proxy.ts` + `requireUser()` di Server Component | Otomatis redirect ke `/login` | **PASS** |
| 4 | Akses halaman `/admin/*` oleh akun `USER` | Pemeriksaan JWT `roleId` di `proxy.ts` + validasi role database `requirePageRole(["SUPER_ADMIN"])` | Otomatis redirect ke `/unauthorized` (`403 Akses Ditolak`) | **PASS** |
| 5 | Perlindungan *self-role-change* & *last admin* | Validasi server-side di `updateUserRole()` dalam `Prisma.$transaction` (Serializable) | Admin dicegah menurunkan role sendiri atau menghapus `SUPER_ADMIN` terakhir | **PASS** |
| 6 | Penyimpanan kredensial & sesi | `bcryptjs` (salt rounds 12), JWT HS256 dalam cookie `httpOnly` + `sameSite: 'lax'`, env terisolasi di `.env` | Password tidak tersimpan plaintext; token sesi tidak dapat dibaca oleh JavaScript sisi klien | **PASS** |
| 7 | Proteksi CSV Formula Injection | Sanitasi prefiks `=`, `+`, `-`, `@` pada `escapeCsvCell()` di `src/actions/audit/export-csv.ts` | Sel CSV aman saat dibuka di Excel/Spreadsheet dan menggunakan encoding UTF-8 BOM | **PASS** |

---

## V.3 Pembaruan *Integration Testing* (`npm run db:check`)

Hasil verifikasi koneksi database terbaru:
- **Status Koneksi:** Berhasil (`[OK] Koneksi database berhasil`)
- **Server:** PostgreSQL 17.12 (`aws-1-ap-northeast-1.pooler.supabase.com:5432`)
- **Jumlah Tabel Aplikasi:** 4 tabel (`users`, `sessions`, `audit_logs`, `password_reset_tokens`)
- **Migrasi Terakhir:** `20261130050929_add_password_reset_token` (status: selesai)
- **Integrasi End-to-End:** Terverifikasi penuh antara Next.js App Router, `proxy.ts`, Server Actions (`src/actions/*`), Prisma ORM, dan database PostgreSQL Supabase.

---

## VIII.1 Lampiran — Manual Penggunaan Fitur Keamanan bagi Administrator

1. **Masuk ke Akun Administrator (`SUPER_ADMIN`)**
   - Buka halaman `/login`, masukkan email dan password akun dengan role `SUPER_ADMIN`, lalu klik **Masuk**.
   - Setelah berhasil masuk, klik tombol profil bertanda badge **ADMIN** di pojok kanan atas Navbar, lalu pilih **Dashboard Admin**.
2. **Mengelola Pengguna & Hak Akses RBAC (`/admin/users`)**
   - Gunakan kolom pencarian untuk mencari pengguna berdasarkan nama atau email.
   - Klik tombol **Ubah role** pada baris pengguna yang ingin diubah.
   - Pada modal **Ubah Role Pengguna**, pilih role target (`USER`, `STAFF`, atau `SUPER_ADMIN`), lalu klik **Simpan role**.
   - Sistem akan menyimpan perubahan sekaligus mencatat event `ROLE_CHANGE` secara atomik di Audit Log. *(Catatan: Administrator tidak dapat mengubah role akunnya sendiri maupun menurunkan `SUPER_ADMIN` terakhir).*
3. **Memantau & Menyaring Jejak Audit (`/admin/audit-logs`)**
   - Pilih menu **Audit Log** pada sidebar kiri Admin Panel.
   - Gunakan kolom pencarian (*user / resource*), dropdown **Jenis Aksi**, serta filter **Tanggal Mulai–Tanggal Akhir**, lalu klik **Terapkan filter**. Klik **Reset** untuk menampilkan seluruh log kembali.
4. **Mengekspor Laporan Audit (CSV)**
   - Atur filter jika diperlukan, lalu klik tombol **Export CSV** di pojok kanan atas halaman Audit Trail.
   - Browser akan mengunduh berkas `audit-log-export-YYYY-MM-DD.csv` (format UTF-8 BOM) dan sistem otomatis mencatat aktivitas ekspor tersebut sebagai `AUDIT_EXPORT`.
5. **Keluar dari Sesi**
   - Klik tombol **Keluar** pada bagian bawah sidebar Admin Panel atau dropdown Navbar. Sesi pada cookie dan database (`sessions`) akan segera dicabut.

---

## VIII.2 Lampiran — Log Pengujian (*Test Log*) & Bukti Tangkapan Layar

### Gambar 1 — Registrasi Akun Baru Berhasil (`/register`) {#gambar-1}
![Gambar 1 - Registrasi Akun Baru](./screenshots-aaa/01_register_success.png)

### Gambar 2 — Penolakan Login dengan Password Salah (`/login`) {#gambar-2}
![Gambar 2 - Login Gagal](./screenshots-aaa/02_login_failed.png)

### Gambar 3 — Login Berhasil & Navigasi Dinamis Role `USER` (`/`) {#gambar-3}
![Gambar 3 - Navbar Dinamis Role USER](./screenshots-aaa/03_login_success_navbar_user.png)

### Gambar 4 — Dashboard Pengguna & Pembaruan Profil (`/dashboard`) {#gambar-4}
![Gambar 4 - Dashboard User dan Update Profil](./screenshots-aaa/04_dashboard_profile_update.png)

### Gambar 5 — Proteksi RBAC: Halaman `403 Akses Ditolak` (`/unauthorized`) {#gambar-5}
![Gambar 5 - Halaman 403 Akses Ditolak](./screenshots-aaa/05_rbac_403_unauthorized.png)

### Gambar 6 — Permintaan Lupa Password & Token Reset (`/forgot-password`) {#gambar-6}
![Gambar 6 - Permintaan Lupa Password](./screenshots-aaa/06_forgot_password_token.png)

### Gambar 7 — Reset Password Berhasil Menggunakan Token Sekali Pakai (`/reset-password`) {#gambar-7}
![Gambar 7 - Reset Password Berhasil](./screenshots-aaa/07_reset_password_success.png)

### Gambar 8 — Panel Admin: Modal Ubah Role Pengguna (`/admin/users`) {#gambar-8}
![Gambar 8 - Modal Ubah Role Pengguna](./screenshots-aaa/08_admin_users_role_modal.png)

### Gambar 9 — Konfirmasi Perubahan Role `USER` Menjadi `STAFF` (`/admin/users`) {#gambar-9}
![Gambar 9 - Role Pengguna Diperbarui](./screenshots-aaa/09_admin_users_role_updated.png)

### Gambar 10 — Audit Trail Viewer Menampilkan Seluruh Aktivitas AAA (`/admin/audit-logs`) {#gambar-10}
![Gambar 10 - Audit Trail Viewer](./screenshots-aaa/10_audit_trail_overview.png)

### Gambar 11 — Fitur Pencarian & Filter Audit Trail (`?search=Budi`) {#gambar-11}
![Gambar 11 - Filter Pencarian Audit Trail](./screenshots-aaa/11_audit_trail_filtered.png)

### Gambar 12 — Verifikasi Export CSV & Pencatatan `AUDIT_EXPORT` (`/admin/audit-logs`) {#gambar-12}
![Gambar 12 - Export CSV dan AUDIT_EXPORT](./screenshots-aaa/12_audit_trail_csv_export.png)
