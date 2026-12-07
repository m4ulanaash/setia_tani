"use server";

import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { decryptJson, decryptNullable } from "@/lib/crypto";
import { signPayload, type SignedPayloadResult } from "@/lib/signature";

import {
  requirePermission,
  AuthenticationRequiredError,
  AuthorizationDeniedError,
} from "@/lib/auth-guards";

import {
  createAuditLog,
} from "@/lib/audit-logger";

import type { ActionResult } from "@/types/auth";

import type {
  AuditLogItem,
  GetAuditLogsParams,
} from "./get-logs";

const MAX_EXPORT = 50_000;

export interface ExportCsvResponse {
  filename: string;
  mimeType: string;
  csvContent: string;
  totalExported: number;
  truncated: boolean;
  digitalSignature: SignedPayloadResult | null;
}

/**
 * Melindungi CSV dari Formula Injection.
 */
function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) {
    return '""';
  }

  const raw =
    typeof value === "object"
      ? JSON.stringify(value)
      : String(value);

  // Formula Injection protection.
  const safe = /^[\s]*[=+\-@]/u.test(raw)
    ? `'${raw}`
    : raw;

  return `"${safe.replace(/"/g, '""')}"`;
}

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

  return new Date(
    Date.UTC(year, month - 1, nextDay) -
      7 * 60 * 60 * 1000
  );
}

export async function exportAuditLogsCsv(
  params: Omit<GetAuditLogsParams, "page" | "limit"> = {}
): Promise<ActionResult<ExportCsvResponse>> {

  // 1. Authorization.
  let actor;

  try {
    actor = await requirePermission(
      "CAN_VIEW_AUDIT_LOG"
    );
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
        message: "Anda tidak memiliki izin mengekspor audit log.",
      };
    }

    return {
      success: false,
      message: "Gagal memverifikasi hak akses.",
    };
  }

  try {
    // 2. Filter.
    const whereClause: Prisma.AuditLogWhereInput = {};

    if (params.action?.trim()) {
      whereClause.action = params.action.trim();
    }

    if (params.startDate) {
      const start = getJakartaBoundary(
        params.startDate,
        false
      );

      if (!start) {
        return {
          success: false,
          message: "Tanggal mulai tidak valid.",
        };
      }

      whereClause.createdAt = {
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
          message: "Tanggal akhir tidak valid.",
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

    // 3. Ambil maksimal MAX_EXPORT + 1 untuk mengetahui
    // apakah masih ada data yang belum diekspor.
    const rawLogs = await prisma.auditLog.findMany({
      where: whereClause,
      orderBy: {
        createdAt: "desc",
      },
      take: MAX_EXPORT + 1,
    });

    const truncated = rawLogs.length > MAX_EXPORT;

    const logs: AuditLogItem[] = rawLogs
      .slice(0, MAX_EXPORT)
      .map((log) => ({
        ...log,
        details: decryptJson(log.details),
        ipAddress: decryptNullable(log.ipAddress),
        userAgent: decryptNullable(log.userAgent),
      }));

    // 4. Header CSV.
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

    // 5. Konversi data.
    const rows = logs.map((log) => [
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
        ...rows.map((row) => row.join(",")),
      ].join("\r\n");

    // 6. Nama file berdasarkan tanggal WIB.
    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Jakarta",
    }).format(new Date());

    const filename = `audit-log-export-${today}.csv`;

    // 6b. Digital signature (Ed25519) atas konten CSV ekspor (opsional jika key tersedia).
    let digitalSignature: SignedPayloadResult | null = null;
    try {
      digitalSignature = signPayload(csvContent);
    } catch {
      digitalSignature = null;
    }

    // 7. Catat aktivitas ekspor.
    // Pastikan AUDIT_EXPORT ditambahkan ke daftar action
    // yang didukung oleh audit-logger.ts.
    await createAuditLog({
      userId: actor.id,
      userName: actor.name ?? actor.email,
      action: "AUDIT_EXPORT",
      resource: "AuditLog",
      details: {
        totalExported: logs.length,
        truncated,
        signed: digitalSignature !== null,
        signatureSha256: digitalSignature?.sha256 ?? null,
        filters: {
          action: params.action ?? null,
          startDate: params.startDate ?? null,
          endDate: params.endDate ?? null,
          search: params.search ?? null,
        },
      },
    });

    return {
      success: true,
      message: truncated
        ? `Berhasil mengekspor ${logs.length} data. Ekspor dibatasi maksimal ${MAX_EXPORT} record.`
        : "Laporan CSV audit log berhasil dibuat.",
      data: {
        filename,
        mimeType: "text/csv;charset=utf-8;",
        csvContent,
        totalExported: logs.length,
        truncated,
        digitalSignature,
      },
    };

  } catch (error) {
    console.error("[exportAuditLogsCsv] Error:", error);

    return {
      success: false,
      message:
        "Terjadi kesalahan saat mengekspor audit log.",
    };
  }
}