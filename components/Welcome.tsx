"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Heart } from "./Heart";

export function Welcome({ message }: { message: string }) {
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
    <main className="relative mx-auto flex min-h-dvh w-full max-w-md flex-col items-center px-6 pt-safe pb-safe">
      <section className="flex w-full flex-1 flex-col items-center justify-center py-6 text-center">
        <div
          className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            leaving ? "scale-[1.35] opacity-0" : "scale-100 opacity-100"
          }`}
        >
          <Heart size={124} />
        </div>
        <p
          className={`mt-2 font-display text-[1.1875rem] leading-[1.5] font-semibold whitespace-pre-line text-ink transition-all duration-500 ${
            leaving ? "translate-y-3 opacity-0" : "animate-rise [animation-delay:150ms]"
          }`}
        >
          {message}
        </p>
      </section>

      <div
        className={`sticky bottom-0 w-full pt-2 pb-3 transition-all duration-500 ${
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
