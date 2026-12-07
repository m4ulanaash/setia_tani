"use server";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { decryptJson, decryptNullable } from "@/lib/crypto";
import {
  requirePermission,
  AuthenticationRequiredError,
  AuthorizationDeniedError,
} from "@/lib/auth-guards";

import type { ActionResult } from "@/types/auth";

export interface GetAuditLogsParams {
  page?: number;
  limit?: number;
  startDate?: string | Date;
  endDate?: string | Date;
  action?: string;
  search?: string;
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
 * Mengubah tanggal kalender menjadi batas waktu WIB.
 *
 * startDate: 00.00 WIB pada tanggal tersebut.
 * endDate: 00.00 WIB pada hari berikutnya (exclusive).
 */
function getJakartaBoundary(
  value: string | Date,
  isEnd: boolean
): Date | null {
  let dateString: string;

  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      return null;
    }

    dateString = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(value);
  } else {
    dateString = value.trim();
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(
    dateString
  );

  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const check = new Date(
    Date.UTC(year, month - 1, day)
  );

  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  const nextDay = isEnd ? day + 1 : day;

  // WIB = UTC+7.
  const timestamp =
    Date.UTC(year, month - 1, nextDay) -
    7 * 60 * 60 * 1000;

  return new Date(timestamp);
}

export async function getAuditLogs(
  params: GetAuditLogsParams = {}
): Promise<ActionResult<GetAuditLogsResponse>> {
  try {
    // 1. Authentication dan authorization.
    await requirePermission("CAN_VIEW_AUDIT_LOG");
  } catch (error) {
    if (error instanceof AuthenticationRequiredError) {
      return {
        success: false,
        message: "Silakan login terlebih dahulu.",
      };
    }

    if (error instanceof AuthorizationDeniedError) {
      return {
        success: false,
        message: "Anda tidak memiliki izin melihat audit log.",
      };
    }

    console.error("[getAuditLogs] Authorization error:", error);

    return {
      success: false,
      message: "Gagal memverifikasi hak akses.",
    };
  }

  try {
    // 2. Pagination.
    const requestedPage = Number(params.page ?? 1);
    const requestedLimit = Number(params.limit ?? 20);

    const currentPage =
      Number.isSafeInteger(requestedPage) &&
      requestedPage > 0
        ? Math.min(requestedPage, 1_000_000)
        : 1;

    const limit =
      Number.isSafeInteger(requestedLimit)
        ? Math.min(100, Math.max(1, requestedLimit))
        : 20;

    const skip = (currentPage - 1) * limit;

    // 3. Penyusunan Filter Dinamis
    const whereClause: Prisma.AuditLogWhereInput = {};

    if (params.action?.trim()) {
      whereClause.action = params.action.trim();
    }

    // 4. Filter tanggal.
    if (params.startDate) {
      const start = getJakartaBoundary(
        params.startDate,
        false
      );

      if (!start) {
        return {
          success: false,
          message: "Format tanggal mulai tidak valid. Gunakan YYYY-MM-DD.",
        };
      }

      whereClause.createdAt = {
        ...(
          typeof whereClause.createdAt === "object" &&
          whereClause.createdAt !== null
            ? whereClause.createdAt
            : {}
        ),
        gte: start,
      };
    }

    if (params.endDate) {
      const end = getJakartaBoundary(
        params.endDate,
        true
      );

      if (!end) {
        return {
          success: false,
          message: "Format tanggal akhir tidak valid. Gunakan YYYY-MM-DD.",
        };
      }

      const existingDateFilter =
        whereClause.createdAt as
          | Prisma.DateTimeFilter
          | undefined;

      whereClause.createdAt = {
        ...existingDateFilter,
        lt: end,
      };
    }

    const dateFilter = whereClause.createdAt as
      | Prisma.DateTimeFilter
      | undefined;

    if (
      dateFilter?.gte &&
      dateFilter.lt &&
      dateFilter.gte >= dateFilter.lt
    ) {
      return {
        success: false,
        message: "Tanggal mulai tidak boleh melewati tanggal akhir.",
      };
    }

    // 5. Pencarian.
    if (params.search?.trim()) {
      const keyword = params.search.trim().slice(0, 100);

      whereClause.OR = [
        {
          userName: {
            contains: keyword,
            mode: "insensitive",
          },
        },
        {
          resource: {
            contains: keyword,
            mode: "insensitive",
          },
        },
      ];
    }

    // 6. Query.
    const [totalCount, logs] = await Promise.all([
      prisma.auditLog.count({
        where: whereClause,
      }),

      prisma.auditLog.findMany({
        where: whereClause,
        orderBy: {
          createdAt: "desc",
        },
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

    const totalPages = Math.max(
      1,
      Math.ceil(totalCount / limit)
    );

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