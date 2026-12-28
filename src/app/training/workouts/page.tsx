import type { Metadata } from "next";
import { Suspense } from "react";
import Workout from "./Workout";

export const metadata: Metadata = { title: "Workout" };

export default function WorkoutPage() {
  return (
    <Suspense fallback={<div className="shell py-16" aria-busy="true" />}>
      <Workout />
    </Suspense>
  );
}
