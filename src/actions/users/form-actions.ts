"use server";

/**
 * Wrapper Server Action untuk <form> — menjembatani FormData dari UI Admin
 * ke updateUserRole(targetUserId, newRole) yang menerima 2 argumen.
 */

import { updateUserRole } from "./update-role";

export type UpdateRoleFormState = {
  success: boolean;
  code: number;
  message: string;
} | null;

export async function updateRoleAction(
  _prevState: UpdateRoleFormState,
  formData: FormData
): Promise<UpdateRoleFormState> {
  return updateUserRole(
    String(formData.get("userId") ?? ""),
    String(formData.get("role") ?? "")
  );
}
