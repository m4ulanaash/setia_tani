import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="font-heading text-6xl font-black text-primary-teal">404</p>
      <div className="space-y-2">
        <h1 className="font-heading text-2xl font-bold text-neutral-800">
          Halaman tidak ditemukan
        </h1>
        <p className="max-w-md text-sm text-neutral-600">
          Alamat yang kamu buka tidak ada atau sudah dipindahkan.
        </p>
      </div>
      <Link
        href="/"
        className="rounded-xl bg-primary-teal px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-dark"
      >
        Kembali ke Beranda
      </Link>
    </main>
  );
}
