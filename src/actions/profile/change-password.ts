"use server";

/**
 * Server Action: ubah password dengan verifikasi password lama.
 * Semua sesi lain dicabut setelah password berhasil diubah.
 */

import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser, verifySession } from "@/lib/session";
import { createAuditLog } from "@/lib/audit-logger";
import type { ActionResult } from "@/types/auth";

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export async function changePassword(
  input: ChangePasswordInput
): Promise<ActionResult> {
  const current = input.currentPassword ?? "";
  const next = input.newPassword ?? "";
  const confirm = input.confirmPassword ?? "";

  if (!current) {
    return {
      success: false,
      message: "Password lama wajib diisi.",
      fieldErrors: { currentPassword: "Password lama wajib diisi." },
    };
  }

  if (next.length < 8) {
    return {
      success: false,
      message: "Password baru minimal 8 karakter.",
      fieldErrors: { newPassword: "Password baru minimal 8 karakter." },
    };
  }

  if (next !== confirm) {
    return {
      success: false,
      message: "Konfirmasi password tidak cocok.",
      fieldErrors: { confirmPassword: "Password tidak cocok." },
    };
  }

  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Sesi tidak ditemukan. Silakan login lagi." };
    }

    const user = await prisma.user.findUnique({
      where: { id: currentUser.id },
      select: { passwordHash: true },
    });

    if (!user || !(await bcrypt.compare(current, user.passwordHash))) {
      return {
        success: false,
        message: "Password lama salah.",
        fieldErrors: { currentPassword: "Password lama salah." },
      };
    }

    const passwordHash = await bcrypt.hash(next, 12);

    await prisma.user.update({
      where: { id: currentUser.id },
      data: { passwordHash },
    });

    // Cabut sesi lain, biar device yang pernah login harus login ulang.
    const session = await verifySession();
    await prisma.session.deleteMany({
      where: {
        userId: currentUser.id,
        ...(session?.sessionId ? { token: { not: session.sessionId } } : {}),
      },
    });

    await createAuditLog({
      userId: currentUser.id,
      userName: currentUser.name,
      action: "PASSWORD_CHANGE",
      resource: "Auth",
      details: { email: currentUser.email },
    });

    return { success: true, message: "Password berhasil diubah." };
  } catch (error) {
    console.error("[changePassword] Error:", error);
    return {
      success: false,
      message: "Gagal mengubah password. Silakan coba lagi.",
    };
  }
}
