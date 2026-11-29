"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[app/error]", error);
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-bold text-neutral-800">
          Ada yang salah
        </h1>
        <p className="max-w-md text-sm text-neutral-600">
          Terjadi kesalahan saat memuat halaman ini. Coba muat ulang, kalau
          masih gagal kabari tim.
        </p>
        {error.digest && (
          <p className="text-xs text-neutral-400">
            Kode error: <code>{error.digest}</code>
          </p>
        )}
      </div>
      <button
        onClick={reset}
        className="rounded-xl bg-primary-teal px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
      >
        Coba Lagi
      </button>
    </main>
  );
}
