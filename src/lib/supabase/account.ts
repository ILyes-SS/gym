import { planList, type Account, type SavedDay } from "@/lib/plans";
import { accountsEnabled } from "./config";
import { createClient } from "./server";

/** The signed-in user's level and saved weeks, or null when there is nothing to use. */
export async function getAccount(): Promise<Account | null> {
  if (!accountsEnabled) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("users")
    .select("level")
    .eq("id", user.id)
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
