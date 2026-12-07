# Panduan Live Demo (10 Menit) & Hasil Pengujian — Setia Tani

Dokumen ini memetakan seluruh **7 aspek rubrik Live Demo** ke implementasi, bukti pengujian di [`./screenshots-live-demo/`](./screenshots-live-demo/), dan alur demonstrasi 10 menit.

## Ringkasan 7 Aspek Rubrik

| No | Aspek | Implementasi | Bukti Screenshot |
| :-: | :--- | :--- | :--- |
| 1 | **Authentication** | Register, login, logout, rate limit, password hash `bcrypt` (cost 12) | `01_register_success.png`, `02_login_failed.png`, `03_user_dashboard_decrypted.png`, `11_data_at_rest_db_raw_vs_decrypted.png` |
| 2 | **Authorization** | RBAC (`SUPER_ADMIN`, `STAFF`, `USER`), proteksi `proxy.ts` + `requirePageRole`, penolakan `403` (`/unauthorized`) | `04_rbac_403_denied.png`, `05_admin_users_rbac.png`, `06_admin_role_updated.png` |
| 3 | **Accounting** | Audit trail otomatis di `audit_logs`, filter/pencarian, Export CSV bertanda tangan Ed25519 | `07_audit_logs_and_signed_export.png` |
| 4 | **Data at rest** | Enkripsi **AES-256-GCM** (`src/lib/crypto.ts`) pada `users.name`, `audit_logs.ipAddress`, `userAgent`, `details` (`enc:v1:...`) | `11_data_at_rest_db_raw_vs_decrypted.png` |
| 5 | **Data in transit** | **HTTPS/TLSv1.3** (`npm run dev:https` / Vercel HTTPS) + header `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options` | Terverifikasi `TLSv1.3` (`TLS_AES_256_GCM_SHA384`) + HSTS |
| 6 | **Key management** | Nol *hardcoded key*; semua kunci (`JWT_SECRET`, `ENCRYPTION_KEY`, `SIGNING_PRIVATE_KEY`, `SIGNING_PUBLIC_KEY`) dibaca via `process.env` dari `.env` (`.gitignore`) | `08_security_key_management.png` |
| 7 | **Digital signature** | **Ed25519** asimetris (`src/lib/signature.ts`) untuk signing & verifikasi dokumen (valid & tamper) + Export CSV | `09_digital_signature_valid.png`, `10_digital_signature_tampered_invalid.png` |

## Persiapan Sebelum Demo

1. Jalankan server HTTPS lokal:
   ```powershell
   npm run dev:https
   ```
   Buka `https://localhost:3000` (atau URL Vercel `https://...` bila sudah di-deploy dengan env vars `ENCRYPTION_KEY`, `SIGNING_PRIVATE_KEY`, `SIGNING_PUBLIC_KEY`).
2. Buka tab kedua menuju **Supabase Table Editor** (atau jalankan `npm run db:studio`) pada tabel `users` dan `audit_logs`.
3. Siapkan VS Code membuka `src/lib/crypto.ts`, `src/lib/signature.ts`, `.gitignore`, dan `.env.example`.

## Urutan Live Demo (10 Menit)

1. **0:00–1:00 — Data in Transit (HTTPS/TLS):** Tunjukkan URL `https://` + DevTools -> Network -> header `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`.
2. **1:00–3:00 — Authentication:** Register akun baru (`/register`), coba salah password (`/login`), lalu login benar -> buka Supabase/Prisma Studio tabel `users` dan tunjukkan kolom `passwordHash` (`$2b$12$...`).
3. **3:00–4:30 — Authorization:** Saat login sebagai `USER`, akses `/admin/users` dan `/admin/security` -> ditolak `403 Akses Ditolak` (`/unauthorized`). Logout, login sebagai `SUPER_ADMIN`, ubah role user di `/admin/users`.
4. **4:30–6:00 — Accounting:** Buka `/admin/audit-logs`, tunjukkan semua event (`REGISTER_SUCCESS`, `LOGIN_FAILED`, `USER_LOGIN`, `ROLE_CHANGE`), filter, dan klik **Export CSV (Signed)**.
5. **6:00–7:30 — Data at Rest:** Tunjukkan di Supabase/Prisma Studio kolom `users.name`, `audit_logs.ipAddress`, dan `audit_logs.details` berbentuk `enc:v1:...` (ciphertext AES-256-GCM), lalu bandingkan dengan tampilan terdekripsi di `/admin/security`.
6. **7:30–8:45 — Key Management:** Tunjukkan inventaris kunci di `/admin/security`, lalu buka `src/lib/crypto.ts`, `src/lib/signature.ts`, dan `.gitignore` untuk membuktikan tidak ada kunci hardcoded di kode.
7. **8:45–10:00 — Digital Signature (Ed25519):** Di `/admin/security`, klik **1. Tanda Tangani (Sign)** -> **2. Verifikasi Signature** (`VALID ✓`), lalu klik **Simulasi Ubah Isi (Tamper)** -> **2. Verifikasi Signature** (`INVALID ✗`).
