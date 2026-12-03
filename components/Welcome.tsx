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
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      router.push("/dashboard");
      return;
    }
    setLeaving(true);
    window.setTimeout(() => router.push("/dashboard"), 600);
  }

  return (
    <main className="relative flex min-h-dvh flex-col items-center overflow-hidden px-6 pt-safe pb-safe">
      <section className="relative flex w-full max-w-sm flex-1 flex-col items-center justify-center text-center">
        <div
          className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            leaving ? "scale-[1.35] opacity-0" : "scale-100 opacity-100"
          }`}
        >
          <Heart size={140} />
        </div>

        <div className={`mt-4 transition-all duration-500 ${leaving ? "translate-y-3 opacity-0" : "animate-rise [animation-delay:150ms]"}`}>
          <p className="font-display text-[1.5rem] leading-[1.35] font-semibold whitespace-pre-line text-ink">{message}</p>
          <p className="mt-5 inline-flex rounded-full bg-white/70 px-4 py-1.5 text-sm font-semibold text-rose-ink">
            Spolu od <span className="ml-1 tabular-nums">{since}</span>
          </p>
        </div>
      </section>

      <div
        className={`relative mb-3 w-full max-w-sm transition-all duration-500 ${
          leaving ? "translate-y-4 opacity-0" : "animate-rise [animation-delay:350ms]"
        }`}
      >
        <button type="button" onClick={open} className="btn btn-primary min-h-[58px] w-full text-[1.125rem]">
          Otevřít náš malý svět
        </button>
      </div>
    </main>
  );
}
