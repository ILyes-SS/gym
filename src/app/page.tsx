import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Dumbbell, CalendarCheck, NotebookPen } from "lucide-react";
import type { Level, WorkoutLog } from "@/lib/types";

export default async function Home() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <section className="mx-auto max-w-2xl py-16 text-center">
        <Dumbbell className="mx-auto mb-6 h-14 w-14" />
        <h1 className="text-4xl font-bold tracking-tight">
          Train with a plan.
        </h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Pick a goal — muscle, strength, or stamina — get a weekly plan
          matched to your level, and log every workout along the way.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button asChild size="lg">
            <Link href="/signup">Get started</Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/login">Log in</Link>
          </Button>
        </div>
      </section>
    );
  }

  const [{ data: profile }, { data: recentLogs }] = await Promise.all([
    supabase.from("users").select("full_name, level").eq("id", user.id).single(),
    supabase
      .from("workout_logs")
      .select()
      .eq("user_id", user.id)
      .order("logged_at", { ascending: false })
      .limit(5),
  ]);

  const name =
    profile?.full_name ?? (user.user_metadata?.full_name as string) ?? "there";
  const level = profile?.level as Level | null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Welcome back, {name}!</h1>
        <p className="mt-1 text-muted-foreground">
          {level
            ? `You're training at the ${level} level.`
            : "Set your level to unlock your training plans."}
        </p>
      </div>

      {!level && (
        <Card>
          <CardHeader>
            <CardTitle>Finish setting up</CardTitle>
            <CardDescription>
              Tell us your experience level so we can pick the right plan for
              you.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/onboarding">Choose my level</Link>
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarCheck className="h-5 w-5" /> Training plan
            </CardTitle>
            <CardDescription>
              Your weekly schedule for muscle, strength, or stamina.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/training/plan/muscle">View plan</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <NotebookPen className="h-5 w-5" /> Workout log
            </CardTitle>
            <CardDescription>
              Record your sets, reps, and weights to track progress.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/training/workouts">Log a workout</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent workouts</CardTitle>
        </CardHeader>
        <CardContent>
          {recentLogs && recentLogs.length > 0 ? (
            <ul className="divide-y">
              {(recentLogs as WorkoutLog[]).map((log) => (
                <li
                  key={log.id}
                  className="flex items-center justify-between py-2 text-sm"
                >
                  <span className="font-medium">{log.exercise}</span>
                  <span className="text-muted-foreground">
                    {log.sets} × {log.reps}
                    {log.weight != null ? ` @ ${log.weight} kg` : ""} ·{" "}
                    {new Date(log.logged_at).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              No workouts logged yet.{" "}
              <Link href="/training/workouts" className="underline">
                Log your first one
              </Link>
              .
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
