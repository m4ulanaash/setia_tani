import type { Metadata } from "next";
import Link from "next/link";
import { getAuditLogs } from "@/actions/audit/get-logs";
import AuditFilters from "@/components/admin/AuditFilters";
import ExportCsvButton from "@/components/admin/ExportCsvButton";

export const metadata: Metadata = {
  title: "Audit Log - Setia Tani",
};

type AdminSearchParams = {
  page?: string;
  search?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
};

const ACTION_STYLE: Record<string, string> = {
  USER_LOGIN: "bg-blue-100 text-blue-700",
  USER_LOGOUT: "bg-blue-100 text-blue-700",
  LOGIN_FAILED: "bg-red-100 text-red-700",
  REGISTER_SUCCESS: "bg-emerald-100 text-emerald-700",
  ROLE_CHANGE: "bg-purple-100 text-purple-700",
  PROFILE_UPDATE: "bg-amber-100 text-amber-700",
  PASSWORD_CHANGE: "bg-amber-100 text-amber-700",
  PASSWORD_RESET_REQUEST: "bg-amber-100 text-amber-700",
  PASSWORD_RESET_SUCCESS: "bg-emerald-100 text-emerald-700",
  AUDIT_EXPORT: "bg-teal-100 text-teal-800",
  DIGITAL_SIGNATURE_SIGN: "bg-indigo-100 text-indigo-700",
  DIGITAL_SIGNATURE_VERIFY: "bg-cyan-100 text-cyan-800",
};

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<AdminSearchParams>;
}) {
  const params = await searchParams;
  const filters = {
    search: params.search ?? "",
    action: params.action ?? "",
    startDate: params.startDate ?? "",
    endDate: params.endDate ?? "",
  };

  const result = await getAuditLogs({
    page: Number(params.page) || 1,
    limit: 20,
    ...filters,
  });

  const pageHref = (page: number) => {
    const query = new URLSearchParams();
    if (filters.search) query.set("search", filters.search);
    if (filters.action) query.set("action", filters.action);
    if (filters.startDate) query.set("startDate", filters.startDate);
    if (filters.endDate) query.set("endDate", filters.endDate);
    query.set("page", String(page));
    return `/admin/audit-logs?${query.toString()}`;
  };

  const meta = result.success ? result.data?.meta : undefined;
  const logs = result.success ? result.data?.logs ?? [] : [];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary-teal">
            Admin / Accounting
          </p>
          <h1 className="mt-1 font-heading text-2xl font-bold text-primary-teal">
            Audit Trail
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Riwayat seluruh aktivitas penting di sistem.
          </p>
        </div>
        <ExportCsvButton filters={filters} />
      </header>

      <AuditFilters current={filters} />

      {!result.success && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {result.message}
        </p>
      )}

      <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg-card text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Waktu</th>
                <th className="px-4 py-3 font-semibold">User</th>
                <th className="px-4 py-3 font-semibold">Aksi</th>
                <th className="px-4 py-3 font-semibold">Resource</th>
                <th className="px-4 py-3 font-semibold">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-slate-500">
                    Tidak ada log yang cocok dengan filter.
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr key={log.id} className="hover:bg-bg-card/60">
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">
                      {new Intl.DateTimeFormat("id-ID", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(log.createdAt))}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-700">
                      {log.userName ?? "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${ACTION_STYLE[log.action] ?? "bg-slate-100 text-slate-600"}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{log.resource}</td>
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      {log.ipAddress ?? "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {meta && (
        <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
          <p>
            Menampilkan {logs.length} dari {meta.totalCount} log &middot; Halaman {meta.currentPage} dari {meta.totalPages}
          </p>
          <div className="flex gap-2">
            <Link
              href={pageHref(Math.max(1, meta.currentPage - 1))}
              aria-disabled={meta.currentPage <= 1}
              className={`rounded-lg border px-3 py-1.5 font-semibold ${
                meta.currentPage <= 1
                  ? "pointer-events-none border-neutral-100 text-slate-300"
                  : "border-primary-teal text-primary-teal hover:bg-primary-teal hover:text-white"
              }`}
            >
              &larr; Prev
            </Link>
            <Link
              href={pageHref(Math.min(meta.totalPages, meta.currentPage + 1))}
              aria-disabled={meta.currentPage >= meta.totalPages}
              className={`rounded-lg border px-3 py-1.5 font-semibold ${
                meta.currentPage >= meta.totalPages
                  ? "pointer-events-none border-neutral-100 text-slate-300"
                  : "border-primary-teal text-primary-teal hover:bg-primary-teal hover:text-white"
              }`}
            >
              Next &rarr;
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
