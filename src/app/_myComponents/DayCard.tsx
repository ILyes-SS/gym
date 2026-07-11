import { toggleDayCompletion } from "@/app/training/actions";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Day } from "@/lib/types";
import { BedDouble, CheckCircle2 } from "lucide-react";

const DAY_NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function formatRest(seconds: number) {
  return seconds >= 60 && seconds % 60 === 0
    ? `${seconds / 60} min`
    : `${seconds} s`;
}

export default function DayCard({
  day,
  currentDayIndex,
  isCompleted,
}: {
  day: Day;
  currentDayIndex: number;
  isCompleted: boolean;
}) {
  const isToday = day.day_index === currentDayIndex;
  const dayName = DAY_NAMES[day.day_index - 1] ?? `Day ${day.day_index}`;

  return (
    <Card className={isToday ? "border-primary" : undefined}>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2">
            {dayName}
            {isToday && (
              <span className="rounded-full bg-primary px-2 py-0.5 text-xs font-medium text-primary-foreground">
                Today
              </span>
            )}
            {isCompleted && (
              <CheckCircle2 className="h-5 w-5 text-green-600" />
            )}
          </CardTitle>
          {day.type === "train" && (
            <form action={toggleDayCompletion.bind(null, day.id, isCompleted)}>
              <Button
                type="submit"
                size="sm"
                variant={isCompleted ? "outline" : "default"}
              >
                {isCompleted ? "Mark as not done" : "Mark as done"}
              </Button>
            </form>
          )}
        </div>
        <CardDescription className="capitalize">
          {day.type === "train" ? day.muscle ?? "training" : "Rest day"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {day.type === "rest" ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <BedDouble className="h-4 w-4" />
            Recovery day — sleep well, eat well, and stay loose.
          </p>
        ) : day.exercises.length > 0 ? (
          <ul className="divide-y">
            {day.exercises.map((exercise) => (
              <li
                key={exercise.id}
                className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm"
              >
                <span className="font-medium">{exercise.name}</span>
                <span className="text-muted-foreground">
                  {exercise.sets} × {exercise.reps}
                  {exercise.rest_seconds != null &&
                    ` · rest ${formatRest(exercise.rest_seconds)}`}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">
            No exercises defined for this day.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
