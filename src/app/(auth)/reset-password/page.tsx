"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, FormMessage } from "@/components/ui/field";
import { supabase } from "@/lib/supabase/browser";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [mismatch, setMismatch] = useState(false);
  const [pending, setPending] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [link, setLink] = useState<"checking" | "valid" | "expired">(
    supabase ? "checking" : "expired",
  );

  useEffect(() => {
    supabase?.auth
      .getSession()
      .then(({ data: { session } }) => setLink(session ? "valid" : "expired"));
  }, []);

  const updatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setMismatch(confirm !== password);
    if (confirm !== password) return;

    setPending(true);
    const { error } = await supabase.auth.updateUser({ password });
    setPending(false);
    setError(error?.message ?? null);
    if (error) return;
    setUpdated(true);
    setTimeout(() => router.push("/"), 2000);
  };

  return (
    <>
      <h1 className="display text-4xl">Choose a new password</h1>
      {link === "checking" && <p role="status">Checking your link…</p>}
      {link === "expired" && (
        <>
          <FormMessage tone="error">This reset link is invalid or has expired.</FormMessage>
          <Button asChild>
            <Link href="/forgot-password">Send a new link</Link>
          </Button>
        </>
      )}
      {updated && <FormMessage tone="info">Password updated. Taking you home.</FormMessage>}
      {link === "valid" && !updated && (
        <form onSubmit={updatePassword} className="space-y-4">
          {error && <FormMessage tone="error">{error}</FormMessage>}
          <Field
            id="password"
            label="New password"
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Field
            id="confirm"
            label="Confirm new password"
            type="password"
            autoComplete="new-password"
            required
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            error={mismatch ? "The passwords don’t match." : undefined}
          />
          <Button className="w-full cursor-pointer" disabled={pending}>
            {pending ? "Saving" : "Save password"}
          </Button>
        </form>
      )}
    </>
  );
}
