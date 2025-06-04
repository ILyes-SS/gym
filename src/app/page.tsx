import Link from "next/link";
import LogoutButton from "./_myComponents/LogoutButton";
import { createClient } from "../lib/supabase/server";
import { Button } from "@/components/ui/button";

export default async function Home() {
  const client = await createClient();
  const user = await client.auth.getUser();

  console.log(user);

  return (
    <div>
      <h1>Home</h1>
      <LogoutButton />
      <Button asChild>
        <Link href={"/login"} className="underline text-blue-500">
          Login
        </Link>
      </Button>
    </div>
  );
}
