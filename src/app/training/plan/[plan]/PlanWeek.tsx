"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import PlateDisc from "@/app/_myComponents/PlateDisc";
import { planField } from "@/app/_myComponents/planStyles";
import { Button } from "@/components/ui/button";
import {
  isLevel,
  levels,
  minutes,
  planList,
  plans,
  prescribe,
  weekdays,
  weekFor,
  type PlanSlug,
} from "@/lib/plans";
import { useAccount } from "@/lib/supabase/useAccount";
import { finishedThisWeek, updateTraining, useToday, useTraining } from "@/lib/training";
import { cn } from "@/lib/utils";

export default function PlanWeek({ slug }: { slug: PlanSlug }) {
  const account = useAccount();
  const training = useTraining();
  const today = useToday();
  const [picked, setPicked] = useState<number | null>(null);

  const plan = plans[slug];
  const level = training.level ?? (isLevel(account?.level) ? account.level : "beginner");
  const week = weekFor(slug, level, account);
  const finished = finishedThisWeek(training, slug);
  // On a rest day, open on the next training day so there is something to see.
  const from = today ?? 0;
  const upcoming = week.findIndex((_, i) => week[(from + i) % 7]);
  const selected = picked ?? (from + Math.max(upcoming, 0)) % 7;
  const session = week[selected];
  const following = training.plan === slug;

  return (
    <>
      <section className={cn("relative isolate overflow-hidden", planField[slug])}>
        <PlateDisc
          slug={slug}
          className="absolute -top-20 -right-[8.5rem] -z-10 w-56 max-[359px]:hidden md:top-1/2 md:-right-[16%] lg:right-[4%] md:w-[min(30rem,46vw)] md:-translate-y-1/2"
        />
        <div className="shell py-8 md:py-12">
          <nav aria-label="Plans" className="-ml-3 flex">
            {planList.map((p) => (
              <Link
                key={p.slug}
                href={`/training/plan/${p.slug}`}
                aria-current={p.slug === slug ? "page" : undefined}
                className="flex h-11 items-center rounded-md px-3 font-medium underline-offset-8 outline-current hover:underline focus-visible:outline-2 aria-[current=page]:underline aria-[current=page]:decoration-2"
              >
                {p.name}
              </Link>
            ))}
          </nav>
          <h1 className="display mt-6 text-[clamp(3rem,8vw,6rem)]">{plan.name}</h1>
          <div className="mt-6 space-y-6">
            <p className="max-w-md text-lg">{plan.summary}</p>
            <fieldset>
              <legend className="mb-2 font-medium">Your level</legend>
              <div className="flex max-w-md rounded-lg bg-background p-1 text-foreground">
                {levels.map((l) => (
                  <label
                    key={l}
                    className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-md px-1.5 text-[15px] font-medium capitalize min-[360px]:px-3 has-checked:bg-foreground has-checked:text-background has-focus-visible:ring-3 has-focus-visible:ring-ring sm:px-4"
                  >
                    <input
                      type="radio"
                      name="level"
                      value={l}
                      checked={l === level}
                      onChange={() => updateTraining(() => ({ level: l }))}
                      className="sr-only"
                    />
                    {l}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </section>

      <div className="shell py-8 md:py-12">
        <div role="group" aria-label="Days" className="grid grid-cols-7 gap-1 md:gap-2">
          {week.map((day, i) => (
            <button
              key={i}
              onClick={() => setPicked(i)}
              aria-pressed={i === selected}
              aria-label={`${weekdays[i]}: ${day?.name ?? "Rest"}${finished.has(i) ? ", done" : ""}${i === today ? ", today" : ""}`}
              className={cn(
                "flex min-h-20 min-w-0 cursor-pointer flex-col items-center gap-1.5 rounded-lg border-2 border-transparent bg-muted px-1 py-3 md:min-h-28 md:items-start md:px-3",
                "focus-visible:ring-3 focus-visible:ring-ring focus-visible:outline-none aria-pressed:border-foreground aria-pressed:bg-card",
                !day && "bg-transparent text-muted-foreground",
              )}
            >
              <span className={cn("text-sm", i === today && "font-bold underline underline-offset-4")}>
                {weekdays[i].slice(0, 3)}
              </span>
              {day && (
                <span
                  className={cn(
                    "grid size-6 place-items-center rounded-full md:order-last md:mt-auto",
                    finished.has(i) ? "bg-foreground text-background" : planField[slug],
                  )}
                >
                  {finished.has(i) && <Check className="size-4" />}
                </span>
              )}
              <span className="hidden font-semibold leading-tight md:block md:text-left">
                {day?.name ?? "Rest"}
              </span>
            </button>
          ))}
        </div>

        <section aria-live="polite" className="mt-8 grid gap-8 md:mt-12 md:grid-cols-[1fr_1.6fr] md:gap-12">
          <div>
            <p className="text-muted-foreground">
              {weekdays[selected]}
              {selected === today && ", today"}
            </p>
            <h2 className="display mt-2 text-4xl md:text-5xl">{session?.name ?? "Rest day"}</h2>
            <p className="mt-3 text-muted-foreground">
              {!session
                ? "Nothing to log. Sleep, eat and take a walk if you feel like moving."
                : session.exercises.length
                  ? `${session.exercises.length} exercises, about ${minutes(session, level)} minutes`
                  : "No exercises are listed for this day yet."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {session && session.exercises.length > 0 && (
                <Button asChild size="lg">
                  <Link href={`/training/workouts?plan=${slug}&day=${selected}`}>
                    {finished.has(selected) ? "Open workout" : "Start workout"}
                  </Link>
                </Button>
              )}
              <Button
                size="lg"
                variant="outline"
                disabled={following}
                onClick={() => updateTraining(() => ({ plan: slug }))}
              >
                {following ? "This is your plan" : "Follow this plan"}
              </Button>
            </div>
          </div>
          {!session && (
            <Image
              src="/media/rest.jpg"
              alt=""
              width={1280}
              height={720}
              sizes="(min-width: 48rem) 45rem, 100vw"
              className="rounded-xl"
            />
          )}
          {session && (
            <ol className="divide-y border-y">
              {session.exercises.map((exercise) => {
                const { sets, target } = prescribe(exercise, level);
                return (
                  <li key={exercise.name} className="flex items-baseline justify-between gap-4 py-4">
                    <div>
                      <h3 className="text-lg font-semibold">{exercise.name}</h3>
                      <p className="text-muted-foreground">{exercise.cue}</p>
                    </div>
                    <p className="shrink-0 text-right font-medium tabular-nums">
                      {sets > 1 && `${sets} × `}
                      {target}
                      {exercise.rest > 0 && (
                        <span className="block text-sm font-normal text-muted-foreground">
                          {exercise.rest} s rest
                        </span>
                      )}
                    </p>
                  </li>
                );
              })}
            </ol>
          )}
        </section>
      </div>
    </>
  );
}
