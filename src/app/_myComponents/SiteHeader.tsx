"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const links = [
  { href: "/training/plan/muscle", match: "/training/plan", label: "Plans" },
  { href: "/training/workouts", match: "/training/workouts", label: "Workout" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const [signedIn, setSignedIn] = useState(false);

  // Also finishes the Google and GitHub redirect, which lands on the home page.
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_, session) =>
      setSignedIn(Boolean(session)),
    );
    return () => data.subscription.unsubscribe();
  }, []);

  // Email log-in sets the cookie on the server, so check again after each navigation.
  useEffect(() => {
    supabase?.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
  }, [pathname]);

  const logOut = async () => {
    await supabase?.auth.signOut();
    router.push("/login");
    router.refresh();
  };

  const item =
    "flex h-11 items-center whitespace-nowrap rounded-md px-2 text-[15px] font-medium hover:bg-muted sm:px-3";

  return (
    <header className="sticky top-0 z-20 border-b bg-background short:static">
      <div className="shell flex h-16 items-center gap-1 short:h-14">
        <Link href="/" className="display mr-auto flex h-11 items-center text-2xl">
          Gym
        </Link>
        <nav aria-label="Main" className="flex">
          {links.map(({ href, match, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={pathname.startsWith(match) ? "page" : undefined}
              className={cn(
                item,
                "aria-[current=page]:underline aria-[current=page]:decoration-2 aria-[current=page]:underline-offset-8",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>
        {signedIn ? (
          <button onClick={logOut} className={cn(item, "cursor-pointer")}>
            Log out
          </button>
        ) : (
          <Link href="/login" className={item}>
            Log in
          </Link>
        )}
      </div>
    </header>
  );
}
