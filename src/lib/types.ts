export const GOALS = ["muscle", "stamina", "strength"] as const;
export type Goal = (typeof GOALS)[number];

export const LEVELS = ["beginner", "intermediate", "advanced"] as const;
export type Level = (typeof LEVELS)[number];

export type Profile = {
  id: string;
  full_name: string | null;
  level: Level | null;
};

export type Plan = {
  id: string;
  goal: Goal;
  level: Level;
  name: string;
};

export type Exercise = {
  id: string;
  day_id: string;
  position: number;
  name: string;
  sets: number;
  reps: string;
  rest_seconds: number | null;
};

export type Day = {
  id: string;
  plan_id: string;
  day_index: number;
  muscle: string | null;
  type: "train" | "rest";
  exercises: Exercise[];
};

export type WorkoutLog = {
  id: string;
  user_id: string;
  exercise: string;
  sets: number;
  reps: number;
  weight: number | null;
  logged_at: string;
};

export function isGoal(value: string): value is Goal {
  return (GOALS as readonly string[]).includes(value);
}

export function isLevel(value: string): value is Level {
  return (LEVELS as readonly string[]).includes(value);
}
