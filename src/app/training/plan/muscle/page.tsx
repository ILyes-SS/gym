import DayCard from "@/app/_myComponents/DayCard";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export default async function Muscle() {
  const supabase = await createClient();
  const {
    data: { user },
    error: userErr,
  } = await supabase.auth.getUser();
  if (userErr || !user) {
    redirect("/login");
  }

  const { data: userLevel, error: levelErr } = await supabase
    .from("users")
    .select("level")
    .eq("id", user?.id)
    .single();
  if (levelErr || !userLevel) {
    throw new Error("Could not load your level.");
  }

  const { data: plan, error: planErr } = await supabase
    .from("plans")
    .select()
    .like("name", `muscle%${userLevel?.level}`)
    .single();
  if (planErr || !plan) {
    throw new Error("No muscle plan found for your level.");
  }

  const { data: days, error: daysErr } = await supabase
    .from("days")
    .select()
    .eq("plan_id", plan?.id)
    .order("day_index");
  if (daysErr) {
    throw new Error("Could not load plan days.");
  }

  console.log("plan:   ", plan);
  console.log("days:   ", days);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-4">{plan.name}</h1>
      <div className="flex flex-col gap-4">
        {days.map((day) => (
          <DayCard key={day.id} day={day} currentDayIndex={1} />
        ))}
      </div>
    </div>
  );
}
