import type { Metadata } from "next";
import { isPlan } from "@/lib/plans";
import { getAccount } from "@/lib/supabase/account";
import Workout from "./Workout";

export const metadata: Metadata = { title: "Workout" };

type Props = { searchParams: Promise<{ plan?: string; day?: string }> };

export default async function WorkoutPage({ searchParams }: Props) {
  const { plan, day } = await searchParams;
  return (
    <Workout
      plan={isPlan(plan) ? plan : null}
      day={day && /^[0-6]$/.test(day) ? Number(day) : null}
      account={await getAccount()}
    />
  );
}
