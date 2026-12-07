/**
 * Session Helper - Orang 1 (Authentication)
 * Fungsi: getCurrentUser(), createSession(), verifySession(), deleteSession()
 *
 * Strategi: JWT (jose) di HTTP-Only Cookie + sesi tercatat di tabel `Session`.
 * - JWT menyimpan `sessionId` dan ditandatangani (anti tamper, bisa dibaca Proxy
 *   tanpa query DB untuk optimistic check).
 * - Tabel `Session` menyimpan sesi aktif, sehingga logout benar-benar mencabut
 *   token (bukan cuma menghapus cookie di browser).
 */
import "server-only";

import { cache } from "react";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { decryptText } from "@/lib/crypto";
import type { SafeUser, SessionPayload } from "@/types/auth";

const SESSION_COOKIE_NAME = "setiatani_session";
const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60; // 7 hari
const REMEMBER_DURATION_SECONDS = 30 * 24 * 60 * 60; // 30 hari kalau "Ingat Saya"

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error(
      "JWT_SECRET tidak ditemukan di environment variables. Tambahkan ke file .env"
    );
  }
  return new TextEncoder().encode(secret);
}

/** Ambil sessionId dari payload JWT (fallback ke `jti` untuk token lama) */
function readSessionId(payload: Record<string, unknown>): string | null {
  if (typeof payload.sessionId === "string") return payload.sessionId;
  if (typeof payload.jti === "string") return payload.jti;
  return null;
}

// ============================================================
// Buat session baru (dipanggil setelah login berhasil)
// ============================================================
export async function createSession(
  user: SafeUser,
  remember = false
): Promise<void> {
  const duration = remember ? REMEMBER_DURATION_SECONDS : SESSION_DURATION_SECONDS;
  const expiresAt = Math.floor(Date.now() / 1000) + duration;
  const sessionId = randomUUID();

  // 1. Catat sesi aktif di database
  await prisma.session.create({
    data: {
      token: sessionId,
      userId: user.id,
      expiresAt: new Date(expiresAt * 1000),
    },
  });

  // 2. Terbitkan JWT yang membawa sessionId
  const payload: SessionPayload = {
    sessionId,
    userId: user.id,
    email: user.email,
    roleId: user.roleId,
    expiresAt,
  };

  const token = await new SignJWT(payload as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setJti(sessionId)
    .setIssuedAt()
    .setExpirationTime(`${duration}s`)
    .sign(getJwtSecret());

  // 3. Simpan ke HTTP-Only Cookie
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true, // mencegah pencurian token lewat XSS
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: duration,
    path: "/",
  });
}

// ============================================================
// Verifikasi token dari cookie + pastikan sesi masih ada di database
// ============================================================
export async function verifySession(): Promise<SessionPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (!token) return null;

    const { payload } = await jwtVerify(token, getJwtSecret(), {
      algorithms: ["HS256"],
    });

    const sessionId = readSessionId(payload as Record<string, unknown>);
    if (!sessionId) return null;

    // Cek sesi di database — sesi yang sudah logout/dihapus langsung ditolak
    const dbSession = await prisma.session.findUnique({
      where: { token: sessionId },
      select: { expiresAt: true },
    });

    if (!dbSession) return null;

    if (dbSession.expiresAt.getTime() <= Date.now()) {
      await prisma.session
        .delete({ where: { token: sessionId } })
        .catch(() => undefined);
      return null;
    }

    return payload as unknown as SessionPayload;
  } catch {
    // Token invalid, expired, atau tampered
    return null;
  }
}

// ============================================================
// Ambil user yang sedang login (tanpa passwordHash) - safe untuk client
// Dibagikan ke Orang 2, 3, 4 untuk mendapatkan context user.
// Dibungkus cache() agar tidak query berulang dalam satu render request.
// ============================================================
export const getCurrentUser = cache(async (): Promise<SafeUser | null> => {
  const session = await verifySession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      roleId: true,
      createdAt: true,
      updatedAt: true,
      // passwordHash sengaja TIDAK diambil — keamanan data
    },
  });

  if (!user) return null;

  return {
    ...user,
    name: decryptText(user.name),
  };
});

// ============================================================
// Hapus session (logout) — hapus record di database + cookie
// ============================================================
export async function deleteSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (token) {
    try {
      const { payload } = await jwtVerify(token, getJwtSecret(), {
        algorithms: ["HS256"],
      });
      const sessionId = readSessionId(payload as Record<string, unknown>);

      if (sessionId) {
        // deleteMany: tidak melempar error kalau record sudah tidak ada
        await prisma.session.deleteMany({ where: { token: sessionId } });
      }
    } catch {
      // Token rusak/expired — tetap hapus cookie di bawah
    }
  }

  cookieStore.delete(SESSION_COOKIE_NAME);
}
