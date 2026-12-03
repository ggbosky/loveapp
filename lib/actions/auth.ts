"use server";

import { redirect } from "next/navigation";
import { login, logout, passwordsEnabled } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { isPerson } from "@/lib/people";
import { failure, type ActionState } from "./state";

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const person = formData.get("person");
  const password = String(formData.get("password") ?? "");
  if (!isPerson(person)) return failure("Vyber, kdo jsi.");
  if (!password && passwordsEnabled()) return failure("Zadej heslo.");
  let result;
  try {
    result = await login(person, password.slice(0, 200));
  } catch (error) {
    console.error("[auth] Přihlášení selhalo:", error);
    if (!isDatabaseConfigured()) {
      return failure("Chybí databáze: ve Vercelu přidej Storage → Neon (proměnná DATABASE_URL) a dej Redeploy.");
    }
    if (/relation .* does not exist/i.test(String(error))) {
      return failure("Databáze je připojená, ale nemá tabulky. Dej ve Vercelu Redeploy (při buildu se vytvoří).");
    }
    return failure("Přihlášení se nepodařilo – databáze neodpovídá. Zkus to za chvíli znovu.");
  }
  if (!result.ok) return failure(result.error);
  redirect("/");
}

export async function logoutAction() {
  await logout();
  redirect("/login");
}
