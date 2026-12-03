import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { sql } from "@/lib/db";

export const SESSION_COOKIE = "olw_admin";
const SESSION_DAYS = 30;
const MAX_FAILED_ATTEMPTS = 8;
const ATTEMPT_WINDOW_MINUTES = 15;

const sha256 = (value: string) => createHash("sha256").update(value).digest();

/** Porovnání hesla v konstantním čase (porovnávají se hashe stejné délky). */
function passwordMatches(candidate: string): boolean {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return false;
  return timingSafeEqual(sha256(candidate), sha256(expected));
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export type LoginResult = { ok: true } | { ok: false; error: string };

export async function login(password: string): Promise<LoginResult> {
  if (!process.env.ADMIN_PASSWORD) {
    return { ok: false, error: "Administrace není nastavená – chybí proměnná ADMIN_PASSWORD." };
  }

  const ip = await clientIp();
  const [{ attempts }] = await sql<{ attempts: number }>`
    SELECT count(*)::int AS attempts FROM admin_login_attempts
    WHERE ip = ${ip} AND created_at > now() - make_interval(mins => ${ATTEMPT_WINDOW_MINUTES})`;
  if (attempts >= MAX_FAILED_ATTEMPTS) {
    return { ok: false, error: "Příliš mnoho pokusů. Zkuste to prosím za chvíli znovu." };
  }

  if (!passwordMatches(password)) {
    await sql`INSERT INTO admin_login_attempts (ip) VALUES (${ip})`;
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { ok: false, error: "Nesprávné heslo." };
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = sha256(token).toString("hex");
  await sql`DELETE FROM admin_sessions WHERE expires_at < now()`;
  await sql`DELETE FROM admin_login_attempts WHERE ip = ${ip} OR created_at < now() - interval '1 day'`;
  await sql`
    INSERT INTO admin_sessions (token_hash, expires_at)
    VALUES (${tokenHash}, now() + make_interval(days => ${SESSION_DAYS}))`;

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
  return { ok: true };
}

export async function logout() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await sql`DELETE FROM admin_sessions WHERE token_hash = ${sha256(token).toString("hex")}`;
  }
  store.delete(SESSION_COOKIE);
}

/** Ověří session z HTTP-only cookie proti databázi (výsledek se cachuje v rámci requestu). */
export const isAdmin = cache(async (): Promise<boolean> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return false;
  try {
    const rows = await sql<{ id: number }>`
      SELECT id FROM admin_sessions
      WHERE token_hash = ${sha256(token).toString("hex")} AND expires_at > now()`;
    return rows.length > 0;
  } catch (error) {
    console.error("[auth] Ověření session selhalo:", error);
    return false;
  }
});

/** Použijte na začátku každé administrátorské stránky, dotazu i Server Action. */
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
