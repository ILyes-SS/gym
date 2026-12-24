import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { planList, weekdays } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { planField } from "./_myComponents/planStyles";
import HomeHero from "./_myComponents/HomeHero";
import { getAccount } from "@/lib/supabase/account";

export const metadata: Metadata = { title: { absolute: "Gym: weekly training plans" } };

export default async function Home() {
  return (
    <>
      <HomeHero account={await getAccount()} />
      <section id="plans" aria-label="Training plans" className="scroll-mt-16">
        {planList.map((plan) => (
          <Link
            key={plan.slug}
            href={`/training/plan/${plan.slug}`}
            className={cn(
              "group block focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-current",
              planField[plan.slug],
            )}
          >
            <div className="shell grid gap-6 py-10 md:grid-cols-[1.25fr_1fr] md:items-end md:gap-10 md:py-14">
              <div>
                <h2 className="display flex items-center gap-3 text-5xl lg:text-7xl">
                  {plan.name}
                  <ArrowRight
                    aria-hidden
                    className="size-8 shrink-0 transition-transform group-hover:translate-x-2 lg:size-12"
                  />
                </h2>
                <p className="mt-4 max-w-md text-lg">{plan.summary}</p>
              </div>
              <ol className="grid grid-cols-7 gap-1.5" aria-label={`${plan.name} week`}>
                {plan.week.map((day, i) => (
                  <li key={i} className="flex min-w-0 flex-col justify-end gap-2">
                    <span
                      aria-hidden
                      className={cn(
                        "rounded-md border-2 border-current",
                        day ? "h-20 bg-current md:h-28" : "h-6 opacity-60",
                      )}
                    />
                    <span className="text-sm font-medium">
                      {weekdays[i].slice(0, 3)}
                      <span className="sr-only">: {day?.name ?? "Rest"}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          </Link>
        ))}
      </section>
    </>
  );
}
