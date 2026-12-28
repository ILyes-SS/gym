"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import Barbell from "@/app/_myComponents/Barbell";
import { Button } from "@/components/ui/button";
import {
  isLevel,
  isPlan,
  plans,
  prescribe,
  weekdays,
  weekFor,
  type Exercise,
} from "@/lib/plans";
import { useAccount } from "@/lib/supabase/useAccount";
import { sessionKey, updateTraining, useToday, useTraining } from "@/lib/training";
import { cn } from "@/lib/utils";

export default function Workout() {
  const params = useSearchParams();
  const account = useAccount();
  const training = useTraining();
  const today = useToday();
  const [restUntil, setRestUntil] = useState<number | null>(null);

  if (today === null) return <div className="shell py-16" aria-busy="true" />;

  const plan = params.get("plan");
  const slug = isPlan(plan) ? plan : training.plan;
  if (!slug) {
    return (
      <Message title="Pick a plan first" text="Your workout for the day comes from the plan you follow.">
        <Button asChild size="lg">
          <Link href="/#plans">See the plans</Link>
        </Button>
      </Message>
    );
  }

  const level = training.level ?? (isLevel(account?.level) ? account.level : "beginner");
  const day = params.get("day") ?? "";
  const index = /^[0-6]$/.test(day) ? Number(day) : today;
  const session = weekFor(slug, level, account)[index];

  if (!session?.exercises.length) {
    return (
      <Message
        title={session ? session.name : "Rest day"}
        text={
          session
            ? "No exercises are listed for this day yet."
            : `${weekdays[index]} has no training in the ${plans[slug].name.toLowerCase()} plan. You can still open any other day.`
        }
      >
        <Button asChild size="lg">
          <Link href={`/training/plan/${slug}`}>See the week</Link>
        </Button>
      </Message>
    );
  }

  const key = sessionKey(slug, index);
  const sets = training.log[key]?.sets ?? {};
  const isDone = (e: Exercise, from = sets) => (from[e.name] ?? 0) >= prescribe(e, level).sets;
  const total = session.exercises.reduce((n, e) => n + prescribe(e, level).sets, 0);
  const completed = session.exercises.reduce(
    (n, e) => n + Math.min(sets[e.name] ?? 0, prescribe(e, level).sets),
    0,
  );
  const finished = completed === total;

  // Tapping a set marks everything up to it; tapping the last marked set takes it back.
  const tap = (exercise: Exercise, set: number) => {
    const before = sets[exercise.name] ?? 0;
    const after = before === set ? set - 1 : set;
    const next = { ...sets, [exercise.name]: after };
    const done = session.exercises.every((e) => isDone(e, next));
    updateTraining((state) => ({
      plan: state.plan ?? slug,
      log: { ...state.log, [key]: { sets: next, done } },
    }));
    setRestUntil(
      after > before && !done && exercise.rest ? Date.now() + exercise.rest * 1000 : null,
    );
  };

  return (
    <>
      <div className="shell max-w-3xl pt-5 pb-36 md:pt-9">
        <p className="text-muted-foreground">
          <Link
            href={`/training/plan/${slug}`}
            className="inline-block py-3 font-medium text-foreground underline underline-offset-4"
          >
            {plans[slug].name} plan
          </Link>
          , {weekdays[index]}
        </p>
        <h1 className="display text-5xl md:text-7xl">{session.name}</h1>
        <Barbell
          loaded={session.exercises.map((e) => isDone(e))}
          label={`${completed} of ${total} sets done`}
          className="my-6 w-full short:mx-auto short:w-3/5"
        />
        <p role="status" className="text-lg font-semibold tabular-nums">
          {finished
            ? `Workout done. All ${total} sets are in and the bar is full.`
            : `${completed} of ${total} sets done`}
        </p>

        <ol className="mt-6 space-y-3">
          {session.exercises.map((exercise) => {
            const { sets: count, target } = prescribe(exercise, level);
            const done = sets[exercise.name] ?? 0;
            return (
              <li key={exercise.name} className="rounded-xl border bg-card p-4 md:p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-bold">{exercise.name}</h2>
                    <p className="mt-0.5 text-muted-foreground">{exercise.cue}</p>
                  </div>
                  <p className="shrink-0 pt-0.5 font-medium">{target}</p>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div role="group" aria-label={`${exercise.name} sets`} className="flex flex-wrap gap-1.5">
                    {Array.from({ length: count }, (_, i) => i + 1).map((set) => (
                      <button
                        key={set}
                        onClick={() => tap(exercise, set)}
                        aria-pressed={set <= done}
                        aria-label={`Set ${set}`}
                        className={cn(
                          "grid size-11 cursor-pointer place-items-center rounded-full border-2 border-input text-lg font-semibold",
                          "focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background",
                        )}
                      >
                        {set <= done ? <Check aria-hidden /> : set}
                      </button>
                    ))}
                  </div>
                  {exercise.weighted && (
                    <label className="flex w-full items-center gap-2 font-medium sm:w-auto">
                      <span className="mr-auto sm:sr-only">
                        <span className="sr-only">{exercise.name} </span>Weight
                        <span className="sr-only"> in kilograms</span>
                      </span>
                      <input
                        type="number"
                        inputMode="decimal"
                        min="0"
                        step="0.5"
                        placeholder="0"
                        value={training.weights[exercise.name] ?? ""}
                        onChange={(event) => {
                          const { value } = event.target;
                          updateTraining((state) => ({
                            weights: { ...state.weights, [exercise.name]: value },
                          }));
                        }}
                        className="h-11 w-20 [appearance:textfield] rounded-md border border-input bg-card px-2 text-right text-lg tabular-nums outline-none [&::-webkit-inner-spin-button]:appearance-none focus-visible:ring-3 focus-visible:ring-ring"
                      />
                      kg
                    </label>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
        <p className="mt-6 text-muted-foreground">
          Sets and weights are saved in this browser. Weights carry over to your next session.
        </p>
      </div>
      {restUntil && (
        <RestTimer
          until={restUntil}
          onExtend={() => setRestUntil(Math.max(restUntil, Date.now()) + 30_000)}
          onClose={() => setRestUntil(null)}
        />
      )}
    </>
  );
}

function RestTimer({
  until,
  onExtend,
  onClose,
}: {
  until: number;
  onExtend: () => void;
  onClose: () => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  const over = left === 0;

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [until]);

  useEffect(() => {
    if (over) navigator.vibrate?.([200, 100, 200]);
  }, [over]);

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-20 pb-[env(safe-area-inset-bottom)]",
        over ? "bg-plate-green text-white" : "bg-foreground text-background",
      )}
    >
      <div className="shell flex h-20 max-w-3xl items-center gap-1 sm:gap-2 short:h-16">
        <p role="timer" className="display mr-auto whitespace-nowrap text-3xl tabular-nums">
          {over ? "Next set" : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}
          {!over && <span className="ml-3 hidden text-base font-medium tracking-normal min-[360px]:inline">rest</span>}
        </p>
        {!over && (
          <Button size="lg" variant="ghost" className="px-4 hover:bg-white/15 hover:text-white sm:px-6" onClick={onExtend}>
            +30 s
          </Button>
        )}
        <Button size="lg" variant="outline" className="text-foreground" onClick={onClose}>
          {over ? "Close" : "Skip"}
        </Button>
      </div>
    </div>
  );
}

function Message({
  title,
  text,
  children,
}: {
  title: string;
  text: string;
  children: React.ReactNode;
}) {
  return (
    <div className="shell py-12 md:py-20">
      <h1 className="display text-5xl md:text-7xl">{title}</h1>
      <p className="mt-4 max-w-lg text-lg text-muted-foreground">{text}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}
