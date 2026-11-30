export const APP_ROLES = [
  "SUPER_ADMIN",
  "STAFF",
  "USER",
] as const;

export type AppRole = (typeof APP_ROLES)[number];

export const PERMISSIONS = [
  "CAN_VIEW_PRODUCT",
  "CAN_CREATE_PRODUCT",
  "CAN_EDIT_PRODUCT",
  "CAN_DELETE_PRODUCT",

  "CAN_MANAGE_FERTILIZER",
  "CAN_UPDATE_STOCK",

  "CAN_VIEW_OWN_PROFILE",
  "CAN_EDIT_OWN_PROFILE",

  "CAN_MANAGE_USERS",
  "CAN_CHANGE_USER_ROLE",
  "CAN_VIEW_AUDIT_LOG",
] as const;

export type Permission = (typeof PERMISSIONS)[number];

/**
 * Pemetaan role terhadap permission.
 * Default deny: permission yang tidak tercantum
 * tidak diberikan kepada role tersebut.
 */
export const ROLE_PERMISSIONS: Record<
  AppRole,
  readonly Permission[]
> = {
  SUPER_ADMIN: [
    "CAN_VIEW_PRODUCT",
    "CAN_CREATE_PRODUCT",
    "CAN_EDIT_PRODUCT",
    "CAN_DELETE_PRODUCT",

    "CAN_MANAGE_FERTILIZER",
    "CAN_UPDATE_STOCK",

    "CAN_VIEW_OWN_PROFILE",
    "CAN_EDIT_OWN_PROFILE",

    "CAN_MANAGE_USERS",
    "CAN_CHANGE_USER_ROLE",
    "CAN_VIEW_AUDIT_LOG",
  ],

  STAFF: [
    "CAN_VIEW_PRODUCT",
    "CAN_CREATE_PRODUCT",
    "CAN_EDIT_PRODUCT",

    "CAN_MANAGE_FERTILIZER",
    "CAN_UPDATE_STOCK",

    "CAN_VIEW_OWN_PROFILE",
    "CAN_EDIT_OWN_PROFILE",
  ],

  USER: [
    "CAN_VIEW_PRODUCT",

    "CAN_VIEW_OWN_PROFILE",
    "CAN_EDIT_OWN_PROFILE",
  ],
};

/**
 * Validasi apakah sebuah nilai merupakan role yang sah.
 */
export function isAppRole(value: unknown): value is AppRole {
  return (
    typeof value === "string" &&
    APP_ROLES.includes(value as AppRole)
  );
}

/**
 * Mendapatkan role dari objek user.
 *
 * Mendukung nama field role dan roleId untuk
 * memudahkan integrasi dengan session yang sudah ada.
 */
export function resolveRole(userOrRole: unknown): AppRole | null {
  let value = userOrRole;

  if (
    typeof userOrRole === "object" &&
    userOrRole !== null
  ) {
    const user = userOrRole as {
      role?: unknown;
      roleId?: unknown;
    };

    value = user.roleId ?? user.role;
  }

  return isAppRole(value) ? value : null;
}

/**
 * Pemeriksaan role untuk conditional rendering.
 * Fungsi ini bukan pengganti server-side authorization.
 */
export function hasRole(
  user: unknown,
  allowedRoles: readonly AppRole[]
): boolean {
  const role = resolveRole(user);

  return role !== null && allowedRoles.includes(role);
}

/**
 * Pemeriksaan permission berdasarkan role.
 */
export function hasPermission(
  userOrRole: unknown,
  permission: Permission
): boolean {
  const role = resolveRole(userOrRole);

  if (!role) {
    return false;
  }

  return ROLE_PERMISSIONS[role].includes(permission);
}