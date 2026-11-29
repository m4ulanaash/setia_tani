#!/usr/bin/env node
/**
 * Cek koneksi database sebelum mulai ngoding.
 *
 *   npm run db:check
 *
 * Tujuan: kalau ada masalah (password salah, project Supabase paused, host
 * salah, migration belum jalan), langsung ketahuan penyebabnya di sini —
 * bukan berupa stack trace Prisma yang bikin bingung.
 */
import pg from "pg";

const { Pool } = pg;

const color = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  dim: "\x1b[2m",
};

const DIVIDER = "-".repeat(62);

function fail(title, detail, tips = []) {
  console.error(`\n${color.red}[GAGAL] ${title}${color.reset}`);
  if (detail) console.error(`   ${detail}`);
  for (const tip of tips) console.error(`   - ${tip}`);
  console.error("");
  process.exit(1);
}

// 1. Muat .env kalau ada (kalau tidak ada, pakai environment yang sudah di-set)
try {
  process.loadEnvFile(".env");
} catch {
  // .env tidak ada: mungkin variabel sudah di-set dari shell/CI
}

// 2. Pastikan DATABASE_URL tersedia
const rawUrl = process.env.DATABASE_URL?.trim();

if (!rawUrl) {
  fail(
    "DATABASE_URL belum di-set",
    "Aplikasi tidak tahu harus konek ke database mana.",
    [
      "Copy template: Copy-Item .env.example .env   (PowerShell)",
      "Buka Supabase Dashboard > project > Connect, copy connection string",
      "Tempel ke DATABASE_URL di .env",
    ],
  );
}

if (/<PROJECT_REF>|<PASSWORD>|<REGION>/.test(rawUrl)) {
  fail(
    "DATABASE_URL masih berisi placeholder",
    "Nilai seperti <PROJECT_REF> atau <PASSWORD> belum diganti.",
    ["Ganti dengan nilai asli dari Supabase Dashboard > Connect"],
  );
}

// 3. Validasi bentuk URL
let url;
try {
  url = new URL(rawUrl);
} catch {
  fail("DATABASE_URL bukan URL yang valid", rawUrl.slice(0, 40) + "...", [
    "Format: postgresql://user:password@host:port/database",
    "Pastikan tidak ada spasi atau tanda kutip nyasar",
  ]);
}

