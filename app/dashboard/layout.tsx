import { ReactNode } from "react";
import { requirePageRole } from "@/lib/auth-guards";

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requirePageRole([
    "SUPER_ADMIN",
    "STAFF",
  ]);

  return <>{children}</>;
}