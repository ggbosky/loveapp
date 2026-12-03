import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Přihlášení" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6 pt-safe pb-safe">
      <p className="eyebrow">Our Little World</p>
      <h1 className="mt-2 text-[2.375rem] leading-tight">Administrace</h1>
      <p className="mt-2 mb-8 text-[0.9375rem] text-muted">Jen pro správce našeho malého světa.</p>
      <div className="card p-6">
        <LoginForm />
      </div>
      <Link href="/" className="btn btn-ghost mt-6 self-center">
        Zpět do aplikace
      </Link>
    </main>
  );
}
