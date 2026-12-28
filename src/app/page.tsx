import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { planList, weekdays } from "@/lib/plans";
import { cn } from "@/lib/utils";
import { planField } from "./_myComponents/planStyles";
import PlanPhoto from "./_myComponents/PlanPhoto";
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
              "group relative isolate block overflow-hidden focus-visible:outline-4 focus-visible:-outline-offset-8 focus-visible:outline-current",
              planField[plan.slug],
            )}
          >
            <PlanPhoto
              slug={plan.slug}
              className="-z-10 h-52 w-full max-md:mask-b-from-70% transition-transform duration-700 group-hover:scale-[1.03] md:absolute md:inset-0 md:h-full"
            />
            <div className="shell pt-4 pb-10 md:py-16">
              <div>
                <h2 className="display flex items-center gap-3 text-[2.5rem] min-[360px]:text-5xl lg:text-7xl">
                  {plan.name}
                  <ArrowRight
                    aria-hidden
                    className="size-8 shrink-0 transition-transform group-hover:translate-x-2 lg:size-12"
                  />
                </h2>
                <p className="mt-4 max-w-md text-lg">{plan.summary}</p>
              </div>
              <ol className="mt-8 grid max-w-md grid-cols-7 gap-1.5" aria-label={`${plan.name} week`}>
                {plan.week.map((day, i) => (
                  <li key={i} className="flex min-w-0 flex-col justify-end gap-2">
                    <span
                      aria-hidden
                      className={cn(
                        "rounded-md border-2 border-current",
                        day ? "h-16 bg-current" : "h-5 opacity-60",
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
