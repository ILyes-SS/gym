import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="shell py-16">
      <h1 className="display text-5xl">No plan with that name</h1>
      <p className="mt-4 text-lg text-muted-foreground">
        There are three: muscle, stamina and strength.
      </p>
      <Button asChild size="lg" className="mt-6">
        <Link href="/#plans">See the plans</Link>
      </Button>
    </div>
  );
}
