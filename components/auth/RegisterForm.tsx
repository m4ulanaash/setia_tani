"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  registerAction,
  type RegisterFormState,
} from "@/actions/auth/form-actions";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState<
    RegisterFormState,
    FormData
  >(registerAction, null);

  const succeeded = state?.success === true;

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className="text-sm font-semibold text-neutral-700">
          Nama Lengkap
        </label>
        <input
          id="name"
          name="name"
          type="text"
          autoComplete="name"
          required
          placeholder="Nama kamu"
          className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
        />
        {state && !state.success && state.fieldErrors?.name && (
          <p className="text-xs text-red-600">{state.fieldErrors.name}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="email" className="text-sm font-semibold text-neutral-700">
          Email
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

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="password"
          className="text-sm font-semibold text-neutral-700"
        >
          Password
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

      {state && !state.success && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      )}

      {succeeded && (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {state.message}{" "}
          <Link href="/login" className="font-semibold underline">
            Masuk sekarang
          </Link>
        </p>
      )}

      <button
        type="submit"
        disabled={pending || succeeded}
        className="mt-2 rounded-xl bg-primary-teal px-5 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Memproses..." : "Daftar"}
      </button>

      <p className="text-center text-sm text-neutral-600">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-semibold text-primary-teal hover:underline">
          Masuk di sini
        </Link>
      </p>
    </form>
  );
}
