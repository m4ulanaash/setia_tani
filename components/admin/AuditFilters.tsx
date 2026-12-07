"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export interface AuditFilterValues {
  search: string;
  action: string;
  startDate: string;
  endDate: string;
}

const ACTIONS = [
  ["", "Semua aksi"],
  ["USER_LOGIN", "Login berhasil"],
  ["USER_LOGOUT", "Logout"],
  ["LOGIN_FAILED", "Login gagal"],
  ["REGISTER_SUCCESS", "Registrasi"],
  ["ROLE_CHANGE", "Ubah role"],
  ["PROFILE_UPDATE", "Ubah profil"],
  ["PASSWORD_CHANGE", "Ubah password"],
  ["PASSWORD_RESET_REQUEST", "Request reset password"],
  ["PASSWORD_RESET_SUCCESS", "Reset password berhasil"],
  ["AUDIT_EXPORT", "Export CSV Audit Log"],
  ["DIGITAL_SIGNATURE_SIGN", "Tanda tangan digital (Sign)"],
  ["DIGITAL_SIGNATURE_VERIFY", "Verifikasi digital signature"],
  ["CREATE_PRODUCT", "Tambah produk"],
  ["UPDATE_PRODUCT", "Ubah produk"],
  ["DELETE_PRODUCT", "Hapus produk"],
];

export default function AuditFilters({
  current,
}: {
  current: AuditFilterValues;
}) {
  const router = useRouter();
  const [values, setValues] = useState<AuditFilterValues>(current);

  const apply = () => {
    const query = new URLSearchParams();
    if (values.search.trim()) query.set("search", values.search.trim());
    if (values.action) query.set("action", values.action);
    if (values.startDate) query.set("startDate", values.startDate);
    if (values.endDate) query.set("endDate", values.endDate);
    router.push(`/admin/audit-logs${query.size ? `?${query.toString()}` : ""}`);
  };

  const reset = () => {
    setValues({ search: "", action: "", startDate: "", endDate: "" });
    router.push("/admin/audit-logs");
  };

  const fieldClass =
    "rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20";

  return (
    <div className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-sm">
      <div className="grid gap-3 md:grid-cols-4">
        <input
          type="search"
          value={values.search}
          onChange={(event) => setValues({ ...values, search: event.target.value })}
          placeholder="Cari user / resource..."
          className={fieldClass}
        />
        <select
          value={values.action}
          onChange={(event) => setValues({ ...values, action: event.target.value })}
          className={fieldClass}
        >
          {ACTIONS.map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={values.startDate}
          onChange={(event) => setValues({ ...values, startDate: event.target.value })}
          className={fieldClass}
          aria-label="Tanggal mulai"
        />
        <input
          type="date"
          value={values.endDate}
          onChange={(event) => setValues({ ...values, endDate: event.target.value })}
          className={fieldClass}
          aria-label="Tanggal akhir"
        />
      </div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={apply}
          className="rounded-xl bg-primary-teal px-4 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
        >
          Terapkan filter
        </button>
        <button
          type="button"
          onClick={reset}
          className="rounded-xl border border-neutral-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-bg-card"
        >
          Reset
        </button>
      </div>
    </div>
  );
}
