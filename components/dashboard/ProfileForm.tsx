"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  updateProfileAction,
  type UpdateProfileFormState,
} from "@/actions/auth/form-actions";

interface ProfileFormProps {
  name: string;
  email: string;
  roleId: string;
  createdAt: string;
}

export default function ProfileForm({
  name,
  email,
  roleId,
  createdAt,
}: ProfileFormProps) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<
    UpdateProfileFormState,
    FormData
  >(updateProfileAction, null);

  useEffect(() => {
    if (state?.success) router.refresh();
  }, [state, router]);

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="font-heading text-lg font-bold text-primary-teal">
          Profil Saya
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          Perbarui nama dan email yang terhubung dengan akun kamu.
        </p>
      </div>

      <div className="mb-6 flex items-center gap-4 rounded-xl bg-bg-card p-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-teal text-lg font-bold text-white">
          {name.charAt(0).toUpperCase()}
        </span>
        <div>
          <p className="font-semibold text-slate-700">{name}</p>
          <p className="text-xs text-slate-500">
            {roleId} &middot; Bergabung {createdAt}
          </p>
        </div>
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-name" className="text-sm font-semibold text-neutral-700">
            Nama lengkap
          </label>
          <input
            id="profile-name"
            name="name"
            type="text"
            required
            minLength={2}
            defaultValue={name}
            className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
          />
          {state && !state.success && state.fieldErrors?.name && (
            <p className="text-xs text-red-600">{state.fieldErrors.name}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-email" className="text-sm font-semibold text-neutral-700">
            Email
          </label>
          <input
            id="profile-email"
            name="email"
            type="email"
            required
            defaultValue={email}
            className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
          />
          {state && !state.success && state.fieldErrors?.email && (
            <p className="text-xs text-red-600">{state.fieldErrors.email}</p>
          )}
        </div>

        {state && !state.success && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.message}
          </p>
        )}

        {state?.success && (
          <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="rounded-xl bg-primary-teal px-5 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </form>
    </section>
  );
}
