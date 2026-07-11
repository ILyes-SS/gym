"use client";

import { Suspense, useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import OAuthButtons from "@/app/_myComponents/OAuthButtons";
import { FormState, login } from "../server-actions/actions";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const initialState: FormState = { errors: {} };

function LoginForm() {
  const searchParams = useSearchParams();
  const urlError = searchParams.get("error");
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle className="text-xl">Welcome back</CardTitle>
        <CardDescription>
          Login with your Google or GitHub account
        </CardDescription>
      </CardHeader>
      <CardContent>
        <OAuthButtons />
        <div className="relative my-4 text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
          <span className="relative z-10 bg-card px-2 text-muted-foreground">
            Or continue with
          </span>
        </div>
        <form action={formAction} className="space-y-4">
          {urlError && <p className="text-sm text-red-500">{urlError}</p>}
          {state.errors.supabaseError && (
            <p className="text-sm text-red-500">{state.errors.supabaseError}</p>
          )}

          <div>
            <label htmlFor="email" className="mb-1 block">
              Email
            </label>
            <input
              id="email"
              type="email"
              name="email"
              required
              className="w-full rounded border p-2"
            />
            {state.errors.email && (
              <p className="mt-1 text-sm text-red-500">{state.errors.email}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="mb-1 block">
              Password
            </label>
            <input
              id="password"
              type="password"
              name="password"
              required
              className="w-full rounded border p-2"
            />
            {state.errors.password && (
              <p className="mt-1 text-sm text-red-500">
                {state.errors.password}
              </p>
            )}
          </div>

          <Button className="w-full cursor-pointer" disabled={isPending}>
            {isPending && <Loader2 className="animate-spin" />}
            {isPending ? "Please wait" : "Log in"}
          </Button>
        </form>

        <div className="mt-4 flex gap-4 text-sm">
          <Link href="/signup" className="text-blue-500 hover:underline">
            Sign up
          </Link>
          <Link
            href="/forgot-password"
            className="text-blue-500 hover:underline"
          >
            Forgot password
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto mt-8 w-full max-w-md">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  );
}
