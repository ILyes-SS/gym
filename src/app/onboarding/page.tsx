import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { setLevel } from "@/app/training/actions";
import { LEVELS } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = { title: "Choose your level" };

const LEVEL_DESCRIPTIONS: Record<(typeof LEVELS)[number], string> = {
  beginner: "New to training, or coming back after a long break.",
  intermediate: "Training consistently for 6+ months.",
  advanced: "Several years of serious, structured training.",
};

export default async function OnboardingPage() {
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

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="text-3xl font-bold">What&apos;s your experience level?</h1>
      <p className="mt-2 text-muted-foreground">
        We use this to pick the right weekly plan for each goal. You can change
        it here any time.
      </p>

      <div className="mt-8 space-y-4">
        {LEVELS.map((level) => (
          <Card key={level}>
            <CardHeader>
              <CardTitle className="capitalize">{level}</CardTitle>
              <CardDescription>{LEVEL_DESCRIPTIONS[level]}</CardDescription>
            </CardHeader>
            <CardContent>
              <form action={setLevel}>
                <input type="hidden" name="level" value={level} />
                <Button
                  type="submit"
                  variant={profile?.level === level ? "default" : "outline"}
                >
                  {profile?.level === level ? "Current level" : `Select ${level}`}
                </Button>
              </form>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
