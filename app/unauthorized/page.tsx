import Link from "next/link";

export default function UnauthorizedPage() {
  return (
    <main className="min-h-screen flex items-center justify-center bg-[#F6FAF9] px-6">

      <div className="max-w-lg w-full text-center">

        <div className="text-7xl font-bold text-[#006767] mb-4">
          403
        </div>

        <h1 className="text-2xl font-bold text-gray-800 mb-3">
          Akses Ditolak
        </h1>

        <p className="text-gray-600 leading-relaxed mb-8">
          Maaf, akun Anda tidak memiliki izin
          untuk mengakses halaman ini.
          Silakan kembali atau hubungi administrator
          apabila Anda membutuhkan akses.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">

          <Link
            href="/"
            className="px-6 py-3 rounded-lg bg-[#006767] text-white font-semibold hover:bg-[#008282] transition"
          >
            Kembali ke Beranda
          </Link>

          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-lg border border-[#006767] text-[#006767] font-semibold hover:bg-teal-50 transition"
          >
            Dashboard
          </Link>

        </div>

      </div>

    </main>
  );
}