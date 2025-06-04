"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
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

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const initialState: FormState = { errors: {} };
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <div className="w-[30dvw]">
      <Card>
        <OAuthButtons />
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Welcome back</CardTitle>
          <CardDescription>
            Login with your Apple or Google account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form action={formAction} className="space-y-4">
            <div className="relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t after:border-border">
              <span className="relative z-10 bg-background px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
            {state.errors.supabaseError && (
              <p className="mb-2 text-red-500">{state.errors.supabaseError}</p>
            )}
            {state.errors.email && (
              <p className="mb-2 text-red-500">{state.errors.email}</p>
            )}

            <div>
              <label htmlFor="email" className="block mb-1">
                Email
              </label>
              <input
                id="email"
                type="email"
                name="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
            {state.errors.password && (
              <p className="mb-2 text-red-500">{state.errors.password}</p>
            )}

            <div>
              <label htmlFor="password" className="block mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
            <Button className="w-full cursor-pointer" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" /> : null}
              {isPending ? "Please wait" : "Log In"}
            </Button>
          </form>
        </CardContent>{" "}
        <div className="flex ml-3 gap-2">
          <Link href={"/signup"} className="hover:underline text-blue-500">
            Signup
          </Link>

          <Link
            href={"/forgot-password"}
            className="hover:underline text-blue-500"
          >
            Forgot password
          </Link>
        </div>
      </Card>
    </div>
  );
}
