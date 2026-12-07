import "server-only";

/**
 * Modul Enkripsi Data at Rest (AES-256-GCM)
 *
 * Melindungi data sensitif sebelum disimpan ke database PostgreSQL dan
 * mendekripsinya secara transparan saat dibaca oleh aplikasi.
 *
 * Format ciphertext:
 *   enc:v1:<iv_base64url>:<authTag_base64url>:<ciphertext_base64url>
 *
 * Kunci enkripsi (256-bit / 64 karakter hex) WAJIB disimpan di environment
 * variable `ENCRYPTION_KEY` (.env / Vercel Environment Variables), tidak
 * pernah ditulis langsung di kode program.
 */

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

const ALGORITHM = "aes-256-gcm";
const PREFIX = "enc:v1:";
const IV_LENGTH_BYTES = 12; // Rekomendasi NIST untuk GCM
const AUTH_TAG_LENGTH_BYTES = 16;

function getEncryptionKey(): Buffer {
  const hexKey = process.env.ENCRYPTION_KEY?.trim();

  if (!hexKey) {
    throw new Error(
      "ENCRYPTION_KEY tidak ditemukan di environment variables. Tambahkan kunci 64-hex ke file .env."
    );
  }

  if (!/^[0-9a-fA-F]{64}$/.test(hexKey)) {
    throw new Error(
      "Format ENCRYPTION_KEY tidak valid. Harus berupa 64 karakter hex (256-bit)."
    );
  }

  return Buffer.from(hexKey, "hex");
}

/** Cek apakah string sudah terenkripsi dengan format enc:v1:... */
export function isEncryptedValue(value: unknown): value is string {
  return typeof value === "string" && value.startsWith(PREFIX);
}

/** Enkripsi teks plaintext menjadi string AES-256-GCM terautentikasi */
export function encryptText(plaintext: string): string {
  if (isEncryptedValue(plaintext)) {
    return plaintext;
  }

  const key = getEncryptionKey();
  const iv = randomBytes(IV_LENGTH_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv, {
    authTagLength: AUTH_TAG_LENGTH_BYTES,
  });

  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const authTag = cipher.getAuthTag();

  return [
    "enc",
    "v1",
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(":");
}

/**
 * Dekripsi teks AES-256-GCM.
 * Data lama (legacy plaintext tanpa prefiks `enc:v1:`) tetap dikembalikan
 * apa adanya agar kompatibel dengan record sebelum enkripsi diaktifkan.
 */
export function decryptText(value: string): string {
  if (!isEncryptedValue(value)) {
    return value;
  }

  try {
    const parts = value.split(":");
    if (parts.length !== 5 || parts[0] !== "enc" || parts[1] !== "v1") {
      return value;
    }

    const iv = Buffer.from(parts[2], "base64url");
    const authTag = Buffer.from(parts[3], "base64url");
    const ciphertext = Buffer.from(parts[4], "base64url");

    const key = getEncryptionKey();
    const decipher = createDecipheriv(ALGORITHM, key, iv, {
      authTagLength: AUTH_TAG_LENGTH_BYTES,
    });
    decipher.setAuthTag(authTag);

    const decrypted = Buffer.concat([
      decipher.update(ciphertext),
      decipher.final(),
    ]);

    return decrypted.toString("utf8");
  } catch {
    return "[Gagal dekripsi: kunci tidak cocok atau data rusak]";
  }
}

export function encryptNullable(
  value: string | null | undefined
): string | null {
  if (value === null || value === undefined || value === "") {
    return value ?? null;
  }
  return encryptText(value);
}

export function decryptNullable(
  value: string | null | undefined
): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  return decryptText(value);
}

/**
 * Enkripsi objek JSON (seperti AuditLog.details) untuk disimpan ke kolom JSONB.
 * Bentuk di database: { "_enc": "enc:v1:..." }
 */
export function encryptJson(
  value: Record<string, unknown> | null | undefined
): { _enc: string } | undefined {
  if (!value) {
    return undefined;
  }
  return { _enc: encryptText(JSON.stringify(value)) };
}

/** Dekripsi objek JSON dari kolom JSONB (mendukung data lama plaintext) */
export function decryptJson(value: unknown): unknown {
  if (
    value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    "_enc" in value &&
    isEncryptedValue((value as { _enc?: unknown })._enc)
  ) {
    const decrypted = decryptText((value as { _enc: string })._enc);
    try {
      return JSON.parse(decrypted);
    } catch {
      return { raw: decrypted };
    }
  }
  return value;
}

/**
 * Informasi status kunci enkripsi untuk halaman monitoring admin.
 * TIDAK pernah mengembalikan nilai kunci asli.
 */
export function getEncryptionKeyStatus(): {
  configured: boolean;
  algorithm: string;
  keyBits: number;
  fingerprint: string | null;
} {
  try {
    const key = getEncryptionKey();
    const fingerprint = createHash("sha256")
      .update(key)
      .digest("hex")
      .slice(0, 16)
      .toUpperCase();

    return {
      configured: true,
      algorithm: "AES-256-GCM",
      keyBits: key.length * 8,
      fingerprint,
    };
  } catch {
    return {
      configured: false,
      algorithm: "AES-256-GCM",
      keyBits: 0,
      fingerprint: null,
    };
  }
}
