import type { Metadata } from "next";
import { redirect } from "next/navigation";
import RegisterForm from "@/components/auth/RegisterForm";
import { getCurrentUser } from "@/lib/session";

export const metadata: Metadata = {
  title: "Daftar - Setia Tani",
};

export default async function RegisterPage() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return (
    <>
      <header className="mb-6 space-y-1">
        <h1 className="font-heading text-2xl font-bold text-primary-teal">
          Buat Akun
        </h1>
        <p className="text-sm text-neutral-600">
          Daftar untuk mengakses dashboard Setia Tani.
        </p>
      </header>
      <RegisterForm />
    </>
  );
}
