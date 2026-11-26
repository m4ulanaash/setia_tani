/**
 * Rate Limiter sederhana berbasis in-memory
 * Proteksi anti brute-force: maks 5x login gagal per IP dalam 15 menit
 *
 * Catatan: Untuk production scale, ganti dengan Redis (Upstash, dll.)
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// In-memory store (cukup untuk development & small scale)
const store = new Map<string, RateLimitEntry>();

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 menit

export function checkRateLimit(key: string): {
  allowed: boolean;
  remaining: number;
  resetAt: number;
} {
  const now = Date.now();
  const entry = store.get(key);

  // Kalau entry belum ada atau sudah expired, reset
  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_ATTEMPTS - 1, resetAt: now + WINDOW_MS };
  }

  // Tambah hitungan
  entry.count += 1;
  store.set(key, entry);

  const remaining = Math.max(0, MAX_ATTEMPTS - entry.count);
  const allowed = entry.count <= MAX_ATTEMPTS;

  return { allowed, remaining, resetAt: entry.resetAt };
}

export function resetRateLimit(key: string): void {
  store.delete(key);
}

/** Bersihkan entry yang sudah expired (panggil secara berkala) */
export function cleanupExpiredEntries(): void {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (now > entry.resetAt) {
      store.delete(key);
    }
  }
}
