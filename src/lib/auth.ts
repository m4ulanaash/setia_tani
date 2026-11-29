import "server-only";

import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import type { SafeUser } from "@/types/auth";

/**
 * Ambil user yang sedang login, atau redirect ke halaman login.
 *
 * Dipakai di halaman/route yang wajib login:
 *   const user = await requireUser();
 *
 * Tujuannya supaya guard auth tidak ditulis ulang di setiap halaman.
 */
export async function requireUser(): Promise<SafeUser> {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  return user;
}
