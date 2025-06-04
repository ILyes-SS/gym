"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export type Errors = {
  email?: string;
  password?: string;
  supabaseError?: string;
};
export type signupErrors = Errors & { confirm?: string; check?: string };

export type FormState = {
  errors: Errors;
};
export type signUpFormState = {
  errors: signupErrors;
};

export async function login(prevState: FormState, formData: FormData) {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  const supabase = await createClient();
  const errors: Errors = {};

  if (!email) {
    errors.email = "email is required";
  }
  if (!password) {
    errors.password = "password is required";
  }

  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    errors.supabaseError = error.message;
  }

  if (Object.keys(errors).length > 0) return { errors };

  redirect("/");
}

export async function signup(prevState: FormState, formData: FormData) {
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const confirm = formData.get("confirm") as string;

  const supabase = await createClient();
  const errors: signupErrors = {};
  if (!email) {
    errors.email = "email is required";
  }
  if (!password) {
    errors.password = "password is required";
  }
  if (password !== confirm) {
    errors.confirm = "confirm your password correctly";
  }

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name, // ← store under user_metadata.full_name
      },
      emailRedirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/login`,
    },
  });

  if (error) {
    errors.supabaseError = error.message;
  }

  if (Object.keys(errors).length > 0) return { errors };
  return { errors: { check: "check your email " } };
}
