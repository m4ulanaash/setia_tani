import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/auth/LoginForm";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Masuk - Setia Tani",
};

export default async function LoginPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <>
      <header className="mb-6 space-y-1">
        <h1 className="font-heading text-2xl font-bold text-primary-teal">
          Masuk
        </h1>
        <p className="text-sm text-neutral-600">
          Selamat datang kembali. Masuk untuk melanjutkan.
        </p>
      </header>
      <LoginForm />
    </>
  );
}
