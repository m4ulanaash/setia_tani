import type { Metadata } from "next";
import ResetPasswordForm from "@/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset Password - Setia Tani",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;

  return (
    <>
      <header className="mb-6 space-y-1">
        <h1 className="font-heading text-2xl font-bold text-primary-teal">
          Reset Password
        </h1>
        <p className="text-sm text-neutral-600">
          Buat password baru untuk akun kamu.
        </p>
      </header>
      <ResetPasswordForm token={token ?? ""} />
    </>
  );
}
