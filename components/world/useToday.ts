"use client";

import { useEffect, useState } from "react";
import { todayISO } from "@/lib/dates";

/**
 * "Dnešek" v Praze. Výchozí hodnota přichází ze serveru (žádný hydration mismatch),
 * po návratu do aplikace (např. druhý den ráno) se přepočítá.
 */
export function useToday(serverToday: string) {
  const [today, setToday] = useState(serverToday);
  useEffect(() => {
    const update = () => setToday(todayISO());
    update();
    const onVisible = () => document.visibilityState === "visible" && update();
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(update, 60_000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, []);
  return today;
}
