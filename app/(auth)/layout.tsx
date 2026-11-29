import Image from "next/image";
import Link from "next/link";

/**
 * Layout halaman auth (login & register).
 * Sengaja tanpa Navbar/Footer supaya fokus ke form.
 */
export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-bg-light px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center gap-4">
          <Link href="/" className="flex flex-col items-center gap-2">
            <Image
              src="/images/logo-setia-tani.png"
              alt="Logo Setia Tani"
              width={64}
              height={64}
              className="object-contain"
              priority
            />
            <span className="font-heading text-2xl font-black tracking-tighter text-primary-teal">
              SETIA TANI
            </span>
          </Link>
        </div>

        <div className="rounded-3xl border border-neutral-100 bg-white p-8 shadow-sm">
          {children}
        </div>

        <p className="mt-6 text-center text-sm text-neutral-500">
          <Link href="/" className="hover:text-primary-teal hover:underline">
            &larr; Kembali ke beranda
          </Link>
        </p>
      </div>
    </main>
  );
}
