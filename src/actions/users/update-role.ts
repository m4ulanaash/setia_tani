"use server";

import { prisma } from "@/lib/prisma";
import {
  requirePermission,
  AuthenticationRequiredError,
  AuthorizationDeniedError,
} from "@/lib/auth-guards";

import { isAppRole } from "@/lib/permissions";

import { Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { createAuditLog } from "@/lib/audit-logger";
import { encryptJson, encryptNullable } from "@/lib/crypto";
import { getCurrentUser } from "@/lib/session";

type UpdateRoleResult = {
  success: boolean;
  code: number;
  message: string;
};

export async function updateUserRole(
  targetUserId: string,
  newRole: string
): Promise<UpdateRoleResult> {
  try {
    // 1. Pastikan actor memiliki permission.
    const actor = await requirePermission(
      "CAN_CHANGE_USER_ROLE"
    );

    // 2. Validasi input.
    if (
      typeof targetUserId !== "string" ||
      targetUserId.trim().length === 0
    ) {
      return {
        success: false,
        code: 400,
        message: "ID pengguna tidak valid.",
      };
    }

    const normalizedId = targetUserId.trim();

    if (!isAppRole(newRole)) {
      return {
        success: false,
        code: 400,
        message: "Role yang dipilih tidak valid.",
      };
    }

    // 3. Cegah perubahan role sendiri.
    if (actor.id === normalizedId) {
      return {
        success: false,
        code: 403,
        message: "Anda tidak dapat mengubah role sendiri.",
      };
    }

    // 4. Ambil metadata request untuk audit.
    const headerList = await headers();

    const forwardedFor = headerList.get("x-forwarded-for");

    const ipAddress =
      forwardedFor?.split(",")[0]?.trim() ||
      headerList.get("x-real-ip") ||
      null;

    const userAgent =
      headerList.get("user-agent") || null;

    // 5. Perubahan role dan audit berada dalam
    // satu transaksi database.
    const result = await prisma.$transaction(
      async (tx) => {
        const target = await tx.user.findUnique({
          where: {
            id: normalizedId,
          },
          select: {
            id: true,
            name: true,
            email: true,
            roleId: true,
          },
        });

        if (!target) {
          return {
            status: "NOT_FOUND" as const,
          };
        }

        if (target.roleId === newRole) {
          return {
            status: "UNCHANGED" as const,
          };
        }

        // 6. Lindungi SUPER_ADMIN terakhir.
        if (
          target.roleId === "SUPER_ADMIN" &&
          newRole !== "SUPER_ADMIN"
        ) {
          const adminCount = await tx.user.count({
            where: {
              roleId: "SUPER_ADMIN",
            },
          });

          if (adminCount <= 1) {
            return {
              status: "LAST_ADMIN" as const,
            };
          }
        }

        // 7. Ubah role.
        const updatedUser = await tx.user.update({
          where: {
            id: normalizedId,
          },
          data: {
            roleId: newRole,
          },
          select: {
            id: true,
            roleId: true,
          },
        });

        // 8. Audit dicatat dalam transaksi yang sama (dienkripsi AES-256-GCM at rest).
        await tx.auditLog.create({
          data: {
            userId: actor.id,
            userName: actor.name ?? actor.email,

            action: "ROLE_CHANGE",
            resource: "User",

            details: encryptJson({
              targetUserId: updatedUser.id,
              targetEmail: target.email,
              oldRole: target.roleId,
              newRole: updatedUser.roleId,
            }),

            ipAddress: encryptNullable(ipAddress),
            userAgent: encryptNullable(userAgent),
          },
        });

        return {
          status: "SUCCESS" as const,
        };
      },
      {
        isolationLevel:
          Prisma.TransactionIsolationLevel.Serializable,
      }
    );

    // 9. Evaluasi hasil transaksi.
    if (result.status === "NOT_FOUND") {
      return {
        success: false,
        code: 404,
        message: "Pengguna tidak ditemukan.",
      };
    }

    if (result.status === "UNCHANGED") {
      return {
        success: true,
        code: 200,
        message: "Role pengguna tidak mengalami perubahan.",
      };
    }

    if (result.status === "LAST_ADMIN") {
      return {
        success: false,
        code: 403,
        message:
          "Role SUPER_ADMIN terakhir tidak dapat diturunkan.",
      };
    }

    return {
      success: true,
      code: 200,
      message: "Role pengguna berhasil diperbarui.",
    };
  } catch (error) {
    // Konflik transaksi karena perubahan bersamaan.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2034"
    ) {
      return {
        success: false,
        code: 409,
        message:
          "Terjadi perubahan data secara bersamaan. Silakan coba kembali.",
      };
    }

    if (error instanceof AuthenticationRequiredError) {
      return {
        success: false,
        code: 401,
        message: "Silakan login terlebih dahulu.",
      };
    }
    
    if (error instanceof AuthorizationDeniedError) {
      try {
        const deniedUser = await getCurrentUser();

        await createAuditLog({
          userId: deniedUser?.id ?? null,
          userName: deniedUser?.name ?? null,
          action: "ACCESS_DENIED",
          resource: "User",
          details: {
            attemptedAction: "CHANGE_USER_ROLE",
            targetUserId,
            reason: "INSUFFICIENT_PERMISSION",
          },
        });
      } catch (auditError) {
        console.error(
          "[updateUserRole] Failed to record ACCESS_DENIED:",
          auditError
        );
      }

      return {
        success: false,
        code: 403,
        message: "Anda tidak memiliki izin untuk mengubah role.",
      };
    }

    console.error("[updateUserRole] Error:", error);

    return {
      success: false,
      code: 500,
      message: "Terjadi kesalahan pada server.",
    };
  }
}
