type Day = {
  id: string;
  plan_id: string;
  day_index: number;
  muscle: string | null;
  type: "train" | "rest";
};

export default async function DayCard({
  day,
  currentDayIndex,
}: {
  day: Day;
  currentDayIndex: number;
}) {
  return <div></div>;
}
