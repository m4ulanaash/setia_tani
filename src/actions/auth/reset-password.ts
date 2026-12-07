"use server";

/**
 * Server Action: set password baru memakai token dari lupa password.
 * Token hanya bisa dipakai sekali dan kedaluwarsa setelah 1 jam.
 */

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit-logger";
import { decryptText } from "@/lib/crypto";
import type { ActionResult } from "@/types/auth";

export interface ResetPasswordInput {
  token: string;
  password: string;
  confirmPassword: string;
}

export async function resetPassword(
  input: ResetPasswordInput
): Promise<ActionResult> {
  const token = input.token?.trim() ?? "";
  const password = input.password ?? "";
  const confirmPassword = input.confirmPassword ?? "";

  if (!token) {
    return { success: false, message: "Token reset tidak ditemukan." };
  }

  if (password.length < 8) {
    return {
      success: false,
      message: "Password minimal 8 karakter.",
      fieldErrors: { password: "Password minimal 8 karakter." },
    };
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      message: "Konfirmasi password tidak cocok.",
      fieldErrors: { confirmPassword: "Password tidak cocok." },
    };
  }

  try {
    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    if (
      !resetToken ||
      resetToken.usedAt ||
      resetToken.expiresAt.getTime() <= Date.now()
    ) {
      return {
        success: false,
        message: "Link reset tidak valid atau sudah kedaluwarsa. Minta link baru.",
      };
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Semua operasi penting di satu transaksi supaya token tidak bisa dipakai ulang.
    await prisma.$transaction([
      prisma.user.update({
        where: { id: resetToken.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: resetToken.id },
        data: { usedAt: new Date() },
      }),
      prisma.session.deleteMany({ where: { userId: resetToken.userId } }),
    ]);

    await createAuditLog({
      userId: resetToken.user.id,
      userName: decryptText(resetToken.user.name),
      action: "PASSWORD_RESET_SUCCESS",
      resource: "Auth",
      details: { email: resetToken.user.email },
    });

    return {
      success: true,
      message: "Password berhasil direset. Silakan login dengan password baru.",
    };
  } catch (error) {
    console.error("[resetPassword] Error:", error);
    return {
      success: false,
      message: "Gagal mereset password. Silakan coba lagi.",
    };
  }
}
