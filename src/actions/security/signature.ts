"use server";

import {
  requirePermission,
  AuthenticationRequiredError,
  AuthorizationDeniedError,
} from "@/lib/auth-guards";
import {
  signPayload,
  verifyPayloadSignature,
  type SignedPayloadResult,
  type VerifiedPayloadResult,
} from "@/lib/signature";
import { createAuditLog } from "@/lib/audit-logger";
import type { ActionResult } from "@/types/auth";

export async function signDocumentAction(
  payload: string
): Promise<ActionResult<SignedPayloadResult>> {
  let actor;
  try {
    actor = await requirePermission("CAN_VIEW_AUDIT_LOG");
  } catch (error) {
    if (error instanceof AuthenticationRequiredError) {
      return { success: false, message: "Silakan login terlebih dahulu." };
    }
    if (error instanceof AuthorizationDeniedError) {
      return {
        success: false,
        message: "Anda tidak memiliki izin membuat digital signature.",
      };
    }
    return { success: false, message: "Gagal memverifikasi hak akses." };
  }

  const trimmed = payload ?? "";
  if (trimmed.trim().length === 0) {
    return {
      success: false,
      message: "Isi dokumen/payload tidak boleh kosong.",
    };
  }

  try {
    const signed = signPayload(trimmed);

    await createAuditLog({
      userId: actor.id,
      userName: actor.name ?? actor.email,
      action: "DIGITAL_SIGNATURE_SIGN",
      resource: "DigitalSignature",
      details: {
        algorithm: signed.algorithm,
        sha256: signed.sha256,
        keyFingerprint: signed.keyFingerprint,
        payloadLength: trimmed.length,
      },
    });

    return {
      success: true,
      message: "Dokumen berhasil ditandatangani secara digital (Ed25519).",
      data: signed,
    };
  } catch (error) {
    console.error("[signDocumentAction] Error:", error);
    return {
      success: false,
      message:
        "Gagal menandatangani dokumen. Pastikan SIGNING_PRIVATE_KEY tersedia di .env.",
    };
  }
}

export async function verifyDocumentAction(
  payload: string,
  signature: string
): Promise<ActionResult<VerifiedPayloadResult>> {
  let actor;
  try {
    actor = await requirePermission("CAN_VIEW_AUDIT_LOG");
  } catch (error) {
    if (error instanceof AuthenticationRequiredError) {
      return { success: false, message: "Silakan login terlebih dahulu." };
    }
    if (error instanceof AuthorizationDeniedError) {
      return {
        success: false,
        message: "Anda tidak memiliki izin memverifikasi digital signature.",
      };
    }
    return { success: false, message: "Gagal memverifikasi hak akses." };
  }

  if (!payload || !signature?.trim()) {
    return {
      success: false,
      message: "Payload dan tanda tangan digital wajib diisi.",
    };
  }

  try {
    const result = verifyPayloadSignature(payload, signature);

    await createAuditLog({
      userId: actor.id,
      userName: actor.name ?? actor.email,
      action: "DIGITAL_SIGNATURE_VERIFY",
      resource: "DigitalSignature",
      details: {
        algorithm: result.algorithm,
        valid: result.valid,
        sha256: result.sha256,
        keyFingerprint: result.keyFingerprint,
      },
    });

    return {
      success: true,
      message: result.valid
        ? "VALID: Tanda tangan digital asli dan integritas data terjaga."
        : "INVALID: Tanda tangan tidak cocok atau data telah dimodifikasi.",
      data: result,
    };
  } catch (error) {
    console.error("[verifyDocumentAction] Error:", error);
    return {
      success: false,
      message: "Gagal memverifikasi tanda tangan digital.",
    };
  }
}
