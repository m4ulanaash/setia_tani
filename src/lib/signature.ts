import "server-only";

/**
 * Modul Digital Signature Asimetris (Ed25519)
 *
 * Menggunakan pasangan kunci asimetris Ed25519:
 * - Private Key (`SIGNING_PRIVATE_KEY` di .env): untuk menandatangani data/dokumen.
 * - Public Key (`SIGNING_PUBLIC_KEY` di .env): untuk memverifikasi keaslian dan integritas.
 *
 * Nilai di .env disimpan dalam format base64 dari PEM agar aman di satu baris
 * (kompatibel di .env lokal maupun Vercel Environment Variables).
 * Kunci TIDAK pernah ditulis langsung di dalam kode program.
 */

import {
  createHash,
  createPrivateKey,
  createPublicKey,
  sign,
  verify,
  type KeyObject,
} from "node:crypto";

function decodePemFromEnv(rawValue: string | undefined, varName: string): string {
  const trimmed = rawValue?.trim();
  if (!trimmed) {
    throw new Error(
      `${varName} tidak ditemukan di environment variables. Jalankan npm run keys:generate dan tambahkan ke .env.`
    );
  }

  // Mendukung PEM langsung (dengan \n escaped) maupun base64-encoded PEM
  if (trimmed.includes("BEGIN ")) {
    return trimmed.replace(/\\n/g, "\n");
  }

  return Buffer.from(trimmed, "base64").toString("utf8");
}

function getPrivateKey(): KeyObject {
  const pem = decodePemFromEnv(
    process.env.SIGNING_PRIVATE_KEY,
    "SIGNING_PRIVATE_KEY"
  );
  return createPrivateKey(pem);
}

function getPublicKey(): KeyObject {
  if (process.env.SIGNING_PUBLIC_KEY?.trim()) {
    const pem = decodePemFromEnv(
      process.env.SIGNING_PUBLIC_KEY,
      "SIGNING_PUBLIC_KEY"
    );
    return createPublicKey(pem);
  }
  // Fallback: turunkan public key dari private key bila hanya private key yang diset
  return createPublicKey(getPrivateKey());
}

export function getPublicKeyFingerprint(): string {
  const pubKey = getPublicKey();
  const der = pubKey.export({ type: "spki", format: "der" });
  return createHash("sha256")
    .update(der)
    .digest("hex")
    .slice(0, 16)
    .toUpperCase();
}

export interface SignedPayloadResult {
  algorithm: "Ed25519";
  sha256: string;
  signature: string;
  keyFingerprint: string;
  signedAt: string;
}

export interface VerifiedPayloadResult {
  valid: boolean;
  algorithm: "Ed25519";
  sha256: string;
  keyFingerprint: string;
  verifiedAt: string;
}

/** Menandatangani teks/dokumen menggunakan Ed25519 Private Key */
export function signPayload(payload: string): SignedPayloadResult {
  const privateKey = getPrivateKey();
  const buffer = Buffer.from(payload, "utf8");
  const sha256 = createHash("sha256").update(buffer).digest("hex");
  const signatureBuffer = sign(null, buffer, privateKey);

  return {
    algorithm: "Ed25519",
    sha256,
    signature: signatureBuffer.toString("base64"),
    keyFingerprint: getPublicKeyFingerprint(),
    signedAt: new Date().toISOString(),
  };
}

/** Memverifikasi tanda tangan Ed25519 terhadap payload menggunakan Public Key */
export function verifyPayloadSignature(
  payload: string,
  signatureBase64: string
): VerifiedPayloadResult {
  const publicKey = getPublicKey();
  const buffer = Buffer.from(payload, "utf8");
  const sha256 = createHash("sha256").update(buffer).digest("hex");

  let valid = false;
  try {
    const sigBuffer = Buffer.from(signatureBase64.trim(), "base64");
    if (sigBuffer.length > 0) {
      valid = verify(null, buffer, publicKey, sigBuffer);
    }
  } catch {
    valid = false;
  }

  return {
    valid,
    algorithm: "Ed25519",
    sha256,
    keyFingerprint: getPublicKeyFingerprint(),
    verifiedAt: new Date().toISOString(),
  };
}

/**
 * Status kunci Digital Signature untuk halaman monitoring admin.
 * Hanya mengekspos Public Key (aman secara kriptografi), TIDAK pernah Private Key.
 */
export function getSigningKeyStatus(): {
  configured: boolean;
  algorithm: "Ed25519";
  publicKeyFingerprint: string | null;
  publicKeyPem: string | null;
} {
  try {
    const pubKey = getPublicKey();
    // Pastikan private key juga valid dan siap dipakai signing
    getPrivateKey();
    const publicKeyPem = pubKey
      .export({ type: "spki", format: "pem" })
      .toString()
      .trim();

    return {
      configured: true,
      algorithm: "Ed25519",
      publicKeyFingerprint: getPublicKeyFingerprint(),
      publicKeyPem,
    };
  } catch {
    return {
      configured: false,
      algorithm: "Ed25519",
      publicKeyFingerprint: null,
      publicKeyPem: null,
    };
  }
}
