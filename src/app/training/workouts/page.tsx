import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { deleteWorkoutLog } from "@/app/training/actions";
import type { WorkoutLog } from "@/lib/types";
import WorkoutLogForm from "./WorkoutLogForm";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Trash2 } from "lucide-react";

export const metadata: Metadata = { title: "Workout Log" };

export default async function WorkoutsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: logs, error } = await supabase
    .from("workout_logs")
    .select()
    .eq("user_id", user.id)
    .order("logged_at", { ascending: false })
    .returns<WorkoutLog[]>();
  if (error) {
    throw new Error("Could not load your workout history.");
  }

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Workout log</h1>

      <Card>
        <CardHeader>
          <CardTitle>Log a workout</CardTitle>
          <CardDescription>
            Record an exercise you just finished — sets, reps, and weight.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <WorkoutLogForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>History</CardTitle>
          <CardDescription>
            {logs.length > 0
              ? `${logs.length} workout${logs.length === 1 ? "" : "s"} logged`
              : "Nothing logged yet — your history will appear here."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {logs.length > 0 && (
            <ul className="divide-y">
              {logs.map((log) => (
                <li
                  key={log.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3"
                >
                  <div>
                    <p className="font-medium">{log.exercise}</p>
                    <p className="text-sm text-muted-foreground">
                      {log.sets} sets × {log.reps} reps
                      {log.weight != null ? ` @ ${log.weight} kg` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">
                      {new Date(log.logged_at).toLocaleDateString(undefined, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                    <form action={deleteWorkoutLog.bind(null, log.id)}>
                      <Button
                        type="submit"
                        variant="ghost"
                        size="icon"
                        aria-label={`Delete ${log.exercise} entry`}
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    </form>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
