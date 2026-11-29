/**
 * Singleton Prisma Client - mencegah multiple koneksi saat hot-reload di development
 * Prisma 7: menggunakan @prisma/adapter-pg untuk koneksi PostgreSQL
 */
import { PrismaClient } from "../../node_modules/.prisma/client/index";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const connectionString = process.env.DATABASE_URL?.trim();

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL belum di-set. Copy .env.example menjadi .env lalu isi " +
        "connection string dari Supabase Dashboard > Connect. " +
        "Setelah itu jalankan `npm run db:check` untuk mengetes koneksi.",
    );
  }

  const pool = new Pool({
    connectionString,
    // Jangan menggantung tanpa batas kalau database tidak bisa dihubungi.
    connectionTimeoutMillis: 10_000,
  });

  const adapter = new PrismaPg(pool);

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
