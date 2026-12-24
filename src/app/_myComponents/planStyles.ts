import type { PlanSlug } from "@/lib/plans";

/** Each plan owns one plate colour. */
export const planField: Record<PlanSlug, string> = {
  muscle: "bg-plate-red text-white",
  stamina: "bg-plate-blue text-white",
  strength: "bg-plate-yellow text-foreground",
};
