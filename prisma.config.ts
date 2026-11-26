import { defineConfig } from "prisma/config";

try {
  process.loadEnvFile();
} catch {
  // .env tidak ditemukan atau sudah di-load oleh environment
}

export default defineConfig({
  datasource: {
    url: process.env.DATABASE_URL as string,
  },
});
