import Image from "next/image";
import { FormMessage } from "@/components/ui/field";
import { accountsEnabled } from "@/lib/supabase/config";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid flex-1 md:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-plate-blue md:block">
        <Image
          src="/media/signin.jpg"
          alt=""
          fill
          priority
          sizes="50vw"
          className="object-cover mix-blend-screen grayscale"
        />
      </div>
      <div className="flex items-start justify-center px-5 py-10 md:items-center md:py-16">
        <div className="w-full max-w-sm space-y-6">
          {!accountsEnabled && (
            <FormMessage tone="info">
              Accounts aren’t switched on for this site yet. You can use every plan without one, and
              your progress is saved in this browser.
            </FormMessage>
          )}
          {children}
        </div>
      </div>
    </div>
  );
}
