"use server";

/**
 * Server Action: logoutUser
 * Orang 1 - Authentication
 *
 * Menghapus session cookie dari browser.
 * Dipanggil oleh Orang 4 (Form/Button Logout di UI).
 *
 * Catatan: redirect() sengaja dipanggil DI LUAR try/catch.
 * redirect() melempar error internal Next.js, jadi kalau berada di dalam
 * try/catch ia akan ikut tertangkap dan logout gagal redirect.
 */

import { createAuditLog } from "@/lib/audit-logger";
import { getCurrentUser, deleteSession } from "@/lib/session";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/types/auth";

export async function logoutUser(): Promise<ActionResult> {
  try {
    // Audit (Orang 3): ambil user SEBELUM sesi dihapus, lalu catat logout.
    const user = await getCurrentUser();
    await createAuditLog({
      action: "USER_LOGOUT",
      resource: "Auth",
      userId: user?.id ?? null,
      userName: user?.name ?? null,
      details: user?.email ? { email: user.email } : undefined,
    });

    // Hapus session cookie & record sesi di database.
    await deleteSession();
  } catch (error) {
    console.error("[logoutUser] Error:", error);
    return {
      success: false,
      message: "Gagal logout. Silakan coba lagi.",
    };
  }

  // Redirect ke halaman utama setelah logout
  redirect("/");
}
