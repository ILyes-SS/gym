// app/reset-password/page.tsx
"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [message, setMessage] = useState<string | null>(null);
  const [isSessionValid, setIsSessionValid] = useState<boolean>(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        setMessage("Invalid or expired reset token.");
      } else {
        setIsSessionValid(true);
      }
    });
  }, []);

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirm !== password) {
      setMessage("confirm your password correctly");
      return;
    }
    const { data, error } = await supabase.auth.updateUser({
      password,
    });

    if (error) {
      setMessage(`Error: ${error.message}`);
    } else {
      setMessage("Password updated successfully. Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-16 p-4 shadow-lg rounded-lg bg-white">
      <h1 className="text-2xl font-bold mb-4">Reset Your Password</h1>

      {message && <p className="mb-4 text-red-600">{message}</p>}

      {isSessionValid && (
        <form onSubmit={handleUpdatePassword} className="space-y-4">
          <label className="block mb-1">
            <span className="text-gray-700">New Password</span>
            <input
              type="password"
              className="mt-1 block w-full border px-3 py-2 rounded"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <label className="block mb-1">
            <span className="text-gray-700">Confirm New Password</span>
            <input
              type="password"
              className="mt-1 block w-full border px-3 py-2 rounded"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Update Password
          </button>
        </form>
      )}
    </div>
  );
}
