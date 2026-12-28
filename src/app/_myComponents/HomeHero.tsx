"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { minutes, plans, weekdays, weekFor, isLevel } from "@/lib/plans";
import { useAccount } from "@/lib/supabase/useAccount";
import { finishedThisWeek, useToday, useTraining } from "@/lib/training";
import Barbell from "./Barbell";
import HeroVideo from "./HeroVideo";

export default function HomeHero() {
  const account = useAccount();
  const training = useTraining();
  const today = useToday();
  const { plan } = training;
  const level = training.level ?? (isLevel(account?.level) ? account.level : "beginner");

  if (!plan || today === null) {
    return (
      <Hero
        title="Today’s workout, already planned"
        text="Pick muscle, stamina or strength and get a full week with sets, reps and rest times. Every exercise you finish loads a plate on the bar."
        loaded={[true, true, true, true, true]}
        label="A barbell loaded with five plates on each side"
      >
        <Button asChild size="lg">
          <a href="#plans">Choose a plan</a>
        </Button>
      </Hero>
    );
  }

  const week = weekFor(plan, level, account);
  const finished = finishedThisWeek(training, plan);
  const training_days = week.flatMap((day, i) => (day ? [i] : []));
  const loaded = training_days.map((_, i) => i < finished.size);
  const session = week[today];
  const next = [1, 2, 3, 4, 5, 6].map((n) => (today + n) % 7).find((i) => week[i]);
  const count = `${finished.size} of ${training_days.length} ${plans[plan].name.toLowerCase()} sessions done this week.`;

  const [title, text] = !session
    ? [
        "Rest day",
        next === undefined ? count : `Next is ${week[next]!.name} on ${weekdays[next]}. ${count}`,
      ]
    : finished.has(today)
      ? [`${session.name} is done`, count]
      : [
          `Today is ${session.name}`,
          `${session.exercises.length} exercises, about ${minutes(session, level)} minutes. ${count}`,
        ];

  return (
    <Hero title={title} text={text} loaded={loaded} label={count}>
      {session && !finished.has(today) && (
        <Button asChild size="lg">
          <Link href="/training/workouts">Open workout</Link>
        </Button>
      )}
      <Button asChild size="lg" variant="outline">
        <Link href={`/training/plan/${plan}`}>See the week</Link>
      </Button>
    </Hero>
  );
}

function Hero({
  title,
  text,
  loaded,
  label,
  children,
}: {
  title: string;
  text: string;
  loaded: boolean[];
  label: string;
  children: React.ReactNode;
}) {
  return (
    <section className="hero on-dark relative isolate overflow-hidden pt-[60vw] text-white md:pt-16">
      <HeroVideo />
      <div className="shell">
        <h1 className="display max-w-[12ch] text-[clamp(2.5rem,6.4vw,5rem)]">{title}</h1>
        <p className="mt-5 max-w-sm text-lg text-white/80">{text}</p>
        <div className="mt-6 flex flex-wrap gap-3">{children}</div>
      </div>
      <Barbell
        loaded={loaded}
        label={label}
        className="load-plates relative left-full my-10 w-[52rem] max-w-none -translate-x-[96%] md:left-1/2 md:my-14 md:w-[108%] md:-translate-x-1/2"
      />
    </section>
  );
}
