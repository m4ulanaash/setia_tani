"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  updateRoleAction,
  type UpdateRoleFormState,
} from "@/actions/users/form-actions";
import { useActionState } from "react";

export interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

const ROLES = ["SUPER_ADMIN", "STAFF", "USER"] as const;

const ROLE_STYLE: Record<string, string> = {
  SUPER_ADMIN: "bg-purple-100 text-purple-700",
  STAFF: "bg-blue-100 text-blue-700",
  USER: "bg-slate-100 text-slate-600",
};

function RoleChangeForm({
  user,
  onDone,
}: {
  user: UserRow;
  onDone: (message: string, success: boolean) => void;
}) {
  const [state, formAction, pending] = useActionState<UpdateRoleFormState, FormData>(
    updateRoleAction,
    null
  );

  useEffect(() => {
    if (state) onDone(state.message, state.success);
  }, [state, onDone]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="userId" value={user.id} />

      <div className="rounded-xl bg-bg-card p-4 text-sm">
        <p className="font-bold text-slate-700">{user.name}</p>
        <p className="text-xs text-slate-500">{user.email}</p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="role" className="text-sm font-semibold text-neutral-700">
          Role baru
        </label>
        <select
          id="role"
          name="role"
          defaultValue={user.role}
          className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
        >
          {ROLES.map((role) => (
            <option key={role} value={role}>
              {role}
            </option>
          ))}
        </select>
      </div>

      {state && !state.success && (
        <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => onDone("", false)}
          className="flex-1 rounded-xl border border-neutral-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-bg-card"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={pending}
          className="flex-1 rounded-xl bg-primary-teal px-4 py-2.5 text-sm font-semibold text-white hover:bg-primary-dark disabled:opacity-60"
        >
          {pending ? "Menyimpan..." : "Simpan role"}
        </button>
      </div>
    </form>
  );
}

export default function UserTable({ users }: { users: UserRow[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [toast, setToast] = useState<{ ok: boolean; message: string } | null>(null);

  const handleDone = useCallback(
    (message: string, success: boolean) => {
      if (message) setToast({ ok: success, message });
      if (success) {
        setEditing(null);
        router.refresh();
      } else if (!message) {
        // Dipanggil tombol Batal: tutup modal tanpa pesan.
        setEditing(null);
      }
    },
    [router]
  );

  const filtered = useMemo(() => {
    const keyword = search.toLowerCase().trim();
    if (!keyword) return users;
    return users.filter(
      (user) =>
        user.name.toLowerCase().includes(keyword) ||
        user.email.toLowerCase().includes(keyword)
    );
  }, [users, search]);

  return (
    <>
      {toast && (
        <div
          className={`mb-4 flex items-center justify-between rounded-xl px-4 py-3 text-sm ${
            toast.ok
              ? "bg-emerald-50 text-emerald-800"
              : "bg-red-50 text-red-700"
          }`}
        >
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)} className="font-bold" aria-label="Tutup notifikasi">
            &times;
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
        <div className="border-b border-neutral-100 p-4">
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari nama atau email..."
            className="w-full max-w-sm rounded-xl border border-neutral-200 px-4 py-2.5 text-sm outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
          />
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg-card text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Pengguna</th>
                <th className="px-5 py-3 font-semibold">Role</th>
                <th className="px-5 py-3 font-semibold">Terdaftar</th>
                <th className="px-5 py-3 text-right font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-5 py-10 text-center text-slate-500">
                    Tidak ada pengguna yang cocok.
                  </td>
                </tr>
              ) : (
                filtered.map((user) => (
                  <tr key={user.id} className="hover:bg-bg-card/60">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-700">{user.name}</p>
                      <p className="text-xs text-slate-500">{user.email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${ROLE_STYLE[user.role] ?? "bg-slate-100 text-slate-600"}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-500">{user.createdAt}</td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => setEditing(user)}
                        className="rounded-lg border border-primary-teal px-3 py-1.5 text-xs font-semibold text-primary-teal hover:bg-primary-teal hover:text-white"
                      >
                        Ubah role
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {editing && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h2 className="mb-4 font-heading text-lg font-bold text-primary-teal">
              Ubah Role Pengguna
            </h2>
            <RoleChangeForm key={editing.id} user={editing} onDone={handleDone} />
          </div>
        </div>
      )}
    </>
  );
}
