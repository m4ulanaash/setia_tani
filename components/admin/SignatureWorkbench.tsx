"use client";

import { useState } from "react";
import {
  signDocumentAction,
  verifyDocumentAction,
} from "@/actions/security/signature";
import type {
  SignedPayloadResult,
  VerifiedPayloadResult,
} from "@/lib/signature";

const DEFAULT_PAYLOAD = `Laporan Audit Keamanan Setia Tani
Tanggal: ${new Date().toISOString().slice(0, 10)}
Status: Seluruh kontrol AAA, Enkripsi AES-256-GCM, dan TLS aktif.
Disetujui oleh: Super Admin Setia Tani`;

export default function SignatureWorkbench({
  configured,
  publicKeyPem,
  publicKeyFingerprint,
}: {
  configured: boolean;
  publicKeyPem: string | null;
  publicKeyFingerprint: string | null;
}) {
  const [payload, setPayload] = useState(DEFAULT_PAYLOAD);
  const [signature, setSignature] = useState("");
  const [signedMeta, setSignedMeta] = useState<SignedPayloadResult | null>(
    null
  );
  const [verifyMeta, setVerifyMeta] = useState<VerifiedPayloadResult | null>(
    null
  );
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState<"sign" | "verify" | null>(null);

  const handleSign = async () => {
    setBusy("sign");
    setStatusMessage(null);
    setVerifyMeta(null);
    try {
      const result = await signDocumentAction(payload);
      if (!result.success || !result.data) {
        setStatusMessage({ type: "error", text: result.message });
        return;
      }
      setSignature(result.data.signature);
      setSignedMeta(result.data);
      setStatusMessage({ type: "success", text: result.message });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Gagal menandatangani dokumen.",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleVerify = async () => {
    setBusy("verify");
    setStatusMessage(null);
    try {
      const result = await verifyDocumentAction(payload, signature);
      if (!result.success || !result.data) {
        setStatusMessage({ type: "error", text: result.message });
        return;
      }
      setVerifyMeta(result.data);
      setStatusMessage({
        type: result.data.valid ? "success" : "error",
        text: result.message,
      });
    } catch {
      setStatusMessage({
        type: "error",
        text: "Gagal memverifikasi tanda tangan.",
      });
    } finally {
      setBusy(null);
    }
  };

  const handleSimulateTamper = () => {
    setPayload((prev) => `${prev}\n[MODIFIKASI TIDAK SAH]`);
    setVerifyMeta(null);
    setStatusMessage(null);
  };

  return (
    <section className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-100 pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary-teal">
            Asymmetric Cryptography &middot; Ed25519
          </p>
          <h2 className="mt-1 font-heading text-lg font-bold text-primary-teal">
            Digital Signature (Signing &amp; Verification)
          </h2>
          <p className="mt-1 text-sm text-neutral-600">
            Tanda tangani payload menggunakan <strong>Private Key Ed25519</strong> di server, lalu verifikasi keaslian &amp; integritasnya menggunakan <strong>Public Key</strong>.
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-bold ${
            configured
              ? "bg-emerald-100 text-emerald-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {configured
            ? `Key Siap (${publicKeyFingerprint})`
            : "Key Belum Dikonfigurasi"}
        </span>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sig-payload"
              className="text-sm font-semibold text-neutral-700"
            >
              Dokumen / Payload
            </label>
            <textarea
              id="sig-payload"
              rows={5}
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
              className="rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-700 outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="sig-value"
              className="text-sm font-semibold text-neutral-700"
            >
              Tanda Tangan Digital (Ed25519 Base64)
            </label>
            <textarea
              id="sig-value"
              rows={3}
              value={signature}
              onChange={(e) => setSignature(e.target.value)}
              placeholder="Klik 'Tanda Tangani (Sign)' untuk menghasilkan signature..."
              className="rounded-xl border border-neutral-200 bg-bg-card px-3.5 py-2.5 font-mono text-xs text-slate-700 outline-none transition focus:border-primary-teal focus:ring-2 focus:ring-primary-teal/20"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              disabled={!configured || busy !== null}
              onClick={handleSign}
              className="rounded-xl bg-primary-teal px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-dark disabled:opacity-50"
            >
              {busy === "sign" ? "Menandatangani..." : "1. Tanda Tangani (Sign)"}
            </button>

            <button
              type="button"
              disabled={!configured || !signature.trim() || busy !== null}
              onClick={handleVerify}
              className="rounded-xl border-2 border-primary-teal bg-white px-4 py-2 text-sm font-semibold text-primary-teal transition hover:bg-primary-teal hover:text-white disabled:opacity-50"
            >
              {busy === "verify" ? "Memverifikasi..." : "2. Verifikasi Signature"}
            </button>

            <button
              type="button"
              disabled={!signature.trim() || busy !== null}
              onClick={handleSimulateTamper}
              className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
            >
              Simulasi Ubah Isi (Tamper)
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {statusMessage && (
            <div
              className={`rounded-xl border px-4 py-3 text-sm font-semibold ${
                statusMessage.type === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-red-200 bg-red-50 text-red-800"
              }`}
            >
              {statusMessage.text}
            </div>
          )}

          {verifyMeta && (
            <div
              className={`rounded-xl border p-4 text-xs ${
                verifyMeta.valid
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                  : "border-red-200 bg-red-50/70 text-red-900"
              }`}
            >
              <p className="text-sm font-bold">
                Hasil Verifikasi: {verifyMeta.valid ? "VALID ✓" : "INVALID ✗"}
              </p>
              <dl className="mt-2 space-y-1 font-mono">
                <div>
                  <dt className="inline font-semibold">Algoritma: </dt>
                  <dd className="inline">{verifyMeta.algorithm}</dd>
                </div>
                <div className="break-all">
                  <dt className="inline font-semibold">SHA-256 Digest: </dt>
                  <dd className="inline">{verifyMeta.sha256}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Key Fingerprint: </dt>
                  <dd className="inline">{verifyMeta.keyFingerprint}</dd>
                </div>
              </dl>
            </div>
          )}

          {signedMeta && !verifyMeta && (
            <div className="rounded-xl border border-teal-100 bg-bg-card p-4 text-xs text-slate-700">
              <p className="text-sm font-bold text-primary-teal">
                Metadata Signing
              </p>
              <dl className="mt-2 space-y-1 font-mono">
                <div>
                  <dt className="inline font-semibold">Algoritma: </dt>
                  <dd className="inline">{signedMeta.algorithm}</dd>
                </div>
                <div className="break-all">
                  <dt className="inline font-semibold">SHA-256 Digest: </dt>
                  <dd className="inline">{signedMeta.sha256}</dd>
                </div>
                <div>
                  <dt className="inline font-semibold">Key Fingerprint: </dt>
                  <dd className="inline">{signedMeta.keyFingerprint}</dd>
                </div>
              </dl>
            </div>
          )}

          {publicKeyPem && (
            <div className="rounded-xl border border-neutral-100 bg-slate-50 p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                Public Key (Ed25519 SPKI PEM)
              </p>
              <pre className="mt-2 overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-600">
                {publicKeyPem}
              </pre>
              <p className="mt-2 text-[11px] text-slate-500">
                Private key tersimpan terpisah di environment server (<code>SIGNING_PRIVATE_KEY</code>) dan tidak pernah dikirim ke browser.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
