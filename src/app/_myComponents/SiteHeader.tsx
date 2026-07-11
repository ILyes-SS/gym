import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Dumbbell } from "lucide-react";
import LogoutButton from "./LogoutButton";

export default async function SiteHeader() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <Dumbbell className="h-5 w-5" />
          GymApp
        </Link>

        {user ? (
          <nav className="flex items-center gap-4 text-sm">
            <Link href="/training/plan/muscle" className="hover:underline">
              Plan
            </Link>
            <Link href="/training/workouts" className="hover:underline">
              Workouts
            </Link>
            <LogoutButton />
          </nav>
        ) : (
          <nav className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild size="sm">
              <Link href="/signup">Sign up</Link>
            </Button>
          </nav>
        )}
      </div>
    </header>
  );
}
