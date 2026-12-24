"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import OAuthButtons from "@/app/_myComponents/OAuthButtons";
import { Button } from "@/components/ui/button";
import { Field, FormMessage } from "@/components/ui/field";
import { accountsEnabled } from "@/lib/supabase/config";
import { login, type FormState } from "../server-actions/actions";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [state, formAction, isPending] = useActionState<FormState, FormData>(login, {
    errors: {},
  });

  return (
    <>
      <h1 className="display text-4xl">Log in</h1>
      <OAuthButtons />
      <form action={formAction} className="space-y-4">
        {state.errors.supabaseError && (
          <FormMessage tone="error">{state.errors.supabaseError}</FormMessage>
        )}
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
          autoComplete="current-password"
          required
          error={state.errors.password}
        />
        <Button className="w-full cursor-pointer" disabled={isPending || !accountsEnabled}>
          {isPending && <Loader2 className="animate-spin" />}
          {isPending ? "Logging in" : "Log in"}
        </Button>
      </form>
      <p className="flex flex-wrap justify-between gap-x-4">
        <Link href="/signup" className="py-2.5 font-medium underline underline-offset-4">
          Create an account
        </Link>
        <Link href="/forgot-password" className="py-2.5 underline underline-offset-4">
          Forgot password?
        </Link>
      </p>
    </>
  );
}
