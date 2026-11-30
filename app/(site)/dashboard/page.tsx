import { logoutAction } from "@/actions/auth/form-actions";
import { requireUser } from "@/lib/auth";
import ProfileForm from "@/components/dashboard/ProfileForm";
import PasswordForm from "@/components/dashboard/PasswordForm";

/**
 * Halaman dashboard user.
 * Berisi profil yang bisa diedit dan form ubah password.
 */

export default async function DashboardPage() {
  const user = await requireUser();
  const joinedAt = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(user.createdAt);

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-12">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-wide text-primary-teal">
            Dashboard
          </p>
          <h1 className="font-heading text-3xl font-bold text-primary-teal">
            Halo, {user.name}
          </h1>
          <p className="text-sm text-neutral-600">
            Kelola profil dan keamanan akun kamu di sini.
          </p>
        </div>
        <form action={logoutAction}>
          <button
            type="submit"
            className="rounded-xl border-2 border-primary-teal px-5 py-2.5 text-sm font-semibold text-primary-teal transition hover:bg-primary-teal hover:text-white"
          >
            Keluar
          </button>
        </form>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <ProfileForm
          name={user.name}
          email={user.email}
          roleId={user.roleId}
          createdAt={joinedAt}
        />
        <PasswordForm />
      </div>
    </main>
  );
}
