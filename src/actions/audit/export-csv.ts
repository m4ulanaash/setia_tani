"use server";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";
import type { ActionResult } from "@/types/auth";
import type { AuditLogItem, GetAuditLogsParams } from "./get-logs";

export interface ExportCsvResponse {
  filename: string;
  mimeType: string;
  csvContent: string;
  totalExported: number;
}

function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '""';
  }

  const raw =
    typeof value === "object"
      ? JSON.stringify(value)
      : String(value);

  // Cegah formula injection pada spreadsheet.
  const safe = /^[\u0000-\u0020]*[=+\-@]/.test(raw)
    ? `'${raw}`
    : raw;

  return `"${safe.replace(/"/g, '""')}"`;
}

export async function exportAuditLogsCsv(
  params: Omit<GetAuditLogsParams, "page" | "limit"> = {}
): Promise<ActionResult<ExportCsvResponse>> {
  try {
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
          "Akses ditolak: Hanya SUPER_ADMIN yang diizinkan mengekspor laporan audit.",
      };
    }

    import type { Prisma } from "@prisma/client";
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

    const logs: AuditLogItem[] = await prisma.auditLog.findMany({
      where: whereClause,
      orderBy: { createdAt: "desc" },
    });

    const headers = [
      "ID",
      "Timestamp (ISO)",
      "User ID",
      "User Name",
      "Action",
      "Resource",
      "Details",
      "IP Address",
      "User Agent",
    ];

    const rows: string[][] = logs.map((log: AuditLogItem) => [
      escapeCsvCell(log.id),
      escapeCsvCell(log.createdAt.toISOString()),
      escapeCsvCell(log.userId),
      escapeCsvCell(log.userName),
      escapeCsvCell(log.action),
      escapeCsvCell(log.resource),
      escapeCsvCell(log.details),
      escapeCsvCell(log.ipAddress),
      escapeCsvCell(log.userAgent),
    ]);

    const csvContent =
      "\uFEFF" +
      [
        headers.map(escapeCsvCell).join(","),
        ...rows.map((r: string[]) => r.join(",")),
      ].join("\n");

    const today = new Date().toISOString().slice(0, 10);
    const filename = `audit-log-export-${today}.csv`;

    return {
      success: true,
      message: "Laporan CSV audit log berhasil dibuat.",
      data: {
        filename,
        mimeType: "text/csv;charset=utf-8;",
        csvContent,
        totalExported: logs.length,
      },
    };
  } catch (error) {
    console.error("[exportAuditLogsCsv] Error:", error);
    return {
      success: false,
      message: "Terjadi kesalahan saat mengekspor data audit log ke CSV.",
    };
  }
}