import type { Metadata } from "next";
import { DatePlanner } from "@/components/planner/DatePlanner";
import { requireUser } from "@/lib/auth";
import { todayISO } from "@/lib/dates";

export const metadata: Metadata = { title: "Date Planner" };
export const dynamic = "force-dynamic";

export default async function PlannerPage() {
  await requireUser();
  return <DatePlanner today={todayISO()} />;
}
