"use server";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { decryptJson, decryptNullable } from "@/lib/crypto";
import { getCurrentUser } from "@/lib/session";
import type { ActionResult } from "@/types/auth";

export interface GetAuditLogsParams {
  page?: number;
  limit?: number;
  startDate?: string | Date;
  endDate?: string | Date;
  action?: string;
  search?: string; // pencarian berdasarkan nama user atau resource
}

export interface AuditLogItem {
  id: string;
  userId: string | null;
  userName: string | null;
  action: string;
  resource: string;
  details: unknown;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: Date;
}

export interface GetAuditLogsResponse {
  logs: AuditLogItem[];
  meta: {
    totalCount: number;
    currentPage: number;
    totalPages: number;
    limit: number;
  };
}

/**
 * Server Action untuk mengambil daftar Audit Log dengan filter & pagination.
 * Proteksi: Hanya dapat diakses oleh user dengan role SUPER_ADMIN.
 */
export async function getAuditLogs(
  params: GetAuditLogsParams = {}
): Promise<ActionResult<GetAuditLogsResponse>> {
  try {
    // 1. Verifikasi sesi & proteksi akses khusus SUPER_ADMIN
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return {
        success: false,
        message: "Akses ditolak: Silakan login terlebih dahulu.",
      };
    }

    if (currentUser.roleId !== "SUPER_ADMIN") {
      return {
        success: false,
        message:
          "Akses ditolak: Hanya SUPER_ADMIN yang diizinkan melihat audit log.",
      };
    }

    // 2. Pengaturan Pagination
    const currentPage = Math.max(1, Number(params.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params.limit) || 20));
    const skip = (currentPage - 1) * limit;

    // 3. Penyusunan Filter Dinamis
    const whereClause: Prisma.AuditLogWhereInput = {};

    if (params.action && params.action.trim() !== "") {
      whereClause.action = params.action.trim();
    }

    if (params.startDate || params.endDate) {
      const createdAtFilter: { gte?: Date; lte?: Date } = {};

      if (params.startDate) {
        const start = new Date(params.startDate);
        if (!Number.isNaN(start.getTime())) {
          start.setHours(0, 0, 0, 0);
          createdAtFilter.gte = start;
        }
      }

      if (params.endDate) {
        const end = new Date(params.endDate);
        if (!Number.isNaN(end.getTime())) {
          end.setHours(23, 59, 59, 999);
          createdAtFilter.lte = end;
        }
      }

      if (Object.keys(createdAtFilter).length > 0) {
        whereClause.createdAt = createdAtFilter;
      }
    }

    if (params.search && params.search.trim() !== "") {
      const keyword = params.search.trim();
      whereClause.OR = [
        { userName: { contains: keyword, mode: "insensitive" } },
        { resource: { contains: keyword, mode: "insensitive" } },
      ];
    }

    // 4. Query total data & data halaman aktif secara paralel
    const [totalCount, logs] = await Promise.all([
      prisma.auditLog.count({ where: whereClause }),
      prisma.auditLog.findMany({
        where: whereClause,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
    ]);

    const decryptedLogs: AuditLogItem[] = logs.map((log) => ({
      ...log,
      details: decryptJson(log.details),
      ipAddress: decryptNullable(log.ipAddress),
      userAgent: decryptNullable(log.userAgent),
    }));

    const totalPages = Math.max(1, Math.ceil(totalCount / limit));

    return {
      success: true,
      message: "Data audit log berhasil diambil.",
      data: {
        logs: decryptedLogs,
        meta: {
          totalCount,
          currentPage,
          totalPages,
          limit,
        },
      },
    };
  } catch (error) {
    console.error("[getAuditLogs] Error:", error);
    return {
      success: false,
      message: "Terjadi kesalahan saat mengambil data audit log.",
    };
  }
}
