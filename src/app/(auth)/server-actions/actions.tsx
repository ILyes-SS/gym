"use server";

import { createClient } from "@/lib/supabase/server";
import { accountsEnabled } from "@/lib/supabase/config";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

export type Errors = {
  email?: string;
  password?: string;
  supabaseError?: string;
};
export type signupErrors = Errors & { confirm?: string };

export type FormState = {
  errors: Errors;
};
export type signUpFormState = {
  errors: signupErrors;
  sentTo?: string;
};

export async function login(prevState: FormState, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  if (!accountsEnabled)
    return { errors: { supabaseError: "Accounts aren’t switched on for this site yet." } };

  const errors: Errors = {};

  if (!email) {
    errors.email = "Enter your email.";
  }
  if (!password) {
    errors.password = "Enter your password.";
  }

  if (Object.keys(errors).length > 0) return { errors };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { errors: { supabaseError: error.message } };

  redirect("/");
}

export async function signup(
  prevState: signUpFormState,
  formData: FormData
): Promise<signUpFormState> {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirm = formData.get("confirm") as string;

  if (!accountsEnabled)
    return { errors: { supabaseError: "Accounts aren’t switched on for this site yet." } };

  const errors: signupErrors = {};
  if (!email) {
    errors.email = "Enter your email.";
  }
  if (!password) {
    errors.password = "Enter your password.";
  }
  if (password !== confirm) {
    errors.confirm = "The passwords don’t match.";
  }

  if (Object.keys(errors).length > 0) return { errors };

  const supabase = await createClient();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? (await headers()).get("origin");
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name, // ← store under user_metadata.full_name
      },
      emailRedirectTo: `${origin}/login`,
    },
  });

  if (error) return { errors: { supabaseError: error.message } };
  return { errors: {}, sentTo: email };
}
