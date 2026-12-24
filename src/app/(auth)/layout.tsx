import Barbell from "@/app/_myComponents/Barbell";
import { FormMessage } from "@/components/ui/field";
import { accountsEnabled } from "@/lib/supabase/config";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid flex-1 md:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-plate-blue md:block">
        <Barbell
          loaded={[true, false, true, true, true]}
          label=""
          className="absolute top-1/2 right-[12%] w-[230%] max-w-none -translate-y-1/2 text-white"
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
