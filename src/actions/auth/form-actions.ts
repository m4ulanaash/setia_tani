"use server";

/**
 * Wrapper Server Action untuk <form> — dibuat oleh Orang 1, dipakai Orang 4.
 *
 * `loginUser()` / `registerUser()` menerima object bertipe (bukan FormData),
 * sedangkan `<form action={...}>` dan `useActionState` mengirim FormData.
 * Wrapper ini menjembatani keduanya tanpa mengubah kontrak action inti.
 */

import type { ActionResult } from "@/types/auth";
import { loginUser } from "./login";
import { registerUser } from "./register";
import { logoutUser } from "./logout";
import { requestPasswordReset, type ForgotPasswordResult } from "./forgot-password";
import { resetPassword } from "./reset-password";
import { updateProfile } from "@/actions/profile/update-profile";
import { changePassword } from "@/actions/profile/change-password";

export type LoginFormState = ActionResult<{ redirectTo: string }> | null;
export type RegisterFormState = ActionResult<{ userId: string }> | null;
export type ForgotPasswordFormState = ActionResult<ForgotPasswordResult> | null;
export type ResetPasswordFormState = ActionResult | null;
export type UpdateProfileFormState = ActionResult<{ name: string; email: string }> | null;
export type ChangePasswordFormState = ActionResult | null;

/** Ambil nilai string dari FormData dengan aman (hindari "null"/"undefined") */
function readField(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData
): Promise<ActionResult<{ redirectTo: string }>> {
  return loginUser({
    email: readField(formData, "email"),
    password: readField(formData, "password"),
    remember: formData.get("remember") !== null,
  });
}

export async function registerAction(
  _prevState: RegisterFormState,
  formData: FormData
): Promise<ActionResult<{ userId: string }>> {
  return registerUser({
    name: readField(formData, "name"),
    email: readField(formData, "email"),
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });
}

/**
 * Untuk `<form action={logoutAction}>`.
 * logoutUser() melakukan redirect("/") saat berhasil, jadi return-nya void.
 */
export async function logoutAction(): Promise<void> {
  await logoutUser();
}

export async function forgotPasswordAction(
  _prevState: ForgotPasswordFormState,
  formData: FormData
): Promise<ActionResult<ForgotPasswordResult>> {
  return requestPasswordReset(readField(formData, "email"));
}

export async function resetPasswordAction(
  _prevState: ResetPasswordFormState,
  formData: FormData
): Promise<ActionResult> {
  return resetPassword({
    token: readField(formData, "token"),
    password: readField(formData, "password"),
    confirmPassword: readField(formData, "confirmPassword"),
  });
}

export async function updateProfileAction(
  _prevState: UpdateProfileFormState,
  formData: FormData
): Promise<ActionResult<{ name: string; email: string }>> {
  return updateProfile({
    name: readField(formData, "name"),
    email: readField(formData, "email"),
  });
}

export async function changePasswordAction(
  _prevState: ChangePasswordFormState,
  formData: FormData
): Promise<ActionResult> {
  return changePassword({
    currentPassword: readField(formData, "currentPassword"),
    newPassword: readField(formData, "newPassword"),
    confirmPassword: readField(formData, "confirmPassword"),
  });
}
