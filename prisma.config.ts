import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile();
} catch {
  // .env tidak ditemukan atau sudah di-load oleh environment
}

// Prisma CLI (migrate, studio, db push) memakai koneksi langsung, bukan
// PgBouncer. Kalau DIRECT_URL tidak diisi, jatuh ke DATABASE_URL.
const commandUrl = process.env.DIRECT_URL ?? process.env.DATABASE_URL;

if (!commandUrl) {
  console.warn(
    "\n[prisma] DATABASE_URL belum di-set. Copy .env.example menjadi .env lalu isi connection string dari Supabase. Cek dengan: npm run db:check\n",
  );
}

export default defineConfig({
  datasource: commandUrl ? { url: commandUrl } : undefined,
});
