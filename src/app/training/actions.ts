"use server";

import { createClient } from "@/lib/supabase/server";
import { isLevel } from "@/lib/types";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type WorkoutFormState = {
  error?: string;
  success?: string;
};

export async function setLevel(formData: FormData) {
  const level = formData.get("level") as string;
  if (!isLevel(level)) return;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // upsert so the profile row exists even if the signup trigger is missing
  const { error } = await supabase
    .from("users")
    .upsert({ id: user.id, level }, { onConflict: "id" });
  if (error) {
    throw new Error("Could not save your level. Please try again.");
  }

  revalidatePath("/", "layout");
  redirect("/training/plan/muscle");
}

export async function toggleDayCompletion(dayId: string, completed: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  if (completed) {
    await supabase
      .from("day_completions")
      .delete()
      .eq("user_id", user.id)
      .eq("day_id", dayId);
  } else {
    await supabase
      .from("day_completions")
      .upsert(
        { user_id: user.id, day_id: dayId },
        { onConflict: "user_id,day_id" }
      );
  }

  revalidatePath("/training", "layout");
}

export async function logWorkout(
  prevState: WorkoutFormState,
  formData: FormData
): Promise<WorkoutFormState> {
  const exercise = (formData.get("exercise") as string)?.trim();
  const sets = Number(formData.get("sets"));
  const reps = Number(formData.get("reps"));
  const weightRaw = (formData.get("weight") as string)?.trim();
  const weight = weightRaw ? Number(weightRaw) : null;

  if (!exercise) return { error: "Exercise name is required." };
  if (!Number.isInteger(sets) || sets < 1)
    return { error: "Sets must be a positive whole number." };
  if (!Number.isInteger(reps) || reps < 1)
    return { error: "Reps must be a positive whole number." };
  if (weight !== null && (Number.isNaN(weight) || weight < 0))
    return { error: "Weight must be a non-negative number." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { error } = await supabase.from("workout_logs").insert({
    user_id: user.id,
    exercise,
    sets,
    reps,
    weight,
  });
  if (error) return { error: error.message };

  revalidatePath("/training/workouts");
  revalidatePath("/");
  return { success: "Workout logged!" };
}

export async function deleteWorkoutLog(id: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  await supabase
    .from("workout_logs")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  revalidatePath("/training/workouts");
  revalidatePath("/");
}
