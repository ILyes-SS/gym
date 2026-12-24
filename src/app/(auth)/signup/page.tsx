"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import OAuthButtons from "@/app/_myComponents/OAuthButtons";
import { Button } from "@/components/ui/button";
import { Field, FormMessage } from "@/components/ui/field";
import { accountsEnabled } from "@/lib/supabase/config";
import { signup, type signUpFormState } from "../server-actions/actions";

export default function SignUpPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [state, formAction, isPending] = useActionState<signUpFormState, FormData>(signup, {
    errors: {},
  });

  if (state.sentTo) {
    return (
      <>
        <h1 className="display text-4xl">Check your email</h1>
        <p className="text-lg">
          We sent a confirmation link to <strong>{state.sentTo}</strong>. Open it to finish creating
          your account.
        </p>
        <Button asChild>
          <Link href="/login">Go to log in</Link>
        </Button>
      </>
    );
  }

  return (
    <>
      <h1 className="display text-4xl">Create an account</h1>
      <OAuthButtons />
      <form action={formAction} className="space-y-4">
        {state.errors.supabaseError && (
          <FormMessage tone="error">{state.errors.supabaseError}</FormMessage>
        )}
        <Field
          id="name"
          label="Name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={state.errors.email}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="new-password"
          required
          error={state.errors.password}
        />
        <Field
          id="confirm"
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          required
          error={state.errors.confirm}
        />
        <Button className="w-full cursor-pointer" disabled={isPending || !accountsEnabled}>
          {isPending && <Loader2 className="animate-spin" />}
          {isPending ? "Creating account" : "Create account"}
        </Button>
      </form>
      <p>
        Already have an account?{" "}
        <Link href="/login" className="inline-block py-2.5 font-medium underline underline-offset-4">
          Log in
        </Link>
      </p>
    </>
  );
}
