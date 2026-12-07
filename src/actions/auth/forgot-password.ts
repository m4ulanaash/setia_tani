"use server";

/**
 * Server Action: permintaan reset password.
 *
 * Token sekali pakai disimpan di tabel password_reset_tokens dengan masa
 * berlaku 1 jam. Karena proyek belum terhubung ke layanan email, link reset
 * dikembalikan ke UI untuk ditampilkan (mode development).
 * Saat production, kirim link ini lewat email.
 */

import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit-logger";
import { decryptText } from "@/lib/crypto";
import type { ActionResult } from "@/types/auth";

const RESET_TOKEN_DURATION_MS = 60 * 60 * 1000; // 1 jam

export interface ForgotPasswordResult {
  resetUrl: string | null;
}

export async function requestPasswordReset(
  emailInput: string
): Promise<ActionResult<ForgotPasswordResult>> {
  const email = emailInput?.toLowerCase().trim() ?? "";

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      success: false,
      message: "Format email tidak valid.",
      fieldErrors: { email: "Format email tidak valid." },
    };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, name: true },
    });

    // Tetap balas sukses walau email tidak terdaftar (anti user-enumeration).
    if (!user) {
      return {
        success: true,
        message:
          "Jika email terdaftar, link reset password sudah dikirim.",
        data: { resetUrl: null },
      };
    }

    const token = randomBytes(32).toString("hex");

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + RESET_TOKEN_DURATION_MS),
      },
    });

    await createAuditLog({
      userId: user.id,
      userName: decryptText(user.name),
      action: "PASSWORD_RESET_REQUEST",
      resource: "Auth",
      details: { email },
    });

    const resetUrl = `/reset-password?token=${token}`;
    console.log(`[forgot-password] Link reset untuk ${email}: ${resetUrl}`);

    return {
      success: true,
      message:
        "Jika email terdaftar, link reset password sudah dikirim.",
      data: { resetUrl },
    };
  } catch (error) {
    console.error("[requestPasswordReset] Error:", error);
    return {
      success: false,
      message: "Gagal memproses permintaan. Silakan coba lagi.",
    };
  }
}
