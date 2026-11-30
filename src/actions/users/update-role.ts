"use server";

import { prisma } from "@/lib/prisma";

import {
  requirePermission,
  AuthenticationRequiredError,
  AuthorizationDeniedError,
} from "@/lib/auth-guards";

import {
  isAppRole,
} from "@/lib/permissions";

import {
  createAuditLog,
} from "@/lib/audit-logger";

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
    // 1. Pastikan pengguna terautentikasi
    // dan memiliki permission perubahan role.
    const actor = await requirePermission(
      "CAN_CHANGE_USER_ROLE"
    );

    // 2. Validasi ID target.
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

    // 3. Validasi role baru.
    if (!isAppRole(newRole)) {
      return {
        success: false,
        code: 400,
        message: "Role yang dipilih tidak valid.",
      };
    }

    // 4. Cegah pengguna mengubah role sendiri.
    if (actor.id === targetUserId) {
      return {
        success: false,
        code: 403,
        message: "Anda tidak dapat mengubah role sendiri.",
      };
    }

    // 5. Perubahan database dilakukan dalam transaksi.
    const result = await prisma.$transaction(
      async (tx) => {

        const target = await tx.user.findUnique({
          where: {
            id: targetUserId,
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

        // 6. Jangan sampai sistem kehilangan
        // seluruh administrator.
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

        // 7. Update role pengguna.
        const updatedUser = await tx.user.update({
          where: {
            id: targetUserId,
          },

          data: {
            roleId: newRole,
          },

          select: {
            id: true,
            roleId: true,
          },
        });

        return {
          status: "SUCCESS" as const,
          oldRole: target.roleId,
          newRole: updatedUser.roleId,
          targetUserId: target.id,
        };
      }
    );

    // 8. Penanganan hasil transaksi.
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
        message: "Role SUPER_ADMIN terakhir tidak dapat dihapus.",
      };
    }

    // 9. Catat audit log setelah perubahan berhasil.
    const actorName =
      "name" in actor &&
      typeof actor.name === "string"
        ? actor.name
        : actor.email;

    try {
      await createAuditLog({
        userId: actor.id,
        userName: actorName,

        action: "ROLE_CHANGE",
        resource: "User",

        details: {
          targetUserId: result.targetUserId,
          oldRole: result.oldRole,
          newRole: result.newRole,
        },
      });

    } catch (auditError) {

      console.error(
        "Gagal mencatat audit perubahan role:",
        auditError
      );

      return {
        success: false,
        code: 500,
        message:
          "Role sudah diperbarui, tetapi pencatatan audit gagal. Hubungi administrator.",
      };
    }

    return {
      success: true,
      code: 200,
      message: "Role pengguna berhasil diperbarui.",
    };

  } catch (error) {

    if (
      error instanceof AuthenticationRequiredError
    ) {
      return {
        success: false,
        code: 401,
        message: "Silakan login terlebih dahulu.",
      };
    }

    if (
      error instanceof AuthorizationDeniedError
    ) {
      return {
        success: false,
        code: 403,
        message: "Anda tidak memiliki izin untuk mengubah role.",
      };
    }

    console.error(
      "Update user role error:",
      error
    );

    return {
      success: false,
      code: 500,
      message: "Terjadi kesalahan pada server.",
    };
  }
}