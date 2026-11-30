import "server-only";

import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/session";

import {
  AppRole,
  Permission,
  hasPermission,
  resolveRole,
} from "@/lib/permissions";

/**
 * Error 401: pengguna belum terautentikasi.
 */
export class AuthenticationRequiredError extends Error {
  statusCode = 401;

  constructor() {
    super("Authentication required");
    this.name = "AuthenticationRequiredError";
  }
}

/**
 * Error 403: pengguna sudah login
 * tetapi tidak mempunyai hak akses.
 */
export class AuthorizationDeniedError extends Error {
  statusCode = 403;

  constructor() {
    super("Access forbidden");
    this.name = "AuthorizationDeniedError";
  }
}

/**
 * Mengambil pengguna berdasarkan session aktif.
 */
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user) {
    throw new AuthenticationRequiredError();
  }

  // Pemeriksaan tambahan jika field tersedia.
  const userStatus = user as {
    isActive?: boolean;
  };

  if (userStatus.isActive === false) {
    throw new AuthenticationRequiredError();
  }

  return user;
}

/**
 * Memastikan pengguna memiliki salah satu role
 * yang diperbolehkan.
 */
export async function requireRole(
  allowedRoles: readonly AppRole[]
) {
  const user = await requireAuth();

  const role = resolveRole(user);

  if (!role || !allowedRoles.includes(role)) {
    throw new AuthorizationDeniedError();
  }

  return user;
}

/**
 * Memastikan pengguna memiliki permission tertentu.
 */
export async function requirePermission(
  permission: Permission
) {
  const user = await requireAuth();

  if (!hasPermission(user, permission)) {
    throw new AuthorizationDeniedError();
  }

  return user;
}

/**
 * Memastikan pengguna hanya mengakses resource
 * miliknya sendiri.
 *
 * allowSuperAdmin secara default false.
 */
export async function requireResourceOwner(
  ownerId: string,
  allowSuperAdmin = false
) {
  const user = await requireAuth();

  const role = resolveRole(user);

  if (
    allowSuperAdmin &&
    role === "SUPER_ADMIN"
  ) {
    return user;
  }

  if (user.id !== ownerId) {
    throw new AuthorizationDeniedError();
  }

  return user;
}

/**
 * Guard khusus halaman Server Component.
 * Mengubah error menjadi redirect halaman.
 */
export async function requirePageRole(
  allowedRoles: readonly AppRole[]
) {
  try {
    return await requireRole(allowedRoles);
  } catch (error) {
    if (error instanceof AuthenticationRequiredError) {
      redirect("/login");
    }

    if (error instanceof AuthorizationDeniedError) {
      redirect("/unauthorized");
    }

    throw error;
  }
}

/**
 * Mengubah error autentikasi/otorisasi menjadi
 * HTTP Response dengan status yang tepat.
 *
 * Dapat digunakan dalam Route Handler API.
 */
export function authErrorResponse(error: unknown) {
  if (error instanceof AuthenticationRequiredError) {
    return Response.json(
      {
        success: false,
        message: "Authentication required",
      },
      { status: 401 }
    );
  }

  if (error instanceof AuthorizationDeniedError) {
    return Response.json(
      {
        success: false,
        message: "You do not have permission",
      },
      { status: 403 }
    );
  }

  return null;
}