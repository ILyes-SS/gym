"use client";

import { useActionState, useEffect, useRef } from "react";
import { logWorkout, type WorkoutFormState } from "@/app/training/actions";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

const initialState: WorkoutFormState = {};

export default function WorkoutLogForm() {
  const [state, formAction, isPending] = useActionState(
    logWorkout,
    initialState
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      {state.error && <p className="text-sm text-red-500">{state.error}</p>}
      {state.success && (
        <p className="text-sm text-green-600">{state.success}</p>
      )}

      <div>
        <label htmlFor="exercise" className="mb-1 block text-sm font-medium">
          Exercise
        </label>
        <input
          id="exercise"
          name="exercise"
          type="text"
          required
          placeholder="e.g. Bench Press"
          className="w-full rounded border p-2"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label htmlFor="sets" className="mb-1 block text-sm font-medium">
            Sets
          </label>
          <input
            id="sets"
            name="sets"
            type="number"
            min={1}
            required
            className="w-full rounded border p-2"
          />
        </div>
        <div>
          <label htmlFor="reps" className="mb-1 block text-sm font-medium">
            Reps
          </label>
          <input
            id="reps"
            name="reps"
            type="number"
            min={1}
            required
            className="w-full rounded border p-2"
          />
        </div>
        <div>
          <label htmlFor="weight" className="mb-1 block text-sm font-medium">
            Weight (kg)
          </label>
          <input
            id="weight"
            name="weight"
            type="number"
            min={0}
            step="0.5"
            placeholder="optional"
            className="w-full rounded border p-2"
          />
        </div>
      </div>

      <Button type="submit" disabled={isPending}>
        {isPending && <Loader2 className="animate-spin" />}
        {isPending ? "Saving…" : "Log workout"}
      </Button>
    </form>
  );
}
