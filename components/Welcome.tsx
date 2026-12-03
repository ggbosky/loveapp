"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart } from "./Heart";

type WelcomeProps = { message: string; since: string };

export function Welcome({ message, since }: WelcomeProps) {
  const router = useRouter();
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    router.prefetch("/dashboard");
  }, [router]);

  function open() {
    if (leaving) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      router.push("/dashboard");
      return;
    }
    setLeaving(true);
    window.setTimeout(() => router.push("/dashboard"), 650);
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden px-6 pt-safe pb-safe">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-[18%] mx-auto h-[420px] max-w-[520px] rounded-full bg-surface blur-3xl"
      />

      <p
        className={`eyebrow relative mt-6 transition-all duration-500 ${leaving ? "-translate-y-2 opacity-0" : "animate-fade"}`}
      >
        Our Little World
      </p>

      <section className="relative flex w-full max-w-sm flex-1 flex-col items-center justify-center text-center">
        <div
          className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            leaving ? "scale-[1.18] opacity-0" : "scale-100 opacity-100"
          }`}
        >
          <Heart size={128} />
        </div>

        <div
          className={`mt-6 transition-all duration-500 ${leaving ? "translate-y-3 opacity-0" : "animate-rise [animation-delay:200ms]"}`}
        >
          <p className="font-serif text-[1.65rem] leading-[1.3] text-ink italic whitespace-pre-line">{message}</p>
          <p className="mt-6 text-sm text-muted">
            Spolu od <span className="tabular-nums">{since}</span>
          </p>
        </div>
      </section>

      <div
        className={`relative mb-4 w-full max-w-sm transition-all duration-500 ${
          leaving ? "translate-y-4 opacity-0" : "animate-rise [animation-delay:420ms]"
        }`}
      >
        <button type="button" onClick={open} className="btn btn-primary w-full py-4 text-base">
          Otevřít náš malý svět
        </button>
      </div>
    </main>
  );
}
