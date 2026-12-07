"use client";

import { useState } from "react";
import { exportAuditLogsCsv } from "@/actions/audit/export-csv";
import type { AuditFilterValues } from "./AuditFilters";

export default function ExportCsvButton({
  filters,
}: {
  filters: AuditFilterValues;
}) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signedInfo, setSignedInfo] = useState<{
    filename: string;
    sha256: string;
    keyFingerprint: string;
  } | null>(null);

  const handleExport = async () => {
    setPending(true);
    setError(null);
    setSignedInfo(null);
    try {
      const result = await exportAuditLogsCsv({
        search: filters.search,
        action: filters.action,
        startDate: filters.startDate,
        endDate: filters.endDate,
      });

      if (!result.success || !result.data) {
        setError(result.message);
        return;
      }

      const blob = new Blob([result.data.csvContent], {
        type: result.data.mimeType,
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.data.filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      if (result.data.digitalSignature) {
        setSignedInfo({
          filename: result.data.filename,
          sha256: result.data.digitalSignature.sha256,
          keyFingerprint: result.data.digitalSignature.keyFingerprint,
        });
      }
    } catch {
      setError("Gagal mengunduh laporan CSV.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="flex flex-col items-end gap-1.5">
      <button
        type="button"
        onClick={handleExport}
        disabled={pending}
        className="rounded-xl bg-primary-teal px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-60"
      >
        {pending ? "Menyiapkan..." : "Export CSV (Signed)"}
      </button>
      {signedInfo && (
        <p className="max-w-xs text-right font-mono text-[11px] text-emerald-700">
          Ed25519 Signed &middot; Key {signedInfo.keyFingerprint} &middot; SHA-256{" "}
          {signedInfo.sha256.slice(0, 12)}...
        </p>
      )}
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
