"use client";

import { useEffect, useState } from "react";
import { planList, type Account, type SavedDay } from "@/lib/plans";
import { loadSupabase, mayBeSignedIn } from "./client";

// Kept between pages so the saved week doesn't flash back to the built-in one.
let last: Account | null = null;

/**
 * The signed-in user's level and saved weeks, or null when there is nothing to use.
 * Loaded in the browser so that every page can be served as a static file.
 */
export function useAccount() {
  const [account, setAccount] = useState(last);

  useEffect(() => {
    let current = true;
    const load = mayBeSignedIn() ? fetchAccount() : Promise.resolve(null);
    load
      .then((next) => {
        last = next;
        if (current) setAccount(next);
      })
      .catch(() => {}); // Offline: the built-in week still works.
    return () => {
      current = false;
    };
  }, []);

  return account;
}

async function fetchAccount(): Promise<Account | null> {
  const supabase = await loadSupabase();
  if (!supabase) return null;
  const {
    data: { session },
  } = await supabase.auth.getSession();
  if (!session) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("level")
    .eq("id", session.user.id)
    .maybeSingle();
  if (!profile?.level) return null;

  const { data: rows } = await supabase
    .from("plans")
    .select("id, name")
    .like("name", `%${profile.level}`);
  const { data: days } = await supabase
    .from("days")
    .select("plan_id, muscle, type")
    .in("plan_id", rows?.map((row) => row.id) ?? [])
    .order("day_index");

  const weeks: Account["weeks"] = {};
  for (const { slug } of planList) {
    const row = rows?.find((r) => r.name.toLowerCase().startsWith(slug));
    if (row) weeks[slug] = days?.filter((d) => d.plan_id === row.id) as SavedDay[];
  }
  return { level: String(profile.level).toLowerCase(), weeks };
}
