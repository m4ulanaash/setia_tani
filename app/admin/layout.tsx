import Link from "next/link";
import { logoutAction } from "@/actions/auth/form-actions";
import { requirePageRole } from "@/lib/auth-guards";
import AdminNav from "@/components/admin/AdminNav";

/**
 * Layout khusus halaman admin.
 * requirePageRole() redirect ke /login atau /unauthorized bila role bukan SUPER_ADMIN.
 */
export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requirePageRole(["SUPER_ADMIN"]);

  return (
    <div className="flex min-h-screen flex-col bg-bg-light lg:flex-row">
      {/* Sidebar desktop */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-teal-50 bg-white p-5 lg:flex">
        <Link href="/" className="mb-8 flex items-center gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-teal font-heading text-lg font-black text-white">
            ST
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-heading text-base font-black tracking-tight text-primary-teal">
              SETIA TANI
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Admin Panel
            </span>
          </span>
        </Link>

        <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wide text-slate-400">
          Menu
        </p>
        <AdminNav />

        <div className="mt-auto space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center gap-3 rounded-xl bg-bg-card p-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-teal text-sm font-bold text-white">
              {user.name.charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-700">{user.name}</p>
              <p className="text-xs text-slate-500">Super Admin</p>
            </div>
          </div>
          <Link href="/" className="block rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-bg-card hover:text-primary-teal">
            &larr; Kembali ke beranda
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="w-full rounded-lg bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700">
              Keluar
            </button>
          </form>
        </div>
      </aside>

      {/* Header mobile */}
      <header className="border-b border-teal-50 bg-white lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Link href="/" className="font-heading text-base font-black text-primary-teal">
            SETIA TANI <span className="text-xs font-semibold text-slate-400">Admin</span>
          </Link>
          <form action={logoutAction}>
            <button type="submit" className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white">
              Keluar
            </button>
          </form>
        </div>
        <AdminNav variant="mobile" />
      </header>

      <main className="min-w-0 flex-1 p-5 lg:p-10">{children}</main>
    </div>
  );
}
