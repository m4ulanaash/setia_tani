"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  resetPasswordAction,
  type ResetPasswordFormState,
} from "@/actions/auth/form-actions";

export default function ResetPasswordForm({ token }: { token: string }) {
  const [state, formAction, pending] = useActionState<
    ResetPasswordFormState,
    FormData
  >(resetPasswordAction, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="token" value={token} />

      {!token && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          Token tidak ditemukan. Minta link reset terlebih dahulu.
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="password" className="text-sm font-semibold text-neutral-700">
          Password baru
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          placeholder="Minimal 8 karakter"
          className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
        />
        {state && !state.success && state.fieldErrors?.password && (
          <p className="text-xs text-red-600">{state.fieldErrors.password}</p>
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
        <div className="space-y-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <p>{state.message}</p>
          <Link href="/login" className="inline-block font-semibold text-primary-teal underline">
            Masuk sekarang &rarr;
          </Link>
        </div>
      )}

      <button
        type="submit"
        disabled={pending || !token}
        className="mt-2 rounded-xl bg-primary-teal px-5 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Menyimpan..." : "Simpan password baru"}
      </button>
    </form>
  );
}
