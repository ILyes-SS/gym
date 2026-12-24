export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
/** Without these the site still runs, with accounts switched off. */
export const accountsEnabled = Boolean(supabaseUrl && supabaseKey);
