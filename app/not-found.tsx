import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col items-center justify-center px-6 text-center">
      <p className="eyebrow">Our Little World</p>
      <h1 className="mt-3 text-4xl">Tady nic není</h1>
      <p className="mt-2 text-muted">Tahle stránka v našem světě neexistuje.</p>
      <Link href="/dashboard" className="btn btn-primary mt-8">
        Zpět domů
      </Link>
    </main>
  );
}
