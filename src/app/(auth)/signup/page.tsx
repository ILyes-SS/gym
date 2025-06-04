"use client";
import { useActionState, useState } from "react";
import { signup, signUpFormState } from "../server-actions/actions";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

export default function SignUpPage() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState<string>("");
  const initialState: signUpFormState = { errors: {} };

  const [state, formAction, isPending] = useActionState(signup, initialState);

  return (
    <div className="max-w-md mx-auto mt-16 p-4 rounded-lg">
      <Card>
        <CardHeader className="text-center">
          <CardTitle className="text-xl">Create an account</CardTitle>
        </CardHeader>
        <CardContent>
          {state.errors.supabaseError && (
            <p className="mb-2 text-red-500">{state.errors.supabaseError}</p>
          )}
          {state.errors.check && <p className="mb-2 ">{state.errors.check}</p>}
          <form action={formAction} className="space-y-3">
            <div>
              <label htmlFor="name" className="block mb-1">
                name
              </label>
              <input
                id="name"
                type="text"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              {state.errors.email && (
                <p className="mb-2 text-red-500">{state.errors.email}</p>
              )}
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
            <div>
              {state.errors.password && (
                <p className="mb-2 text-red-500">{state.errors.password}</p>
              )}
              <label htmlFor="password" className="block mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                name="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
            <div>
              {state.errors.confirm && (
                <p className="mb-2 text-red-500">{state.errors.confirm}</p>
              )}
              <label htmlFor="password" className="block mb-1">
                Confirm Password
              </label>
              <input
                id="confirm"
                type="password"
                name="confirm"
                required
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="w-full p-2 border rounded"
              />
            </div>
            <Button className="w-full cursor-pointer" disabled={isPending}>
              {isPending ? <Loader2 className="animate-spin" /> : null}
              {isPending ? "Please wait" : "Sign up"}
            </Button>
          </form>
        </CardContent>
        <div className="flex ml-3 gap-2">
          <Link href={"/login"} className="hover:underline text-blue-500">
            Login
          </Link>
        </div>{" "}
      </Card>
    </div>
  );
}
