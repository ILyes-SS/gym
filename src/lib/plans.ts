export const levels = ["beginner", "intermediate", "advanced"] as const;
export type Level = (typeof levels)[number];
export type PlanSlug = "muscle" | "stamina" | "strength";

export type Exercise = {
  name: string;
  sets: number;
  /** What one set asks for. A triple gives one value per level. */
  target: string | [string, string, string];
  /** Seconds of work in one set, same shape as target. */
  work?: number | [number, number, number];
  /** Seconds of rest after each set. */
  rest: number;
  cue: string;
  /** True when the lifter picks a weight. */
  weighted?: boolean;
};

export type Session = { name: string; targets: string[]; exercises: Exercise[] };
export type Day = Session | null; // null is a rest day

export type Plan = {
  slug: PlanSlug;
  name: string;
  summary: string;
  week: Day[]; // Monday first, always seven
};

export const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const lift = (
  name: string,
  sets: number,
  target: string,
  rest: number,
  cue: string,
): Exercise => ({ name, sets, target, rest, cue, weighted: true });

const cardio = (
  name: string,
  sets: number,
  minutes: [number, number, number],
  rest: number,
  cue: string,
): Exercise => ({
  name,
  sets,
  target: minutes.map((m) => `${m} min`) as [string, string, string],
  work: minutes.map((m) => m * 60) as [number, number, number],
  rest,
  cue,
});

const warmup = cardio("Warm-up jog", 1, [5, 8, 10], 0, "Slow enough to hold a conversation.");
const cooldown = cardio("Cool-down walk", 1, [5, 5, 5], 0, "Keep moving until your breathing settles.");

export const plans: Record<PlanSlug, Plan> = {
  muscle: {
    slug: "muscle",
    name: "Muscle",
    summary: "Five sessions a week that train every muscle twice, mostly in sets of 8 to 12.",
    week: [
      {
        name: "Push",
        targets: ["chest", "shoulder", "tricep"],
        exercises: [
          lift("Bench press", 4, "8–10 reps", 120, "Shoulder blades pinned back, feet flat."),
          lift("Incline dumbbell press", 3, "10–12 reps", 90, "Bench at about 30 degrees."),
          lift("Seated shoulder press", 3, "8–10 reps", 90, "Ribs down, don't lean back."),
          lift("Lateral raise", 3, "12–15 reps", 60, "Lead with the elbows, stop at shoulder height."),
          lift("Triceps pushdown", 3, "12–15 reps", 60, "Elbows stay at your sides."),
        ],
      },
      {
        name: "Pull",
        targets: ["back", "bicep"],
        exercises: [
          lift("Barbell row", 4, "8–10 reps", 120, "Hinge forward and pull to the lower ribs."),
          lift("Lat pulldown", 3, "10–12 reps", 90, "Drive the elbows down, not back."),
          lift("Seated cable row", 3, "10–12 reps", 90, "Pause for a second at the chest."),
          lift("Face pull", 3, "12–15 reps", 60, "Pull toward your eyebrows."),
          lift("Dumbbell curl", 3, "10–12 reps", 60, "Lower for a count of three."),
        ],
      },
      {
        name: "Legs",
        targets: ["leg", "quad", "hamstring", "glute", "calf", "calves"],
        exercises: [
          lift("Back squat", 4, "8–10 reps", 150, "Brace before every rep, knees over toes."),
          lift("Romanian deadlift", 3, "8–10 reps", 120, "Push the hips back until the hamstrings stretch."),
          lift("Leg press", 3, "10–12 reps", 90, "Don't let the lower back peel off the pad."),
          lift("Leg curl", 3, "12–15 reps", 60, "Control the way back."),
          lift("Standing calf raise", 4, "12–15 reps", 45, "Full stretch at the bottom."),
        ],
      },
      null,
      {
        name: "Upper body",
        targets: ["upper", "arm"],
        exercises: [
          lift("Overhead press", 4, "6–8 reps", 120, "Squeeze the glutes, bar close to the face."),
          lift("Chest-supported row", 4, "8–10 reps", 90, "Chest stays on the pad."),
          lift("Dumbbell bench press", 3, "10–12 reps", 90, "Lower to a deep, comfortable stretch."),
          lift("Hammer curl", 3, "10–12 reps", 60, "Thumbs up all the way."),
          lift("Overhead triceps extension", 3, "10–12 reps", 60, "Upper arms stay still."),
        ],
      },
      {
        name: "Lower body",
        targets: ["lower"],
        exercises: [
          lift("Front squat", 4, "6–8 reps", 150, "Elbows high, torso tall."),
          lift("Hip thrust", 3, "8–12 reps", 90, "Chin tucked, pause at the top."),
          lift("Walking lunge", 3, "10 reps each leg", 90, "Long steps, front heel down."),
          lift("Leg extension", 3, "12–15 reps", 60, "Hold the top for a second."),
          { name: "Hanging knee raise", sets: 3, target: "10–15 reps", rest: 60, cue: "Curl the hips up, don't swing." },
        ],
      },
      null,
    ],
  },
  stamina: {
    slug: "stamina",
    name: "Stamina",
    summary: "Four sessions a week that mix hard intervals with easy distance so you can go for longer.",
    week: [
      {
        name: "Intervals",
        targets: ["interval", "speed", "hiit"],
        exercises: [
          warmup,
          cardio("Hard run", 5, [2, 3, 4], 90, "You can say a few words, not a sentence."),
          cooldown,
        ],
      },
      {
        name: "Circuit",
        targets: ["circuit", "full body", "core"],
        exercises: [
          lift("Kettlebell swing", 4, "15 reps", 45, "The hips do the work, the arms just hold on."),
          { name: "Push-up", sets: 4, target: "10–15 reps", rest: 45, cue: "Straight line from head to heels." },
          { name: "Box step-up", sets: 4, target: "10 reps each leg", rest: 45, cue: "Push through the whole foot." },
          { name: "Plank", sets: 3, target: ["30 s", "45 s", "60 s"], work: [30, 45, 60], rest: 45, cue: "Squeeze the glutes, keep breathing." },
        ],
      },
      null,
      {
        name: "Tempo run",
        targets: ["tempo", "threshold"],
        exercises: [
          warmup,
          cardio("Tempo run", 2, [8, 12, 15], 120, "Comfortably hard. Finish the second as fast as the first."),
          cooldown,
        ],
      },
      null,
      {
        name: "Long easy run",
        targets: ["long", "distance", "endurance", "cardio"],
        exercises: [
          cardio("Easy run", 1, [30, 50, 75], 0, "Slower than feels natural. Walk breaks are fine."),
          cooldown,
        ],
      },
      null,
    ],
  },
  strength: {
    slug: "strength",
    name: "Strength",
    summary: "Four sessions a week, each built on one heavy barbell lift with long rests.",
    week: [
      {
        name: "Squat",
        targets: ["squat", "leg", "quad"],
        exercises: [
          lift("Back squat", 5, "5 reps", 180, "Big breath, brace, then descend."),
          lift("Paused squat", 3, "3 reps", 150, "Two full seconds at the bottom."),
          lift("Leg press", 3, "8 reps", 120, "Smooth reps, no bouncing."),
          { name: "Ab wheel", sets: 3, target: "8–10 reps", rest: 75, cue: "Only go as far as your back stays flat." },
        ],
      },
      {
        name: "Bench press",
        targets: ["bench", "chest"],
        exercises: [
          lift("Bench press", 5, "5 reps", 180, "Same touch point on every rep."),
          lift("Close-grip bench press", 3, "6 reps", 150, "Hands at shoulder width."),
          lift("Barbell row", 4, "6–8 reps", 120, "Pull hard, lower slowly."),
          lift("Triceps pushdown", 3, "10–12 reps", 60, "Lock out every rep."),
        ],
      },
      null,
      {
        name: "Deadlift",
        targets: ["deadlift", "back", "hamstring"],
        exercises: [
          lift("Deadlift", 4, "4 reps", 210, "Take the slack out of the bar before you pull."),
          lift("Romanian deadlift", 3, "6–8 reps", 150, "Bar stays against the legs."),
          { name: "Pull-up", sets: 4, target: "5–8 reps", rest: 120, cue: "Start each rep from a dead hang." },
          lift("Farmer's carry", 3, "40 m", 90, "Tall posture, short quick steps."),
        ],
      },
      {
        name: "Overhead press",
        targets: ["overhead", "shoulder", "press"],
        exercises: [
          lift("Overhead press", 5, "5 reps", 180, "Move your head through once the bar passes."),
          lift("Push press", 3, "3 reps", 150, "Short dip, fast drive."),
          lift("Lat pulldown", 4, "8–10 reps", 90, "Chest up, elbows down."),
          lift("Lateral raise", 3, "12–15 reps", 60, "Light and strict."),
        ],
      },
      null,
      null,
    ],
  },
};

