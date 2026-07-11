import type { Metadata } from "next";
import PlansSlider from "./PlansSlider";

export const metadata: Metadata = {
  title: "Training Plan",
  description: "Your weekly training plan, matched to your goal and level.",
};

export default function PlanLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div>
      <PlansSlider />
      {children}
    </div>
  );
}
