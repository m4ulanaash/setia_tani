#!/usr/bin/env node
/**
 * Generator kunci kriptografi untuk Setia Tani:
 * - ENCRYPTION_KEY (AES-256-GCM, 256-bit hex)
 * - SIGNING_PRIVATE_KEY & SIGNING_PUBLIC_KEY (Ed25519 PEM base64)
 *
 * Cara pakai:
 *   npm run keys:generate              -> tampilkan kunci baru di terminal
 *   node scripts/generate-keys.mjs --write-env -> tambahkan kunci yang belum ada ke .env
 *
 * Jangan pernah commit .env atau kunci asli ke Git!
 */
import fs from "node:fs";
import { generateKeyPairSync, randomBytes } from "node:crypto";

const writeEnv = process.argv.includes("--write-env");

const encryptionKey = randomBytes(32).toString("hex");
const { privateKey, publicKey } = generateKeyPairSync("ed25519");

const privPemB64 = Buffer.from(
  privateKey.export({ type: "pkcs8", format: "pem" }).toString(),
  "utf8"
).toString("base64");

const pubPemB64 = Buffer.from(
  publicKey.export({ type: "spki", format: "pem" }).toString(),
  "utf8"
).toString("base64");

if (writeEnv) {
  const existing = fs.existsSync(".env") ? fs.readFileSync(".env", "utf8") : "";
  const toAdd = [];

  if (!/^ENCRYPTION_KEY=/m.test(existing)) {
    toAdd.push(`ENCRYPTION_KEY="${encryptionKey}"`);
  }
  if (!/^SIGNING_PRIVATE_KEY=/m.test(existing)) {
    toAdd.push(`SIGNING_PRIVATE_KEY="${privPemB64}"`);
    toAdd.push(`SIGNING_PUBLIC_KEY="${pubPemB64}"`);
  }

  if (toAdd.length === 0) {
    console.log("[OK] Semua kunci kriptografi sudah ada di .env.");
  } else {
    const prefix = existing.endsWith("\n") || existing.length === 0 ? "" : "\n";
    fs.appendFileSync(".env", `${prefix}\n# Generated cryptography keys\n${toAdd.join("\n")}\n`);
    console.log(
      "[OK] Kunci berhasil ditambahkan ke .env:",
      toAdd.map((line) => line.split("=")[0]).join(", ")
    );
  }
} else {
  console.log("# Salin ke .env (JANGAN commit ke Git):");
  console.log(`ENCRYPTION_KEY="${encryptionKey}"`);
  console.log(`SIGNING_PRIVATE_KEY="${privPemB64}"`);
  console.log(`SIGNING_PUBLIC_KEY="${pubPemB64}"`);
}
