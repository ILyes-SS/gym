"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GOALS, type Goal } from "@/lib/types";

const PLAN_IMAGES: Record<Goal, string> = {
  muscle: "/images/muscle.png",
  stamina: "/images/stamina.png",
  strength: "/images/strength.png",
};

const PlansSlider = () => {
  const pathname = usePathname();
  const segments = pathname.split("/");
  const current = segments[segments.length - 1];

  return (
    <div className="mb-8">
      <div className="flex justify-center gap-2">
        {GOALS.map((goal) => (
          <Link
            key={goal}
            href={`/training/plan/${goal}`}
            className={
              "rounded-full px-4 py-1.5 text-sm capitalize transition-colors " +
              (goal === current
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground hover:bg-accent")
            }
          >
            {goal}
          </Link>
        ))}
      </div>
      {GOALS.map(
        (goal) =>
          goal === current && (
            <div
              key={goal}
              className="relative mx-auto mt-4 aspect-[16/7] w-full max-w-2xl overflow-hidden rounded-xl"
            >
              <Image
                src={PLAN_IMAGES[goal]}
                alt={`${goal} plan`}
                fill
                sizes="(max-width: 768px) 100vw, 672px"
                className="object-cover"
                priority
              />
            </div>
          )
      )}
    </div>
  );
};

export default PlansSlider;
