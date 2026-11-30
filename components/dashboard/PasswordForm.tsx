"use client";

import { useActionState } from "react";
import {
  changePasswordAction,
  type ChangePasswordFormState,
} from "@/actions/auth/form-actions";

export default function PasswordForm() {
  const [state, formAction, pending] = useActionState<
    ChangePasswordFormState,
    FormData
  >(changePasswordAction, null);

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="font-heading text-lg font-bold text-primary-teal">
          Ubah Password
        </h2>
        <p className="mt-1 text-sm text-neutral-500">
          Gunakan password minimal 8 karakter. Sesi di perangkat lain akan dicabut.
        </p>
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="currentPassword" className="text-sm font-semibold text-neutral-700">
            Password lama
          </label>
          <input
            id="currentPassword"
            name="currentPassword"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Password saat ini"
            className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
          />
          {state && !state.success && state.fieldErrors?.currentPassword && (
            <p className="text-xs text-red-600">{state.fieldErrors.currentPassword}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="newPassword" className="text-sm font-semibold text-neutral-700">
            Password baru
          </label>
          <input
            id="newPassword"
            name="newPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Minimal 8 karakter"
            className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
          />
          {state && !state.success && state.fieldErrors?.newPassword && (
            <p className="text-xs text-red-600">{state.fieldErrors.newPassword}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="confirmPassword" className="text-sm font-semibold text-neutral-700">
            Konfirmasi password baru
          </label>
          <input
            id="confirmPassword"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            placeholder="Ulangi password baru"
            className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
          />
          {state && !state.success && state.fieldErrors?.confirmPassword && (
            <p className="text-xs text-red-600">{state.fieldErrors.confirmPassword}</p>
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
          {pending ? "Menyimpan..." : "Ubah password"}
        </button>
      </form>
    </section>
  );
}
