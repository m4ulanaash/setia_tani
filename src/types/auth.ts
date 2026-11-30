/**
 * Kontrak tipe data Authentication - dibuat oleh Orang 1
 * Dibagikan ke: Orang 2 (Authorization), Orang 3 (Audit Log), Orang 4 (Form UI)
 */

// ============================================================
// User Types
// ============================================================

/** Role pengguna yang didukung sistem RBAC (Orang 2) */
export type AppRole = "SUPER_ADMIN" | "STAFF" | "USER";

/** Profil user yang aman dikembalikan ke client (tanpa passwordHash) */
export interface SafeUser {
  id: string;
  name: string;
  email: string;
  roleId: AppRole;
  createdAt: Date;
  updatedAt: Date;
}

/** Data yang disimpan dalam JWT payload / session cookie */
export interface SessionPayload {
  /** ID sesi di tabel `Session` (kolom token) — dipakai untuk revoke saat logout */
  sessionId: string;
  userId: string;
  email: string;
  roleId: AppRole;
  /** Unix timestamp kapan session expired */
  expiresAt: number;
}

// ============================================================
// Action Input Types (untuk Orang 4 - Form UI)
// ============================================================

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface LoginInput {
  email: string;
  password: string;
  remember?: boolean;
}

// ============================================================
// Action Response Types (untuk Orang 4 - menampilkan error di form)
// ============================================================

export interface ActionSuccess<T = void> {
  success: true;
  message: string;
  data?: T;
}

export interface ActionError {
  success: false;
  message: string;
  /** Field-specific errors untuk inline form validation */
  fieldErrors?: Partial<Record<string, string>>;
}

export type ActionResult<T = void> = ActionSuccess<T> | ActionError;

// ============================================================
// Audit Log Event Types (untuk Orang 3 - Audit Log)
// Nama action disamakan dengan skema AuditLog milik Orang 3
// (USER_LOGIN, USER_LOGOUT, LOGIN_FAILED, dst) agar integrasi langsung nyambung.
// ============================================================

export type AuthAuditAction =
  | "USER_LOGIN"
  | "USER_LOGOUT"
  | "LOGIN_FAILED"
  | "REGISTER_SUCCESS";

export interface AuthAuditData {
  action: AuthAuditAction;
  /** Selalu "Auth" untuk event autentikasi */
  resource: "Auth";
  userId?: string;
  /** Snapshot nama user saat aksi terjadi (sesuai skema Orang 3) */
  userName?: string;
  email: string;
  ipAddress?: string;
  userAgent?: string;
  /** Detail tambahan, mis. alasan gagal login */
  details?: Record<string, unknown>;
  timestamp: Date;
}
