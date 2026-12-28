import { accountsEnabled } from "./config";

/** Supabase is a large download, so it is only fetched when something needs it. */
export const loadSupabase = async () =>
  accountsEnabled ? (await import("./browser")).supabase : null;

/** True when this browser holds a session, or is coming back from a sign-in link. */
export const mayBeSignedIn = () =>
  accountsEnabled &&
  (document.cookie.includes("-auth-token") || /[?&#](code|access_token)=/.test(location.href));
