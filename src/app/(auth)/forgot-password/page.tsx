"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field, FormMessage } from "@/components/ui/field";
import { loadSupabase } from "@/lib/supabase/client";
import { accountsEnabled } from "@/lib/supabase/config";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<{ tone: "error" | "info"; text: string } | null>(null);

  const sendLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    const supabase = await loadSupabase();
    if (!supabase) return;
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setPending(false);
    setResult(
      error
        ? { tone: "error", text: error.message }
        : { tone: "info", text: "Reset link sent. Check your inbox." },
    );
  };

  return (
    <>
      <div>
        <h1 className="display text-4xl">Reset your password</h1>
        <p className="mt-3 text-muted-foreground">We’ll email you a link to choose a new one.</p>
      </div>
      {result && <FormMessage tone={result.tone}>{result.text}</FormMessage>}
      <form onSubmit={sendLink} className="space-y-4">
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Button className="w-full cursor-pointer" disabled={pending || !accountsEnabled}>
          {pending ? "Sending" : "Send reset link"}
        </Button>
      </form>
      <Link href="/login" className="inline-block py-2 underline underline-offset-4">
        Back to log in
      </Link>
    </>
  );
}