export const planList = Object.values(plans);
export const isPlan = (value: unknown): value is PlanSlug =>
  typeof value === "string" && Object.hasOwn(plans, value);
export const isLevel = (value: unknown): value is Level =>
  levels.includes(value as Level);

const pick = <T,>(value: T | [T, T, T], level: Level): T =>
  Array.isArray(value) ? value[levels.indexOf(level)] : value;

/** Sets and target for one level: beginners do a set less, advanced lifters a set more. */
export function prescribe(exercise: Exercise, level: Level) {
  const extra = exercise.sets >= 3 ? levels.indexOf(level) - 1 : 0;
  return {
    sets: exercise.sets + extra,
    target: pick(exercise.target, level),
    work: pick(exercise.work ?? 40, level),
  };
}

/** Rough session length, rounded to five minutes. */
export function minutes(session: Session, level: Level) {
  const seconds = session.exercises.reduce((sum, exercise) => {
    const { sets, work } = prescribe(exercise, level);
    return sum + sets * (work + exercise.rest);
  }, 0);
  return Math.max(5, Math.round(seconds / 300) * 5);
}

export type SavedDay = { muscle: string | null; type: "train" | "rest" };
/** What a signed-in user has in Supabase. */
export type Account = { level: string; weeks: Partial<Record<PlanSlug, SavedDay[]>> };

/** The week to show: the account's own days when they exist for this level, else the built-in plan. */
export function weekFor(slug: PlanSlug, level: Level, account: Account | null): Day[] {
  const saved = account?.level === level ? account.weeks[slug] : undefined;
  if (!saved?.length) return plans[slug].week;
  const sessions = [plans[slug], ...planList].flatMap((plan) =>
    plan.week.filter((day) => day !== null),
  );
  return weekdays.map((_, index) => {
    const day = saved[index];
    if (!day || day.type === "rest") return null;
    const muscle = day.muscle?.trim() || "Training";
    const words = muscle.toLowerCase();
    const match = sessions.find(
      (s) => s.name.toLowerCase() === words || s.targets.some((t) => words.includes(t)),
    );
    return {
      name: muscle[0].toUpperCase() + muscle.slice(1),
      targets: [],
      exercises: match?.exercises ?? [],
    };
  });
}
