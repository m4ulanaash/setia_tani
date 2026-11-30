"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  registerAction,
  type RegisterFormState,
} from "@/actions/auth/form-actions";

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState<
    RegisterFormState,
    FormData
  >(registerAction, null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const succeeded = state?.success === true;
  const passwordsMatch = password === confirmPassword;
  const showMatchHint = confirmPassword.length > 0;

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
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Minimal 8 karakter"
          className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
        />
        <p className={`text-xs ${password.length > 0 && password.length < 8 ? "text-amber-600" : "text-slate-400"}`}>
          {password.length > 0 && password.length < 8
            ? `${8 - password.length} karakter lagi dibutuhkan`
            : "Minimal 8 karakter"}
        </p>
        {state && !state.success && state.fieldErrors?.password && (
          <p className="text-xs text-red-600">{state.fieldErrors.password}</p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="confirmPassword"
          className="text-sm font-semibold text-neutral-700"
        >
          Konfirmasi Password
        </label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          autoComplete="new-password"
          required
          minLength={8}
          value={confirmPassword}
          onChange={(event) => setConfirmPassword(event.target.value)}
          placeholder="Ulangi password"
          className={`rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:ring-2 ${
            showMatchHint && !passwordsMatch
              ? "border-red-300 focus:border-red-400 focus:ring-red-100"
              : "border-neutral-200 focus:border-primary-teal focus:ring-primary-teal/20"
          }`}
        />
        {showMatchHint && (
          <p className={`text-xs ${passwordsMatch ? "text-emerald-600" : "text-red-600"}`}>
            {passwordsMatch ? "✓ Password cocok" : "✗ Password belum cocok"}
          </p>
        )}
        {state && !state.success && state.fieldErrors?.confirmPassword && (
          <p className="text-xs text-red-600">{state.fieldErrors.confirmPassword}</p>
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
