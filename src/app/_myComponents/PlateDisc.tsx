import { useId } from "react";
import { plans, type PlanSlug } from "@/lib/plans";

const face: Record<PlanSlug, { fill: string; ink: string }> = {
  muscle: { fill: "#cf1f2e", ink: "#fff" },
  stamina: { fill: "#1546a8", ink: "#fff" },
  strength: { fill: "#f7c600", ink: "#17181a" },
};

/** A competition plate seen from the front, with the plan's name cast into it. */
export default function PlateDisc({ slug, className }: { slug: PlanSlug; className?: string }) {
  const id = useId();
  const { fill, ink } = face[slug];
  const name = plans[slug].name.toUpperCase();

  return (
    <svg viewBox="0 0 400 400" aria-hidden className={className}>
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
        <path id={`${id}top`} d="M 70 200 A 130 130 0 0 1 330 200" />
        <path id={`${id}bottom`} d="M 330 200 A 130 130 0 0 1 70 200" />
      </defs>
      {/* The lighting stays still while the plate rolls. */}
      <circle cx="200" cy="200" r="198" fill={fill} />
      <circle cx="200" cy="200" r="198" fill={`url(#${id}light)`} />
      <circle cx="200" cy="200" r="184" fill={fill} />
      <circle cx="200" cy="200" r="184" fill={`url(#${id}dish)`} />
      <circle cx="200" cy="200" r="104" fill={fill} />
      <circle cx="200" cy="200" r="104" fill={`url(#${id}light)`} />
      <g className="plate-roll">
        <g
          fill={ink}
          fontSize="50"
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
        {[0, 60, 120, 180, 240, 300].map((turn) => (
          <circle
            key={turn}
            cx="200"
            cy="122"
            r="7"
            fill={`url(#${id}steel)`}
            transform={`rotate(${turn} 200 200)`}
          />
        ))}
      </g>
      <circle cx="200" cy="200" r="56" fill={`url(#${id}steel)`} />
      <circle cx="200" cy="200" r="46" fill="none" stroke="#000" strokeOpacity=".25" strokeWidth="2" />
      <circle cx="200" cy="200" r="24" fill="#101113" />
    </svg>
  );
}
