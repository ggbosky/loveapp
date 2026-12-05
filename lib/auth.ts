import "server-only";
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isDatabaseConfigured, sql } from "@/lib/db";
import { ADMIN_PERSON, isPerson, type Person } from "@/lib/people";

export const SESSION_COOKIE = "olw_session";
const SESSION_DAYS = 180;
const MAX_FAILED_ATTEMPTS = 8;
const ATTEMPT_WINDOW_MINUTES = 15;

const sha256 = (value: string) => createHash("sha256").update(value).digest();
const tokenHash = (token: string) => sha256(token).toString("hex");

/** Heslo každé osoby z proměnných prostředí (ADMIN_PASSWORD je starší název Kájova hesla). */
function passwordFor(person: Person): string | undefined {
  if (person === "kaja") return process.env.KAJA_PASSWORD || process.env.ADMIN_PASSWORD;
  return process.env.VERCA_PASSWORD;
}

/** Porovnání hesla v konstantním čase (porovnávají se hashe stejné délky). */
function passwordMatches(person: Person, candidate: string): boolean {
  const expected = passwordFor(person);
  if (!expected) return false;
  return timingSafeEqual(sha256(candidate), sha256(expected));
}

async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

export type LoginResult = { ok: true } | { ok: false; error: string };

/**
 * Hesla platí, jakmile jsou nastavená KAJA_PASSWORD i VERCA_PASSWORD.
 * LOGIN_PASSWORDS=off je vypne (stačí vybrat profil), LOGIN_PASSWORDS=on je vynutí.
 */
export function passwordsEnabled() {
  const mode = process.env.LOGIN_PASSWORDS;
  if (mode === "off") return false;
  if (mode === "on") return true;
  return Boolean(passwordFor("kaja") && passwordFor("verca"));
}

export async function login(person: Person, password: string): Promise<LoginResult> {
  if (!passwordsEnabled()) return startSession(person);

  if (!passwordFor(person)) {
    return {
      ok: false,
      error: `Heslo pro tuto osobu není nastavené (proměnná ${person === "kaja" ? "KAJA_PASSWORD" : "VERCA_PASSWORD"}).`,
    };
  }

  const ip = await clientIp();
  const [{ attempts }] = await sql<{ attempts: number }>`
    SELECT count(*)::int AS attempts FROM admin_login_attempts
    WHERE ip = ${ip} AND created_at > now() - make_interval(mins => ${ATTEMPT_WINDOW_MINUTES})`;
  if (attempts >= MAX_FAILED_ATTEMPTS) {
    return { ok: false, error: "Příliš mnoho pokusů. Zkus to prosím za chvíli znovu." };
  }

  if (!passwordMatches(person, password)) {
    await sql`INSERT INTO admin_login_attempts (ip) VALUES (${ip})`;
    await new Promise((resolve) => setTimeout(resolve, 500));
    return { ok: false, error: "Tohle heslo nesedí." };
  }

  await sql`DELETE FROM admin_login_attempts WHERE ip = ${ip} OR created_at < now() - interval '1 day'`;
  return startSession(person);
}

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  } as const;
}

/** Bez databáze (a bez hesel) si pamatujeme jen vybraný profil v cookie. */
const NO_DB_PREFIX = "nodb.";

async function startSession(person: Person): Promise<LoginResult> {
  if (!isDatabaseConfigured()) {
    (await cookies()).set(SESSION_COOKIE, NO_DB_PREFIX + person, cookieOptions());
    return { ok: true };
  }
  const token = randomBytes(32).toString("base64url");
  await sql`DELETE FROM admin_sessions WHERE expires_at < now()`;
  await sql`
    INSERT INTO admin_sessions (token_hash, person, expires_at)
    VALUES (${tokenHash(token)}, ${person}, now() + make_interval(days => ${SESSION_DAYS}))`;

  (await cookies()).set(SESSION_COOKIE, token, cookieOptions());
  return { ok: true };
}

export async function logout() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token && isDatabaseConfigured()) await sql`DELETE FROM admin_sessions WHERE token_hash = ${tokenHash(token)}`;
  store.delete(SESSION_COOKIE);
}

/** Přihlášená osoba podle HTTP-only cookie (ověřeno proti DB, cachováno v rámci requestu). */
export const getCurrentUser = cache(async (): Promise<Person | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || token.length > 100) return null;
  if (!isDatabaseConfigured()) {
    const person = token.startsWith(NO_DB_PREFIX) ? token.slice(NO_DB_PREFIX.length) : null;
    return !passwordsEnabled() && isPerson(person) ? person : null;
  }
  try {
    const [row] = await sql<{ person: string }>`
      SELECT person FROM admin_sessions WHERE token_hash = ${tokenHash(token)} AND expires_at > now()`;
    return row && isPerson(row.person) ? row.person : null;
  } catch (error) {
    console.error("[auth] Ověření session selhalo:", error);
    return null;
  }
});

/** Stránky i akce pro oba – bez přihlášení přesměruje na /login. */
export async function requireUser(): Promise<Person> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function isAdmin(): Promise<boolean> {
  return (await getCurrentUser()) === ADMIN_PERSON;
}

/** Administrace – jen pro Káju. */
export async function requireAdmin(): Promise<Person> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (user !== ADMIN_PERSON) redirect("/dashboard");
  return user;
}
