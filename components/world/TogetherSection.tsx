"use client";

import { useMemo } from "react";
import { getRelationshipStats } from "@/lib/dates";
import { RelationshipCounter } from "./RelationshipCounter";
import { MonthCelebration } from "./MonthCelebration";
import { MonthTimeline } from "./MonthTimeline";
import { useToday } from "./useToday";

type Props = { startDate: string; serverToday: string; hasUnlockedSurprise: boolean };

export function TogetherSection({ startDate, serverToday, hasUnlockedSurprise }: Props) {
  const today = useToday(serverToday);
  const stats = useMemo(() => getRelationshipStats(startDate, today), [startDate, today]);

  return (
    <>
      <MonthCelebration stats={stats} startDate={startDate} hasUnlockedSurprise={hasUnlockedSurprise} />
      <RelationshipCounter stats={stats} startDate={startDate} />
      <MonthTimeline stats={stats} startDate={startDate} />
    </>
  );
}
