"use server";

/**
 * Wrapper Server Action untuk <form> — dibuat oleh Orang 1, dipakai Orang 4.
 *
 * Kenapa perlu wrapper?
 * `loginUser()` / `registerUser()` menerima object bertipe (bukan FormData),
 * sedangkan `<form action={...}>` dan `useActionState` mengirim FormData.
 * Wrapper ini menjembatani keduanya tanpa mengubah kontrak action inti.
 *
 * Contoh pemakaian di Client Component (Orang 4):
 *
 *   const [state, action, pending] = useActionState(loginAction, null);
 *   <form action={action}>
 *     <input name="email" type="email" />
 *     <input name="password" type="password" />
 *     {state && !state.success && <p>{state.message}</p>}
 *     <button disabled={pending}>Masuk</button>
 *   </form>
 */

import type { ActionResult } from "@/types/auth";
import { loginUser } from "./login";
import { registerUser } from "./register";
import { logoutUser } from "./logout";

export type LoginFormState = ActionResult<{ redirectTo: string }> | null;
export type RegisterFormState = ActionResult<{ userId: string }> | null;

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
  });
}

/**
 * Untuk `<form action={logoutAction}>`.
 * logoutUser() melakukan redirect("/") saat berhasil, jadi return-nya void.
 */
export async function logoutAction(): Promise<void> {
  await logoutUser();
}
