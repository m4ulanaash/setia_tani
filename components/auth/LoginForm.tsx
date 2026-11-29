"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { loginAction, type LoginFormState } from "@/actions/auth/form-actions";

export default function LoginForm() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<LoginFormState, FormData>(
    loginAction,
    null,
  );

  useEffect(() => {
    if (state?.success && state.data?.redirectTo) {
      router.replace(state.data.redirectTo);
      router.refresh();
    }
  }, [state, router]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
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
          autoComplete="current-password"
          required
          placeholder="••••••••"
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

      <button
        type="submit"
        disabled={pending}
        className="mt-2 rounded-xl bg-primary-teal px-5 py-3 font-semibold text-white transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending ? "Memproses..." : "Masuk"}
      </button>

      <p className="text-center text-sm text-neutral-600">
        Belum punya akun?{" "}
        <Link href="/register" className="font-semibold text-primary-teal hover:underline">
          Daftar di sini
        </Link>
      </p>
    </form>
  );
}
