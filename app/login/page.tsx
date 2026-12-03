import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { HeartGlyph } from "@/components/Heart";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Přihlášení" };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/");
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6 pt-safe pb-safe">
      <div className="mb-8 text-center">
        <HeartGlyph size={64} className="mx-auto" />
        <h1 className="mt-4 text-[2rem] leading-tight">Náš malý svět</h1>
        <p className="mt-1 text-[0.9375rem] text-muted">Jen pro nás dva. Přihlásíš se jen jednou.</p>
      </div>
      <LoginForm />
    </main>
  );
}
