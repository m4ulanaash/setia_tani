import type { Metadata } from "next";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = {
  title: "Lupa Password - Setia Tani",
};

export default function ForgotPasswordPage() {
  return (
    <>
      <header className="mb-6 space-y-1">
        <h1 className="font-heading text-2xl font-bold text-primary-teal">
          Lupa Password
        </h1>
        <p className="text-sm text-neutral-600">
          Masukkan email terdaftar untuk mendapatkan link reset password.
        </p>
      </header>
      <ForgotPasswordForm />
    </>
  );
}
