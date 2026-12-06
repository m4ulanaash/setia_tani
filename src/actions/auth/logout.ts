"use server";

import { createAuditLog } from "@/lib/audit-logger";
import {
  getCurrentUser,
  deleteSession,
} from "@/lib/session";

import { redirect } from "next/navigation";
import type { ActionResult } from "@/types/auth";

export async function logoutUser(): Promise<ActionResult> {
  // 1. Ambil identitas sebelum session dihapus.
  let user = null;

  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error(
      "[logoutUser] Failed to retrieve user:",
      error
    );
  }

  // 2. Prioritaskan penghapusan session.
  try {
    await deleteSession();
  } catch (error) {
    console.error(
      "[logoutUser] Failed to delete session:",
      error
    );

    return {
      success: false,
      message: "Gagal mengakhiri sesi. Silakan coba lagi.",
    };
  }

  // 3. Catat audit setelah session berhasil dihapus.
  // Kegagalan audit tidak boleh membatalkan logout.
  try {
    await createAuditLog({
      action: "USER_LOGOUT",
      resource: "Auth",
      userId: user?.id ?? null,
      userName: user?.name ?? null,
      details: user?.email
        ? { email: user.email }
        : undefined,
    });
  } catch (error) {
    console.error(
      "[logoutUser] Audit logging failed:",
      error
    );
  }

  // 4. Redirect di luar try-catch.
  redirect("/");
}