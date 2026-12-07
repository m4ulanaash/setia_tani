"use server";

/**
 * Server Action: registerUser
 * Orang 1 - Authentication
 *
 * Alur:
 * 1. Validasi input (email format, password minimal 8 karakter)
 * 2. Cek duplikasi email
 * 3. Hash password dengan bcryptjs (salt rounds: 12)
 * 4. Simpan user ke database dengan default role: "USER"
 *
 * Output (ke Orang 4 - Form UI):
 * - ActionResult<{ userId: string }>
 */

import { prisma } from "@/lib/prisma";
import { createAuditLog } from "@/lib/audit-logger";
import { encryptText } from "@/lib/crypto";
import bcrypt from "bcryptjs";
import type { ActionResult, RegisterInput } from "@/types/auth";
import { Prisma } from "@prisma/client";

// ============================================================
// Validasi Input
// ============================================================
function validateRegisterInput(input: RegisterInput): {
  valid: boolean;
  fieldErrors?: Partial<Record<keyof RegisterInput, string>>;
} {
  const fieldErrors: Partial<Record<keyof RegisterInput, string>> = {};

  if (!input.name || input.name.trim().length < 2) {
    fieldErrors.name = "Nama minimal 2 karakter.";
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!input.email || !emailRegex.test(input.email)) {
    fieldErrors.email = "Format email tidak valid.";
  }

  if (!input.password || input.password.length < 8) {
    fieldErrors.password = "Password minimal 8 karakter.";
  }

  if (input.password !== input.confirmPassword) {
    fieldErrors.confirmPassword = "Konfirmasi password tidak cocok.";
  }

  if (
    input.password &&
    Buffer.byteLength(input.password, "utf8") > 72
  ) {
    fieldErrors.password = "Password maksimal 72 byte.";
  }

  if (input.name && input.name.length > 100) {
    fieldErrors.name = "Nama maksimal 100 karakter.";
  }

  if (input.email && input.email.length > 254) {
    fieldErrors.email = "Email maksimal 254 karakter.";
  }

  return {
    valid: Object.keys(fieldErrors).length === 0,
    fieldErrors,
  };
}

// ============================================================
// Server Action: Register
// ============================================================
export async function registerUser(
  input: RegisterInput
): Promise<ActionResult<{ userId: string }>> {
  // 1. Sanitasi
  const sanitized: RegisterInput = {
    name: input.name?.trim() ?? "",
    email: input.email?.toLowerCase().trim() ?? "",
    password: input.password ?? "",
    confirmPassword: input.confirmPassword ?? "",
  };

  // 2. Validasi
  const { valid, fieldErrors } = validateRegisterInput(sanitized);
  if (!valid) {
    return {
      success: false,
      message: "Data yang dimasukkan tidak valid.",
      fieldErrors,
    };
  }

  try {
    // 3. Cek duplikasi email
    const existingUser = await prisma.user.findUnique({
      where: { email: sanitized.email },
      select: { id: true },
    });

    if (existingUser) {
      return {
        success: false,
        message: "Email sudah terdaftar.",
        fieldErrors: { email: "Email ini sudah digunakan, silakan login." },
      };
    }

    // 4. Hash password (salt rounds: 12 untuk keamanan lebih baik)
    const passwordHash = await bcrypt.hash(sanitized.password, 12);

    // 5. Simpan ke database
    // roleId default "USER" — Orang 2 akan sinkronisasi enum ini
    // Data at rest: nama lengkap dienkripsi AES-256-GCM sebelum disimpan ke DB
    const newUser = await prisma.user.create({
      data: {
        name: encryptText(sanitized.name),
        email: sanitized.email,
        passwordHash,
        roleId: "USER",
      },
      select: { id: true },
    });

    // Audit (Orang 3): catat pendaftaran berhasil.
    // Email disimpan di `details` karena tabel AuditLog tidak punya kolom email.
    try {
      await createAuditLog({
        action: "REGISTER_SUCCESS",
        resource: "Auth",
        userId: newUser.id,
        userName: sanitized.name,
        details: {
          email: sanitized.email,
        },
      });
    } catch (auditError) {
      console.error(
        "[registerUser] Failed to record REGISTER_SUCCESS:",
        auditError
      );
    }

    return {
      success: true,
      message: "Akun berhasil dibuat! Silakan login.",
      data: { userId: newUser.id },
    };
  } catch (error) {
    console.error("[registerUser] Error:", error);
    return {
      success: false,
      message: "Terjadi kesalahan server. Silakan coba lagi.",
    };
  }
}
