"use client";

import { useActionState } from "react";
import Link from "next/link";
import { FormState, signup } from "../server-actions/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const initialState: FormState = { errors: {} };

export default function SignUpPage() {
  const [state, formAction, isPending] = useActionState(signup, initialState);

  return (
    <div className="mx-auto mt-8 w-full max-w-md">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Create an account</CardTitle>
        </CardHeader>
        <CardContent>
          {state.errors.supabaseError && (
            <p className="mb-2 text-sm text-red-500">
              {state.errors.supabaseError}
            </p>
          )}
          {state.success && (
            <p className="mb-2 text-sm text-green-600">{state.success}</p>
          )}
          <form action={formAction} className="space-y-3">
            <div>
              <label htmlFor="name" className="mb-1 block">
                Name
              </label>
              <input
                id="name"
                type="text"
                name="name"
                required
                className="w-full rounded border p-2"
              />
              {state.errors.name && (
                <p className="mt-1 text-sm text-red-500">{state.errors.name}</p>
              )}
            </div>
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
                <p className="mt-1 text-sm text-red-500">
                  {state.errors.email}
                </p>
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
            <div>
              <label htmlFor="confirm" className="mb-1 block">
                Confirm password
              </label>
              <input
                id="confirm"
                type="password"
                name="confirm"
                required
                className="w-full rounded border p-2"
              />
              {state.errors.confirm && (
                <p className="mt-1 text-sm text-red-500">
                  {state.errors.confirm}
                </p>
              )}
            </div>
            <Button className="w-full cursor-pointer" disabled={isPending}>
              {isPending && <Loader2 className="animate-spin" />}
              {isPending ? "Please wait" : "Sign up"}
            </Button>
          </form>
          <div className="mt-4 text-sm">
            Already have an account?{" "}
            <Link href="/login" className="text-blue-500 hover:underline">
              Log in
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