const host = url.hostname;
const port = url.port || "5432";
const database = url.pathname.replace(/^\//, "") || "postgres";
const username = decodeURIComponent(url.username);
const isLocal = ["localhost", "127.0.0.1", "::1"].includes(host);
const isSupabasePooler = host.endsWith("pooler.supabase.com");

console.log(`\n${color.dim}${DIVIDER}${color.reset}`);
console.log(`  host     : ${host}:${port}`);
console.log(`  database : ${database}`);
console.log(`  user     : ${username}`);
console.log(`  mode     : ${isLocal ? "lokal" : "remote"}${port === "6543" ? " (connection pooler)" : ""}`);
console.log(`  DIRECT_URL: ${process.env.DIRECT_URL ? "ada" : `${color.yellow}tidak ada${color.reset}`}`);
console.log(`${color.dim}${DIVIDER}${color.reset}\n`);

// 4. Coba konek
const pool = new Pool({
  connectionString: rawUrl,
  connectionTimeoutMillis: 10_000,
  statement_timeout: 10_000,
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
});

let client;
try {
  client = await pool.connect();
} catch (error) {
  const code = error.code ?? "";
  const message = error.message ?? String(error);

  if (code === "28P01" || /password authentication failed/i.test(message)) {
    fail("Password database salah", message, [
      "Password tidak bisa dilihat lagi, harus di-reset di Supabase",
      "Supabase Dashboard > Project Settings > Database > Reset database password",
      "Setelah reset, update DATABASE_URL dan DIRECT_URL di .env",
      "Ingat: password database BEDA dengan password akun login Supabase",
    ]);
  }

  if (code === "3D000" || /database .* does not exist/i.test(message)) {
    fail("Database tidak ditemukan", message, [
      "Cek bagian akhir connection string, biasanya /postgres",
    ]);
  }

  if (code === "ENOTFOUND" || code === "EAI_AGAIN") {
    fail("Host tidak ditemukan", message, [
      "Cek PROJECT_REF di host, pastikan tidak typo",
      "Pastikan tidak sedang offline",
    ]);
  }

  if (code === "ECONNREFUSED" || code === "ETIMEDOUT" || code === "EHOSTUNREACH") {
    fail("Tidak bisa menjangkau server database", error.message || `[${code}] koneksi ditolak`, [
      "Kalau pakai Supabase free tier: project bisa auto-pause setelah ~7 hari tanpa aktivitas",
      "Buka Supabase Dashboard dan restore project, lalu coba lagi",
      "Cek juga port: 6543 untuk pooler, 5432 untuk koneksi langsung",
    ]);
  }

  if (/tenant or user not found/i.test(message)) {
    fail("User database tidak dikenali", message, [
      "Untuk Supabase pooler, username harus berbentuk postgres.<PROJECT_REF>",
      "Bisa juga project sedang paused — cek dashboard Supabase",
    ]);
  }

  fail("Koneksi database gagal", `${code ? `[${code}] ` : ""}${message}`, [
    "Cek ulang connection string di Supabase Dashboard > Connect",
  ]);
}

// 5. Cek isi database
try {
  const { rows: infoRows } = await client.query(
    "select current_database() as db, current_user as usr, version() as ver",
  );
  const info = infoRows[0];

  const { rows: tableRows } = await client.query(
    "select table_name from information_schema.tables where table_schema = 'public'",
  );
  const tables = tableRows.map((row) => row.table_name).sort();

  let latestMigration = null;
  if (tables.includes("_prisma_migrations")) {
    try {
      const { rows } = await client.query(
        "select migration_name, finished_at from _prisma_migrations order by started_at desc limit 1",
      );
      latestMigration = rows[0] ?? null;
    } catch {
      // tabel migrasi ada tapi tidak bisa dibaca, abaikan
    }
  }

  console.log(`${color.green}[OK] Koneksi database berhasil${color.reset}`);
  console.log(`     server   : ${String(info.ver).split(",")[0]}`);
  console.log(`     database : ${info.db}`);
  console.log(`     user     : ${info.usr}`);
  console.log(`     tabel    : ${tables.filter((t) => !t.startsWith("_prisma")).length} tabel aplikasi`);
  console.log(
    `     migrasi  : ${
      latestMigration
        ? `${latestMigration.migration_name} (${latestMigration.finished_at ? "selesai" : "BELUM SELESAI"})`
        : `${color.yellow}belum ada${color.reset}`
    }`,
  );

  const warnings = [];
  if (tables.length === 0) {
    warnings.push(
      "Database masih kosong. Jalankan `npm run db:deploy` untuk menerapkan migration.",
    );
  } else if (!tables.includes("_prisma_migrations")) {
    warnings.push(
      "Tabel _prisma_migrations tidak ada. Schema kemungkinan dibuat tanpa Prisma. Jalankan `npx prisma migrate resolve` bila perlu.",
    );
  }
  if (isSupabasePooler && !process.env.DIRECT_URL) {
    warnings.push(
      "DIRECT_URL belum di-set. Perintah `prisma migrate` bisa gagal lewat pooler — isi DIRECT_URL (port 5432).",
    );
  }
  if (isSupabasePooler && username && !username.includes(".")) {
    warnings.push(
      "Username Supabase pooler biasanya berbentuk postgres.<PROJECT_REF>. Cek lagi connection string-nya.",
    );
  }

  for (const warning of warnings) {
    console.log(`\n${color.yellow}[PERHATIAN] ${warning}${color.reset}`);
  }

  console.log("");
} catch (error) {
  fail("Koneksi berhasil, tapi query gagal", error.message ?? String(error));
} finally {
  client.release();
  await pool.end();
}
