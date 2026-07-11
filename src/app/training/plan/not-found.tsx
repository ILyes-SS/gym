import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="py-12 text-center">
      <h2 className="text-2xl font-bold">Plan not found</h2>
      <p className="mt-2 text-muted-foreground">
        That training plan doesn&apos;t exist. Choose one of the available
        goals instead.
      </p>
      <Button asChild className="mt-6">
        <Link href="/training/plan/muscle">Go to plans</Link>
      </Button>
    </div>
  );
}
