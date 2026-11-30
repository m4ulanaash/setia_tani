"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  forgotPasswordAction,
  type ForgotPasswordFormState,
} from "@/actions/auth/form-actions";

export default function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState<
    ForgotPasswordFormState,
    FormData
  >(forgotPasswordAction, null);

  const resetUrl = state?.success ? state.data?.resetUrl : null;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-semibold text-neutral-700">
          Email terdaftar
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="nama@email.com"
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
        <div className="space-y-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <p>{state.message}</p>
          {resetUrl ? (
            <div className="rounded-lg border border-emerald-200 bg-white p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-emerald-700">
                Mode development — link reset:
              </p>
              <Link
                href={resetUrl}
                className="break-all font-semibold text-primary-teal underline"
              >
                {resetUrl}
              </Link>
              <p className="mt-2 text-xs text-neutral-500">
                Di production, link ini akan dikirim ke email kamu.
              </p>
            </div>
          ) : (
            <p className="text-xs">Email tersebut tidak ditemukan di sistem.</p>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-xl bg-primary-teal px-5 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Mengirim..." : "Kirim link reset"}
      </button>

      <p className="text-center text-sm text-neutral-600">
        <Link href="/login" className="font-semibold text-primary-teal hover:underline">
          &larr; Kembali ke halaman masuk
        </Link>
      </p>
    </form>
  );
}
