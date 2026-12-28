"use client";

import { createBrowserClient } from "@supabase/ssr";
import { accountsEnabled, supabaseKey, supabaseUrl } from "./config";

export const supabase = accountsEnabled
  ? createBrowserClient(supabaseUrl, supabaseKey)
  : null;
