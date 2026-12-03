"use server";

import { redirect } from "next/navigation";
import { login, logout } from "@/lib/auth";
import { failure, type ActionState } from "./state";

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const password = String(formData.get("password") ?? "");
  if (!password) return failure("Zadejte heslo.");
  let result;
  try {
    result = await login(password.slice(0, 200));
  } catch (error) {
    console.error("[auth] Přihlášení selhalo:", error);
    return failure("Přihlášení se nepodařilo – zkontrolujte připojení k databázi.");
  }
  if (!result.ok) return failure(result.error);
  redirect("/admin");
}

export async function logoutAction() {
  await logout();
  redirect("/admin/login");
}
