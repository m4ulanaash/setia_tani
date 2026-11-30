import { headers } from "next/headers";
import { prisma } from "./prisma";

export type AuditAction =
  | "USER_LOGIN"
  | "USER_LOGOUT"
  | "LOGIN_FAILED"
  | "REGISTER_SUCCESS"
  | "CREATE_PRODUCT"
  | "UPDATE_PRODUCT"
  | "DELETE_PRODUCT"
  | "ROLE_CHANGE"
  | "PROFILE_UPDATE"
  | "PASSWORD_CHANGE"
  | "PASSWORD_RESET_REQUEST"
  | "PASSWORD_RESET_SUCCESS"
  | (string & {});

export interface CreateAuditLogInput {
  userId?: string | null;
  userName?: string | null;
  action: AuditAction;
  resource: string;
  details?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

type AuditDetailsJson = Parameters<
  typeof prisma.auditLog.create
>[0]["data"]["details"];

/**
 * Helper terpusat untuk mencatat aktivitas pengguna (Audit Trail).
 * Error pada proses logging tidak akan menghentikan transaksi utama.
 */
export async function createAuditLog(data: CreateAuditLogInput): Promise<void> {
  try {
    let resolvedIp = data.ipAddress ?? null;
    let resolvedUserAgent = data.userAgent ?? null;

    if (!resolvedIp || !resolvedUserAgent) {
      try {
        const headerList = await headers();
        if (!resolvedIp) {
          const forwardedFor = headerList.get("x-forwarded-for");
          const realIp = headerList.get("x-real-ip");
          resolvedIp = forwardedFor
            ? forwardedFor.split(",")[0].trim()
            : realIp ?? "127.0.0.1";
        }
        if (!resolvedUserAgent) {
          resolvedUserAgent = headerList.get("user-agent") ?? "Unknown";
        }
      } catch {
        resolvedIp = resolvedIp ?? "127.0.0.1";
        resolvedUserAgent = resolvedUserAgent ?? "System/Script";
      }
    }

    await prisma.auditLog.create({
      data: {
        userId: data.userId ?? null,
        userName: data.userName ?? null,
        action: data.action,
        resource: data.resource,
        details: (data.details as AuditDetailsJson) ?? undefined,
        ipAddress: resolvedIp,
        userAgent: resolvedUserAgent,
      },
    });
  } catch (error) {
    console.error("[AuditLogger] Gagal menyimpan audit log:", error);
  }
}