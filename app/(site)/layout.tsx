import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/**
 * Layout untuk halaman publik (landing page, dashboard user).
 * Navbar dan Footer dipasang di sini supaya halaman baru otomatis konsisten.
 *
 * Sanity Studio sengaja di luar grup ini karena punya tampilan sendiri.
 */
export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <Navbar />
      <div className="flex-1 pt-20">{children}</div>
      <Footer />
    </>
  );
}
