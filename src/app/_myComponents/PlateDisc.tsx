import Image from "next/image";
import { useId } from "react";
import { plans, type PlanSlug } from "@/lib/plans";
import { cn } from "@/lib/utils";

const face: Record<PlanSlug, { fill: string; ink: string }> = {
  muscle: { fill: "#cf1f2e", ink: "#fff" },
  stamina: { fill: "#1546a8", ink: "#fff" },
  strength: { fill: "#f7c600", ink: "#17181a" },
};

/** A competition plate seen from the front, with the plan's name cast into the rim and its photo inside. */
export default function PlateDisc({ slug, className }: { slug: PlanSlug; className?: string }) {
  const id = useId();
  const { fill, ink } = face[slug];
  const name = plans[slug].name.toUpperCase();

  return (
    <div aria-hidden className={cn("aspect-square", className)}>
      <svg viewBox="0 0 400 400" className="size-full">
        <defs>
          <linearGradient id={`${id}light`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".34" />
            <stop offset=".45" stopColor="#fff" stopOpacity="0" />
            <stop offset="1" stopColor="#000" stopOpacity=".34" />
          </linearGradient>
          <linearGradient id={`${id}dish`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#000" stopOpacity=".32" />
            <stop offset=".55" stopColor="#000" stopOpacity=".08" />
            <stop offset="1" stopColor="#fff" stopOpacity=".2" />
          </linearGradient>
          <linearGradient id={`${id}steel`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fbfcfc" />
            <stop offset=".5" stopColor="#a4aaaf" />
            <stop offset="1" stopColor="#6c7278" />
          </linearGradient>
          <path id={`${id}top`} d="M 48 200 A 152 152 0 0 1 352 200" />
          <path id={`${id}bottom`} d="M 352 200 A 152 152 0 0 1 48 200" />
        </defs>
        {/* The lighting stays still while the plate rolls. */}
        <circle cx="200" cy="200" r="198" fill={fill} />
        <circle cx="200" cy="200" r="198" fill={`url(#${id}light)`} />
        <circle cx="200" cy="200" r="184" fill={fill} />
        <circle cx="200" cy="200" r="184" fill={`url(#${id}dish)`} />
        <g className="plate-roll">
          <g
            fill={ink}
            fontSize="38"
            textAnchor="middle"
            style={{ fontWeight: 800, fontStretch: "125%", letterSpacing: "0.02em" }}
          >
            <text>
              <textPath href={`#${id}top`} startOffset="50%">
                {name}
              </textPath>
            </text>
            <text>
              <textPath href={`#${id}bottom`} startOffset="50%">
                {name}
              </textPath>
            </text>
          </g>
        </g>
        <circle cx="200" cy="200" r="142" fill={`url(#${id}steel)`} />
      </svg>
      <Image
        src={`/media/${slug}.jpg`}
        alt=""
        width={640}
        height={640}
        sizes="(min-width: 48rem) 21rem, 14rem"
        className="absolute inset-[15.5%] size-[69%] rounded-full"
      />
    </div>
  );
}
