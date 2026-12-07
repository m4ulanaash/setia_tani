"use server";

/**
 * Server Action: loginUser
 * Orang 1 - Authentication
 *
 * Alur:
 * 1. Rate limit check (maks 5x per IP dalam 15 menit)
 * 2. Cari user berdasarkan email
 * 3. Bandingkan password dengan bcrypt.compare()
 * 4. Jika valid, buat JWT session dan simpan ke HTTP-Only Cookie
 * 5. Trigger audit log ke Orang 3
 *
 * Cookie flags:
 * - httpOnly: true (mencegah pencurian token via XSS)
 * - secure: true di production
 * - sameSite: 'lax'
 * - maxAge: 7 hari
 *
 * Output (ke Orang 4 - Form UI):
 * - ActionResult<{ redirectTo: string }>
 */

import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit-logger";
import { createSession } from "@/lib/session";
import { decryptText } from "@/lib/crypto";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import bcrypt from "bcryptjs";
import { headers } from "next/headers";
import type { ActionResult, LoginInput } from "@/types/auth";

// ============================================================
// Server Action: Login
// ============================================================
export async function loginUser(
  input: LoginInput
): Promise<ActionResult<{ redirectTo: string }>> {
  // Ambil IP untuk rate limiting
  const headersList = await headers();
  const ip =
    headersList.get("x-forwarded-for")?.split(",")[0].trim() ??
    headersList.get("x-real-ip") ??
    "unknown";
  const userAgent = headersList.get("user-agent") ?? undefined;

  const rateLimitKey = `login:${ip}`;

  // 1. Cek rate limit
  const { allowed, remaining, resetAt } = checkRateLimit(rateLimitKey);
  if (!allowed) {
    const resetIn = Math.ceil((resetAt - Date.now()) / 60000);
    return {
      success: false,
      message: `Terlalu banyak percobaan login. Coba lagi dalam ${resetIn} menit.`,
    };
  }

  // 2. Validasi input dasar
  if (!input.email || !input.password) {
    return {
      success: false,
      message: "Email dan password wajib diisi.",
      fieldErrors: {
        email: !input.email ? "Email wajib diisi." : undefined,
        password: !input.password ? "Password wajib diisi." : undefined,
      },
    };
  }

  const email = input.email.toLowerCase().trim();

  try {
    // 3. Cari user berdasarkan email
    const user = await prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        name: true,
        email: true,
        passwordHash: true,
        roleId: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // 4. Gunakan waktu konstan agar tidak rentan timing attack.
    //    Hash di bawah adalah bcrypt valid (cost 12) dari password acak,
    //    jadi bcrypt.compare() benar-benar melakukan kerja penuh saat user
    //    tidak ditemukan — bukan hash palsu yang langsung gagal.
    const DUMMY_PASSWORD_HASH =
      "$2b$12$4YSJ39wZbDo/extbqwTezeexRy6bfWhzPU515taBNktOSS1qM8A/6";
    const passwordToCompare = user?.passwordHash ?? DUMMY_PASSWORD_HASH;
    const passwordMatch = await bcrypt.compare(input.password, passwordToCompare);

    if (!user || !passwordMatch) {
      // Audit (Orang 3): catat percobaan login gagal.
      try {
        await createAuditLog({
          action: "LOGIN_FAILED",
          resource: "Auth",
          details: { email },
          ipAddress: ip,
          userAgent,
        });
      } catch (auditError) {
        console.error(
          "[loginUser] Failed to record LOGIN_FAILED:",
          auditError
        );
      }

      console.warn(
        `[loginUser] Login gagal untuk email: ${email} | IP: ${ip} | UA: ${userAgent ?? "-"} | Sisa percobaan: ${remaining}`
      );
      return {
        success: false,
        message: "Email atau password salah.",
      };
    }

    // 5. Login berhasil — reset rate limit
    resetRateLimit(rateLimitKey);

    // 6. Buat session JWT dan simpan ke HTTP-Only Cookie
    const displayName = decryptText(user.name);
    const safeUser = {
      id: user.id,
      name: displayName,
      email: user.email,
      roleId: user.roleId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    await createSession(safeUser, input.remember === true);

    // Audit (Orang 3): catat login berhasil.
    try {
      await createAuditLog({
        action: "USER_LOGIN",
        resource: "Auth",
        userId: user.id,
        userName: displayName,
        details: { email },
        ipAddress: ip,
        userAgent,
      });
    } catch (auditError) {
      console.error(
        "[loginUser] Failed to record USER_LOGIN:",
        auditError
      );
    }

    return {
      success: true,
      message: `Selamat datang, ${displayName}!`,
      data: { redirectTo: "/" },
    };
  } catch (error) {
    console.error("[loginUser] Error:", error);
    return {
      success: false,
      message: "Terjadi kesalahan server. Silakan coba lagi.",
    };
  }
}
