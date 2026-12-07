import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { decryptText } from "@/lib/crypto";
import UserTable from "@/components/admin/UserTable";

export const metadata: Metadata = {
  title: "Kelola Pengguna - Setia Tani",
};

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      roleId: true,
      createdAt: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const formatted = users.map((user) => ({
    id: user.id,
    name: decryptText(user.name),
    email: user.email,
    role: user.roleId,
    createdAt: new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(user.createdAt),
  }));

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary-teal">
          Admin / Pengguna
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-primary-teal">
          Kelola Pengguna
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Lihat daftar akun dan ubah role mereka. Perubahan tercatat di audit log.
        </p>
      </header>

      <UserTable users={formatted} />
    </div>
  );
}
