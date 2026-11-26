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

import { deleteSession, getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";
import type { ActionResult } from "@/types/auth";

export async function logoutUser(): Promise<ActionResult> {
  try {
    // Ambil user sebelum logout untuk audit log
    const user = await getCurrentUser();

    // Hapus session cookie
    await deleteSession();

    // TODO (Orang 3): Log logout event
    // if (user) {
    //   await createAuditLog({ action: "USER_LOGOUT", resource: "Auth", userId: user.id, userName: user.name, email: user.email, timestamp: new Date() });
    // }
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
