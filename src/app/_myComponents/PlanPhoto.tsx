import Image from "next/image";
import type { PlanSlug } from "@/lib/plans";
import { cn } from "@/lib/utils";

/** The photo is lit on black, so screening it onto the band leaves the plate colour where it is dark. */
export default function PlanPhoto({
  slug,
  className,
  ...props
}: { slug: PlanSlug; className?: string } & Pick<
  React.ComponentProps<typeof Image>,
  "priority" | "sizes"
>) {
  return (
    <Image
      src={`/media/${slug}.jpg`}
      alt=""
      width={2000}
      height={1000}
      sizes="100vw"
      className={cn("pointer-events-none object-cover object-right mix-blend-screen contrast-125 grayscale", className)}
      {...props}
    />
  );
}
