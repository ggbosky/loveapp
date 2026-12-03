"use server";

import { redirect } from "next/navigation";
import { login, logout } from "@/lib/auth";
import { isPerson } from "@/lib/people";
import { failure, type ActionState } from "./state";

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const person = formData.get("person");
  const password = String(formData.get("password") ?? "");
  if (!isPerson(person)) return failure("Vyber, kdo jsi.");
  if (!password) return failure("Zadej heslo.");
  let result;
  try {
    result = await login(person, password.slice(0, 200));
  } catch (error) {
    console.error("[auth] Přihlášení selhalo:", error);
    return failure("Přihlášení se nepodařilo – zkontroluj připojení k databázi.");
  }
  if (!result.ok) return failure(result.error);
  redirect("/");
}

export async function logoutAction() {
  await logout();
  redirect("/login");
}
