import type { Metadata } from "next";
import { DatePlanner } from "@/components/planner/DatePlanner";
import { todayISO } from "@/lib/dates";

export const metadata: Metadata = { title: "Date Planner" };
export const dynamic = "force-dynamic";

export default function PlannerPage() {
  return <DatePlanner today={todayISO()} />;
}
