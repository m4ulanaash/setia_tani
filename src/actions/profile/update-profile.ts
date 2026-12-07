"use server";

/**
 * Server Action: perbarui profil user (nama & email).
 * Dipanggil dari halaman /dashboard oleh Orang 4.
 */

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import { createAuditLog } from "@/lib/audit-logger";
import { encryptText } from "@/lib/crypto";
import type { ActionResult } from "@/types/auth";

export interface UpdateProfileInput {
  name: string;
  email: string;
}

export async function updateProfile(
  input: UpdateProfileInput
): Promise<ActionResult<{ name: string; email: string }>> {
  const name = input.name?.trim() ?? "";
  const email = input.email?.toLowerCase().trim() ?? "";

  if (name.length < 2) {
    return {
      success: false,
      message: "Nama minimal 2 karakter.",
      fieldErrors: { name: "Nama minimal 2 karakter." },
    };
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return {
      success: false,
      message: "Format email tidak valid.",
      fieldErrors: { email: "Format email tidak valid." },
    };
  }

  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return { success: false, message: "Sesi tidak ditemukan. Silakan login lagi." };
    }

    // Email harus unik, kecuali milik user itu sendiri.
    const duplicate = await prisma.user.findFirst({
      where: { email, NOT: { id: currentUser.id } },
      select: { id: true },
    });

    if (duplicate) {
      return {
        success: false,
        message: "Email sudah digunakan oleh akun lain.",
        fieldErrors: { email: "Email ini sudah digunakan." },
      };
    }

    const updated = await prisma.user.update({
      where: { id: currentUser.id },
      data: { name: encryptText(name), email },
      select: { email: true },
    });

    await createAuditLog({
      userId: currentUser.id,
      userName: name,
      action: "PROFILE_UPDATE",
      resource: "User",
      details: {
        oldName: currentUser.name,
        newName: name,
        oldEmail: currentUser.email,
        newEmail: updated.email,
      },
    });

    return {
      success: true,
      message: "Profil berhasil diperbarui.",
      data: { name, email: updated.email },
    };
  } catch (error) {
    console.error("[updateProfile] Error:", error);
    return {
      success: false,
      message: "Gagal memperbarui profil. Silakan coba lagi.",
    };
  }
}
