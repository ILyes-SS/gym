import DayCard from "@/app/_myComponents/DayCard";
import { createClient } from "@/lib/supabase/server";
import { isGoal, type Day, type Plan } from "@/lib/types";
import { notFound, redirect } from "next/navigation";

// Monday = 1 … Sunday = 7, matching days.day_index
function todayIndex() {
  return ((new Date().getDay() + 6) % 7) + 1;
}

export default async function PlanPage({
  params,
}: {
  params: Promise<{ goal: string }>;
}) {
  const { goal } = await params;
  if (!isGoal(goal)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("users")
    .select("level")
    .eq("id", user.id)
    .single();
  if (!profile?.level) redirect("/onboarding");

  const { data: plan } = await supabase
    .from("plans")
    .select()
    .eq("goal", goal)
    .eq("level", profile.level)
    .single<Plan>();
  if (!plan) {
    throw new Error(
      `No ${goal} plan found for the ${profile.level} level. Make sure the database is seeded (supabase/schema.sql).`
    );
  }

  const { data: days, error: daysErr } = await supabase
    .from("days")
    .select("*, exercises(*)")
    .eq("plan_id", plan.id)
    .order("day_index")
    .order("position", { referencedTable: "exercises" })
    .returns<Day[]>();
  if (daysErr || !days) {
    throw new Error("Could not load the plan days.");
  }

  const { data: completions } = await supabase
    .from("day_completions")
    .select("day_id")
    .eq("user_id", user.id)
    .in(
      "day_id",
      days.map((d) => d.id)
    );
  const completedIds = new Set(completions?.map((c) => c.day_id));

  const trainDays = days.filter((d) => d.type === "train");
  const completedCount = trainDays.filter((d) => completedIds.has(d.id)).length;
  const currentDayIndex = todayIndex();

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
        <h1 className="text-3xl font-bold">{plan.name}</h1>
        <p className="text-sm text-muted-foreground">
          {completedCount} / {trainDays.length} training days completed this
          week
        </p>
      </div>
      <div className="flex flex-col gap-4">
        {days.map((day) => (
          <DayCard
            key={day.id}
            day={day}
            currentDayIndex={currentDayIndex}
            isCompleted={completedIds.has(day.id)}
          />
        ))}
      </div>
    </div>
  );
}
