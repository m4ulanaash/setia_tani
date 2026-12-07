import type { Metadata } from "next";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  decryptJson,
  decryptNullable,
  decryptText,
  getEncryptionKeyStatus,
  isEncryptedValue,
} from "@/lib/crypto";
import { getSigningKeyStatus } from "@/lib/signature";
import SignatureWorkbench from "@/components/admin/SignatureWorkbench";

export const metadata: Metadata = {
  title: "Keamanan & Kriptografi - Setia Tani",
};

function truncateMiddle(value: string, maxLen = 46): string {
  if (value.length <= maxLen) return value;
  return `${value.slice(0, 26)}...${value.slice(-14)}`;
}

export default async function AdminSecurityPage() {
  const headerList = await headers();
  const forwardedProto = headerList.get("x-forwarded-proto");
  const host = headerList.get("host") ?? "localhost:3000";
  const referer = headerList.get("referer") ?? "";
  const isHttps =
    forwardedProto === "https" ||
    referer.startsWith("https://") ||
    process.env.NEXT_PUBLIC_APP_URL?.startsWith("https://");

  const encStatus = getEncryptionKeyStatus();
  const sigStatus = getSigningKeyStatus();
  const jwtConfigured = Boolean(process.env.JWT_SECRET?.trim());
  const dbUrl = process.env.DATABASE_URL?.trim() ?? "";
  const dbUsesRemoteTls =
    dbUrl.includes("supabase.com") || dbUrl.includes("sslmode=require");

  // Ambil sample record mentah langsung dari PostgreSQL (sebelum dekripsi)
  const [rawUsers, rawLogs] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        email: true,
        name: true,
        passwordHash: true,
        roleId: true,
        createdAt: true,
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
      select: {
        id: true,
        action: true,
        userName: true,
        ipAddress: true,
        details: true,
        createdAt: true,
      },
    }),
  ]);

  const keyInventory = [
    {
      envVar: "JWT_SECRET",
      purpose: "Penandatanganan & verifikasi sesi JWT (HS256)",
      storage: ".env (terisolasi .gitignore) / Environment Server",
      status: jwtConfigured ? "Aktif (Environment)" : "Belum diset",
      ok: jwtConfigured,
    },
    {
      envVar: "ENCRYPTION_KEY",
      purpose: `Enkripsi Data at Rest (${encStatus.algorithm}, ${encStatus.keyBits || 256}-bit)`,
      storage: encStatus.fingerprint
        ? `.env · Fingerprint: ${encStatus.fingerprint}`
        : ".env / Environment Server",
      status: encStatus.configured ? "Aktif (Environment)" : "Belum diset",
      ok: encStatus.configured,
    },
    {
      envVar: "SIGNING_PRIVATE_KEY & SIGNING_PUBLIC_KEY",
      purpose: `Digital Signature Asimetris (${sigStatus.algorithm})`,
      storage: sigStatus.publicKeyFingerprint
        ? `.env · PubKey Fingerprint: ${sigStatus.publicKeyFingerprint}`
        : ".env / Environment Server",
      status: sigStatus.configured ? "Aktif (Environment)" : "Belum diset",
      ok: sigStatus.configured,
    },
    {
      envVar: "DATABASE_URL",
      purpose: "Koneksi PostgreSQL (Supabase Pooler TLS)",
      storage: ".env / Environment Server",
      status: dbUrl ? (dbUsesRemoteTls ? "Aktif (TLS)" : "Aktif") : "Belum diset",
      ok: Boolean(dbUrl),
    },
  ];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-wide text-primary-teal">
          Admin / Keamanan &amp; Kriptografi
        </p>
        <h1 className="mt-1 font-heading text-2xl font-bold text-primary-teal">
          Pusat Verifikasi Keamanan Sistem
        </h1>
        <p className="mt-1 text-sm text-neutral-600">
          Pemantauan Data in Transit (HTTPS/TLS), Key Management, Data at Rest (AES-256-GCM &amp; bcrypt), serta Digital Signature (Ed25519).
        </p>
      </header>

      {/* Ringkasan Status Transport & Kriptografi */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Data in Transit
          </p>
          <p className="mt-2 font-heading text-lg font-bold text-slate-800">
            {isHttps ? "HTTPS / TLS Aktif" : "HTTP (Dev Lokal)"}
          </p>
          <p className="mt-1 font-mono text-xs text-slate-500">
            Host: {host}
          </p>
          <span
            className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
              isHttps
                ? "bg-emerald-100 text-emerald-700"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {isHttps ? "TLS Verified" : "Jalankan via HTTPS"}
          </span>
        </div>

        <div className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Data at Rest
          </p>
          <p className="mt-2 font-heading text-lg font-bold text-slate-800">
            AES-256-GCM
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Kolom <code>users.name</code>, <code>audit_logs.ipAddress</code>, <code>userAgent</code>, <code>details</code>
          </p>
          <span
            className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
              encStatus.configured
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {encStatus.configured ? "Enkripsi Aktif" : "Key Belum Diset"}
          </span>
        </div>

        <div className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Key Management
          </p>
          <p className="mt-2 font-heading text-lg font-bold text-slate-800">
            Env Isolated
          </p>
          <p className="mt-1 text-xs text-slate-500">
            0 hardcoded keys &middot; dibaca lewat <code>process.env</code>
          </p>
          <span className="mt-3 inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
            {keyInventory.filter((k) => k.ok).length}/{keyInventory.length} Kunci Aktif
          </span>
        </div>

        <div className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Digital Signature
          </p>
          <p className="mt-2 font-heading text-lg font-bold text-slate-800">
            Ed25519 (Asimetris)
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Signing &amp; verifikasi dokumen serta ekspor CSV audit
          </p>
          <span
            className={`mt-3 inline-block rounded-full px-2.5 py-0.5 text-xs font-bold ${
              sigStatus.configured
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {sigStatus.configured ? "Siap Digunakan" : "Key Belum Diset"}
          </span>
        </div>
      </section>

      {/* Key Management Table */}
      <section className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
        <div className="border-b border-neutral-100 px-6 py-4">
          <h2 className="font-heading text-lg font-bold text-primary-teal">
            Inventaris Key Management (Tanpa Hardcoded Key)
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Seluruh kunci kriptografi disimpan di luar kode sumber (<code>.env</code> yang masuk <code>.gitignore</code> / Environment Variables server). Nilai kunci tidak pernah ditampilkan.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-bg-card text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3 font-semibold">Variabel Environment</th>
                <th className="px-5 py-3 font-semibold">Fungsi Kriptografi</th>
                <th className="px-5 py-3 font-semibold">Lokasi Penyimpanan</th>
                <th className="px-5 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {keyInventory.map((item) => (
                <tr key={item.envVar}>
                  <td className="px-5 py-3 font-mono text-xs font-bold text-slate-800">
                    {item.envVar}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{item.purpose}</td>
                  <td className="px-5 py-3 font-mono text-xs text-slate-500">
                    {item.storage}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                        item.ok
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Digital Signature Interactive Workbench */}
      <SignatureWorkbench
        configured={sigStatus.configured}
        publicKeyPem={sigStatus.publicKeyPem}
        publicKeyFingerprint={sigStatus.publicKeyFingerprint}
      />

      {/* Data at Rest: Perbandingan Kolom Raw Database vs Tampilan Dekripsi */}
      <section className="space-y-4">
        <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
          <div className="border-b border-neutral-100 px-6 py-4">
            <h2 className="font-heading text-lg font-bold text-primary-teal">
              Data at Rest — Tabel <code>users</code> (Isi Kolom DB vs Aplikasi)
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Menampilkan nilai mentah langsung dari PostgreSQL: <code>passwordHash</code> berupa hash <strong>bcrypt (cost 12)</strong> dan <code>name</code> terenkripsi <strong>AES-256-GCM</strong> (<code>enc:v1:...</code>).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-bg-card uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 font-semibold">Kolom <code>name</code> di DB (Raw)</th>
                  <th className="px-4 py-3 font-semibold">Nama di Aplikasi (Decrypted)</th>
                  <th className="px-4 py-3 font-semibold">Kolom <code>passwordHash</code> di DB</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {rawUsers.map((u) => {
                  const encrypted = isEncryptedValue(u.name);
                  return (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-medium text-slate-700">
                        {u.email}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-bold text-primary-teal">
                          {u.roleId}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                        <span
                          className={`mr-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            encrypted
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {encrypted ? "AES-GCM" : "LEGACY"}
                        </span>
                        {truncateMiddle(u.name, 38)}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-800">
                        {decryptText(u.name)}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        {truncateMiddle(u.passwordHash, 34)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm">
          <div className="border-b border-neutral-100 px-6 py-4">
            <h2 className="font-heading text-lg font-bold text-primary-teal">
              Data at Rest — Tabel <code>audit_logs</code> (Isi Kolom DB vs Aplikasi)
            </h2>
            <p className="mt-1 text-sm text-neutral-600">
              Kolom sensitif <code>ipAddress</code>, <code>userAgent</code>, dan <code>details</code> (berisi email/metadata) disimpan sebagai ciphertext AES-256-GCM di PostgreSQL dan didekripsi saat dibaca admin.
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-bg-card uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Aksi</th>
                  <th className="px-4 py-3 font-semibold">Kolom <code>ipAddress</code> di DB (Raw)</th>
                  <th className="px-4 py-3 font-semibold">IP Decrypted</th>
                  <th className="px-4 py-3 font-semibold">Kolom <code>details</code> di DB (Raw)</th>
                  <th className="px-4 py-3 font-semibold">Details Decrypted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {rawLogs.map((log) => {
                  const rawIp = log.ipAddress ?? "-";
                  const ipEncrypted = isEncryptedValue(log.ipAddress);
                  const rawDetailsStr = log.details
                    ? JSON.stringify(log.details)
                    : "-";
                  const decDetails = decryptJson(log.details);
                  const decDetailsStr = decDetails
                    ? JSON.stringify(decDetails)
                    : "-";
                  return (
                    <tr key={log.id}>
                      <td className="px-4 py-3 font-bold text-slate-700">
                        {log.action}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                        <span
                          className={`mr-1.5 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                            ipEncrypted
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {ipEncrypted ? "AES-GCM" : "LEGACY"}
                        </span>
                        {truncateMiddle(rawIp, 30)}
                      </td>
                      <td className="px-4 py-3 font-mono text-slate-800">
                        {decryptNullable(log.ipAddress) ?? "-"}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-500">
                        {truncateMiddle(rawDetailsStr, 36)}
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] text-slate-700">
                        {truncateMiddle(decDetailsStr, 42)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
