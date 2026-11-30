import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { getCurrentUser } from "@/lib/session";

/**
 * Layout untuk halaman publik (landing page, dashboard user).
 * Navbar dan Footer dipasang di sini supaya halaman baru otomatis konsisten.
 * Status login dibaca di server lalu dikirim ke Navbar agar tampilannya
 * langsung benar setelah redirect dari halaman login.
 */
export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <>
      <Navbar user={user ? { name: user.name, roleId: user.roleId } : null} />
      <div className="flex-1 pt-20">{children}</div>
      <Footer />
    </>
  );
}
