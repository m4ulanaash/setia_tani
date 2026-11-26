import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/session";
import { logoutAction } from "@/actions/auth/form-actions";

/**
 * Placeholder halaman dashboard — dibuat oleh Orang 1 supaya redirect
 * setelah login tidak 404. Silakan Orang 4 ganti isinya dengan UI sebenarnya.
 */
export default async function DashboardPage() {
  const user = await getCurrentUser();

  // Belum login → arahkan ke halaman login (dibuat Orang 4)
  if (!user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center gap-6 px-6 py-16">
      <header className="space-y-2">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary-teal">
          Dashboard
        </p>
        <h1 className="font-heading text-3xl font-bold text-primary-teal">
          Halo, {user.name}
        </h1>
        <p className="text-sm text-neutral-600">
          Halaman sementara. Login berhasil dan sesi kamu aktif.
        </p>
      </header>

      <dl className="grid gap-3 rounded-2xl bg-bg-card p-6 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="font-semibold text-neutral-700">Nama</dt>
          <dd className="text-neutral-600">{user.name}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="font-semibold text-neutral-700">Email</dt>
          <dd className="text-neutral-600">{user.email}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="font-semibold text-neutral-700">Role</dt>
          <dd className="rounded-full bg-primary-teal/10 px-3 py-0.5 font-semibold text-primary-teal">
            {user.roleId}
          </dd>
        </div>
      </dl>

      <form action={logoutAction}>
        <button
          type="submit"
          className="w-full rounded-xl bg-primary-teal px-5 py-3 font-semibold text-white transition hover:bg-primary-dark"
        >
          Keluar
        </button>
      </form>
    </main>
  );
}
