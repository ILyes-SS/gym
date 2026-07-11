-- Gym app database schema for Supabase.
-- Run this in the Supabase SQL editor (or `supabase db push`) on a fresh project.

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  level text check (level in ('beginner', 'intermediate', 'advanced')),
  created_at timestamptz not null default now()
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  goal text not null check (goal in ('muscle', 'stamina', 'strength')),
  level text not null check (level in ('beginner', 'intermediate', 'advanced')),
  name text not null,
  unique (goal, level)
);

create table public.days (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  day_index int not null check (day_index between 1 and 7),
  muscle text,
  type text not null check (type in ('train', 'rest')),
  unique (plan_id, day_index)
);

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  day_id uuid not null references public.days (id) on delete cascade,
  position int not null,
  name text not null,
  sets int not null,
  reps text not null,
  rest_seconds int,
  unique (day_id, position)
);

create table public.day_completions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  day_id uuid not null references public.days (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (user_id, day_id)
);

create table public.workout_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users (id) on delete cascade,
  exercise text not null,
  sets int not null check (sets > 0),
  reps int not null check (reps > 0),
  weight numeric check (weight >= 0),
  logged_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Create a profile row automatically when a user signs up
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.users (id, full_name)
  values (new.id, new.raw_user_meta_data ->> 'full_name')
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------

alter table public.users enable row level security;
alter table public.plans enable row level security;
alter table public.days enable row level security;
alter table public.exercises enable row level security;
alter table public.day_completions enable row level security;
alter table public.workout_logs enable row level security;

create policy "Users can view own profile"
  on public.users for select using (auth.uid() = id);
create policy "Users can update own profile"
  on public.users for update using (auth.uid() = id);

create policy "Plans are readable by authenticated users"
  on public.plans for select to authenticated using (true);
create policy "Days are readable by authenticated users"
  on public.days for select to authenticated using (true);
create policy "Exercises are readable by authenticated users"
  on public.exercises for select to authenticated using (true);

create policy "Users manage own day completions"
  on public.day_completions for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users manage own workout logs"
  on public.workout_logs for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Seed: one 7-day plan per goal and level
-- ---------------------------------------------------------------------------

insert into public.plans (goal, level, name) values
  ('muscle', 'beginner', 'Muscle Building — Beginner'),
  ('muscle', 'intermediate', 'Muscle Building — Intermediate'),
  ('muscle', 'advanced', 'Muscle Building — Advanced'),
  ('strength', 'beginner', 'Strength — Beginner'),
  ('strength', 'intermediate', 'Strength — Intermediate'),
  ('strength', 'advanced', 'Strength — Advanced'),
  ('stamina', 'beginner', 'Stamina — Beginner'),
  ('stamina', 'intermediate', 'Stamina — Intermediate'),
  ('stamina', 'advanced', 'Stamina — Advanced');

insert into public.days (plan_id, day_index, muscle, type)
select p.id, d.day_index, d.muscle, d.type
from public.plans p
join (
  values
    -- muscle / beginner: 3x full body
    ('muscle', 'beginner', 1, 'full body', 'train'),
    ('muscle', 'beginner', 2, null, 'rest'),
    ('muscle', 'beginner', 3, 'full body', 'train'),
    ('muscle', 'beginner', 4, null, 'rest'),
    ('muscle', 'beginner', 5, 'full body', 'train'),
    ('muscle', 'beginner', 6, null, 'rest'),
    ('muscle', 'beginner', 7, null, 'rest'),
    -- muscle / intermediate: upper/lower split
    ('muscle', 'intermediate', 1, 'upper body', 'train'),
    ('muscle', 'intermediate', 2, 'lower body', 'train'),
    ('muscle', 'intermediate', 3, null, 'rest'),
    ('muscle', 'intermediate', 4, 'upper body', 'train'),
    ('muscle', 'intermediate', 5, 'lower body', 'train'),
    ('muscle', 'intermediate', 6, null, 'rest'),
    ('muscle', 'intermediate', 7, null, 'rest'),
    -- muscle / advanced: push/pull/legs
    ('muscle', 'advanced', 1, 'chest & triceps', 'train'),
    ('muscle', 'advanced', 2, 'back & biceps', 'train'),
    ('muscle', 'advanced', 3, 'legs', 'train'),
    ('muscle', 'advanced', 4, null, 'rest'),
    ('muscle', 'advanced', 5, 'shoulders & arms', 'train'),
    ('muscle', 'advanced', 6, 'full body', 'train'),
    ('muscle', 'advanced', 7, null, 'rest'),
    -- strength / beginner
    ('strength', 'beginner', 1, 'squat', 'train'),
    ('strength', 'beginner', 2, null, 'rest'),
    ('strength', 'beginner', 3, 'bench press', 'train'),
    ('strength', 'beginner', 4, null, 'rest'),
    ('strength', 'beginner', 5, 'deadlift', 'train'),
    ('strength', 'beginner', 6, null, 'rest'),
    ('strength', 'beginner', 7, null, 'rest'),
    -- strength / intermediate
    ('strength', 'intermediate', 1, 'squat', 'train'),
    ('strength', 'intermediate', 2, 'bench press', 'train'),
    ('strength', 'intermediate', 3, null, 'rest'),
    ('strength', 'intermediate', 4, 'deadlift', 'train'),
    ('strength', 'intermediate', 5, 'overhead press', 'train'),
    ('strength', 'intermediate', 6, null, 'rest'),
    ('strength', 'intermediate', 7, null, 'rest'),
    -- strength / advanced
    ('strength', 'advanced', 1, 'squat', 'train'),
    ('strength', 'advanced', 2, 'bench press', 'train'),
    ('strength', 'advanced', 3, 'deadlift', 'train'),
    ('strength', 'advanced', 4, null, 'rest'),
    ('strength', 'advanced', 5, 'squat', 'train'),
    ('strength', 'advanced', 6, 'overhead press', 'train'),
    ('strength', 'advanced', 7, null, 'rest'),
    -- stamina / beginner
    ('stamina', 'beginner', 1, 'cardio', 'train'),
    ('stamina', 'beginner', 2, null, 'rest'),
    ('stamina', 'beginner', 3, 'cardio', 'train'),
    ('stamina', 'beginner', 4, null, 'rest'),
    ('stamina', 'beginner', 5, 'cardio', 'train'),
    ('stamina', 'beginner', 6, null, 'rest'),
    ('stamina', 'beginner', 7, null, 'rest'),
    -- stamina / intermediate
    ('stamina', 'intermediate', 1, 'cardio', 'train'),
    ('stamina', 'intermediate', 2, 'conditioning', 'train'),
    ('stamina', 'intermediate', 3, null, 'rest'),
    ('stamina', 'intermediate', 4, 'cardio', 'train'),
    ('stamina', 'intermediate', 5, 'conditioning', 'train'),
    ('stamina', 'intermediate', 6, null, 'rest'),
    ('stamina', 'intermediate', 7, null, 'rest'),
    -- stamina / advanced
    ('stamina', 'advanced', 1, 'cardio', 'train'),
    ('stamina', 'advanced', 2, 'conditioning', 'train'),
    ('stamina', 'advanced', 3, 'cardio', 'train'),
    ('stamina', 'advanced', 4, null, 'rest'),
    ('stamina', 'advanced', 5, 'conditioning', 'train'),
    ('stamina', 'advanced', 6, 'cardio', 'train'),
    ('stamina', 'advanced', 7, null, 'rest')
) as d(goal, level, day_index, muscle, type)
  on p.goal = d.goal and p.level = d.level;

insert into public.exercises (day_id, position, name, sets, reps, rest_seconds)
select dd.id, e.position, e.name, e.sets, e.reps, e.rest_seconds
from public.days dd
join public.plans p on p.id = dd.plan_id
join (
  values
    -- muscle / beginner (all 3 full-body days share the same template)
    ('muscle', 'beginner', 1, 1, 'Goblet Squat', 3, '10-12', 90),
    ('muscle', 'beginner', 1, 2, 'Push-Up', 3, '8-12', 90),
    ('muscle', 'beginner', 1, 3, 'Dumbbell Row', 3, '10-12', 90),
    ('muscle', 'beginner', 1, 4, 'Plank', 3, '30 sec', 60),
    ('muscle', 'beginner', 3, 1, 'Dumbbell Lunge', 3, '10 / leg', 90),
    ('muscle', 'beginner', 3, 2, 'Dumbbell Bench Press', 3, '8-12', 90),
    ('muscle', 'beginner', 3, 3, 'Lat Pulldown', 3, '10-12', 90),
    ('muscle', 'beginner', 3, 4, 'Crunches', 3, '15', 60),
    ('muscle', 'beginner', 5, 1, 'Leg Press', 3, '10-12', 90),
    ('muscle', 'beginner', 5, 2, 'Overhead Dumbbell Press', 3, '8-12', 90),
    ('muscle', 'beginner', 5, 3, 'Seated Cable Row', 3, '10-12', 90),
    ('muscle', 'beginner', 5, 4, 'Side Plank', 3, '20 sec / side', 60),
    -- muscle / intermediate
    ('muscle', 'intermediate', 1, 1, 'Barbell Bench Press', 4, '8-10', 120),
    ('muscle', 'intermediate', 1, 2, 'Bent-Over Row', 4, '8-10', 120),
    ('muscle', 'intermediate', 1, 3, 'Overhead Press', 3, '8-12', 90),
    ('muscle', 'intermediate', 1, 4, 'Biceps Curl', 3, '10-12', 60),
    ('muscle', 'intermediate', 1, 5, 'Triceps Pushdown', 3, '10-12', 60),
    ('muscle', 'intermediate', 2, 1, 'Back Squat', 4, '8-10', 120),
    ('muscle', 'intermediate', 2, 2, 'Romanian Deadlift', 3, '8-10', 120),
    ('muscle', 'intermediate', 2, 3, 'Leg Press', 3, '10-12', 90),
    ('muscle', 'intermediate', 2, 4, 'Calf Raise', 4, '12-15', 60),
    ('muscle', 'intermediate', 4, 1, 'Incline Dumbbell Press', 4, '8-10', 120),
    ('muscle', 'intermediate', 4, 2, 'Pull-Up', 4, 'to failure', 120),
    ('muscle', 'intermediate', 4, 3, 'Lateral Raise', 3, '12-15', 60),
    ('muscle', 'intermediate', 4, 4, 'Hammer Curl', 3, '10-12', 60),
    ('muscle', 'intermediate', 4, 5, 'Skull Crusher', 3, '10-12', 60),
    ('muscle', 'intermediate', 5, 1, 'Front Squat', 4, '8-10', 120),
    ('muscle', 'intermediate', 5, 2, 'Hip Thrust', 3, '10-12', 90),
    ('muscle', 'intermediate', 5, 3, 'Leg Curl', 3, '10-12', 90),
    ('muscle', 'intermediate', 5, 4, 'Hanging Leg Raise', 3, '10-15', 60),
    -- muscle / advanced
    ('muscle', 'advanced', 1, 1, 'Barbell Bench Press', 5, '6-8', 150),
    ('muscle', 'advanced', 1, 2, 'Incline Dumbbell Press', 4, '8-10', 120),
    ('muscle', 'advanced', 1, 3, 'Cable Fly', 3, '12-15', 60),
    ('muscle', 'advanced', 1, 4, 'Close-Grip Bench Press', 3, '8-10', 90),
    ('muscle', 'advanced', 1, 5, 'Triceps Pushdown', 3, '12-15', 60),
    ('muscle', 'advanced', 2, 1, 'Deadlift', 4, '6-8', 180),
    ('muscle', 'advanced', 2, 2, 'Pull-Up (weighted)', 4, '6-10', 120),
    ('muscle', 'advanced', 2, 3, 'Barbell Row', 4, '8-10', 120),
    ('muscle', 'advanced', 2, 4, 'Face Pull', 3, '12-15', 60),
    ('muscle', 'advanced', 2, 5, 'Barbell Curl', 3, '8-12', 60),
    ('muscle', 'advanced', 3, 1, 'Back Squat', 5, '6-8', 180),
    ('muscle', 'advanced', 3, 2, 'Romanian Deadlift', 4, '8-10', 120),
    ('muscle', 'advanced', 3, 3, 'Walking Lunge', 3, '12 / leg', 90),
    ('muscle', 'advanced', 3, 4, 'Leg Extension', 3, '12-15', 60),
    ('muscle', 'advanced', 3, 5, 'Standing Calf Raise', 4, '12-15', 60),
    ('muscle', 'advanced', 5, 1, 'Overhead Press', 5, '6-8', 150),
    ('muscle', 'advanced', 5, 2, 'Lateral Raise', 4, '12-15', 60),
    ('muscle', 'advanced', 5, 3, 'Rear Delt Fly', 3, '12-15', 60),
    ('muscle', 'advanced', 5, 4, 'EZ-Bar Curl', 4, '8-12', 60),
    ('muscle', 'advanced', 5, 5, 'Overhead Triceps Extension', 4, '10-12', 60),
    ('muscle', 'advanced', 6, 1, 'Trap Bar Deadlift', 4, '6-8', 150),
    ('muscle', 'advanced', 6, 2, 'Dumbbell Bench Press', 4, '8-10', 120),
    ('muscle', 'advanced', 6, 3, 'Chest-Supported Row', 4, '8-10', 120),
    ('muscle', 'advanced', 6, 4, 'Ab Wheel Rollout', 3, '10-12', 60),
    -- strength / beginner
    ('strength', 'beginner', 1, 1, 'Back Squat', 5, '5', 180),
    ('strength', 'beginner', 1, 2, 'Leg Press', 3, '8', 120),
    ('strength', 'beginner', 1, 3, 'Plank', 3, '45 sec', 60),
    ('strength', 'beginner', 3, 1, 'Bench Press', 5, '5', 180),
    ('strength', 'beginner', 3, 2, 'Overhead Press', 3, '8', 120),
    ('strength', 'beginner', 3, 3, 'Dumbbell Row', 3, '8', 90),
    ('strength', 'beginner', 5, 1, 'Deadlift', 5, '5', 180),
    ('strength', 'beginner', 5, 2, 'Barbell Row', 3, '8', 120),
    ('strength', 'beginner', 5, 3, 'Hanging Knee Raise', 3, '10', 60),
    -- strength / intermediate
    ('strength', 'intermediate', 1, 1, 'Back Squat', 5, '5', 180),
    ('strength', 'intermediate', 1, 2, 'Pause Squat', 3, '3', 150),
    ('strength', 'intermediate', 1, 3, 'Leg Curl', 3, '10', 90),
    ('strength', 'intermediate', 2, 1, 'Bench Press', 5, '5', 180),
    ('strength', 'intermediate', 2, 2, 'Incline Bench Press', 3, '8', 120),
    ('strength', 'intermediate', 2, 3, 'Dumbbell Row', 4, '8', 90),
    ('strength', 'intermediate', 4, 1, 'Deadlift', 5, '3', 240),
    ('strength', 'intermediate', 4, 2, 'Front Squat', 3, '5', 150),
    ('strength', 'intermediate', 4, 3, 'Back Extension', 3, '12', 90),
    ('strength', 'intermediate', 5, 1, 'Overhead Press', 5, '5', 150),
    ('strength', 'intermediate', 5, 2, 'Push Press', 3, '5', 120),
    ('strength', 'intermediate', 5, 3, 'Pull-Up', 4, '6-8', 120),
    -- strength / advanced
    ('strength', 'advanced', 1, 1, 'Back Squat (heavy)', 6, '3', 240),
    ('strength', 'advanced', 1, 2, 'Pause Squat', 4, '3', 180),
    ('strength', 'advanced', 1, 3, 'Glute Ham Raise', 3, '8', 90),
    ('strength', 'advanced', 2, 1, 'Bench Press (heavy)', 6, '3', 240),
    ('strength', 'advanced', 2, 2, 'Spoto Press', 4, '5', 150),
    ('strength', 'advanced', 2, 3, 'Barbell Row', 4, '6', 120),
    ('strength', 'advanced', 3, 1, 'Deadlift (heavy)', 5, '2', 300),
    ('strength', 'advanced', 3, 2, 'Deficit Deadlift', 3, '5', 180),
    ('strength', 'advanced', 3, 3, 'Ab Wheel Rollout', 3, '10', 60),
    ('strength', 'advanced', 5, 1, 'Back Squat (volume)', 5, '5', 180),
    ('strength', 'advanced', 5, 2, 'Bulgarian Split Squat', 3, '8 / leg', 120),
    ('strength', 'advanced', 5, 3, 'Leg Curl', 3, '10', 90),
    ('strength', 'advanced', 6, 1, 'Overhead Press (heavy)', 6, '3', 180),
    ('strength', 'advanced', 6, 2, 'Close-Grip Bench Press', 4, '6', 120),
    ('strength', 'advanced', 6, 3, 'Weighted Pull-Up', 4, '5', 120),
    -- stamina / beginner
    ('stamina', 'beginner', 1, 1, 'Brisk Walk / Light Jog', 1, '20 min', null),
    ('stamina', 'beginner', 1, 2, 'Bodyweight Squat', 3, '12', 60),
    ('stamina', 'beginner', 1, 3, 'Stretching', 1, '10 min', null),
    ('stamina', 'beginner', 3, 1, 'Stationary Bike (easy pace)', 1, '25 min', null),
    ('stamina', 'beginner', 3, 2, 'Step-Up', 3, '10 / leg', 60),
    ('stamina', 'beginner', 5, 1, 'Jog / Walk Intervals (1 min / 2 min)', 8, '3 min rounds', null),
    ('stamina', 'beginner', 5, 2, 'Plank', 3, '30 sec', 60),
    -- stamina / intermediate
    ('stamina', 'intermediate', 1, 1, 'Steady-State Run', 1, '30 min', null),
    ('stamina', 'intermediate', 1, 2, 'Core Circuit', 3, '10 min total', 60),
    ('stamina', 'intermediate', 2, 1, 'Rowing Intervals (500 m)', 5, '500 m', 120),
    ('stamina', 'intermediate', 2, 2, 'Kettlebell Swing', 4, '15', 60),
    ('stamina', 'intermediate', 2, 3, 'Burpee', 3, '10', 60),
    ('stamina', 'intermediate', 4, 1, 'Tempo Run', 1, '25 min', null),
    ('stamina', 'intermediate', 4, 2, 'Jump Rope', 5, '2 min', 60),
    ('stamina', 'intermediate', 5, 1, 'Circuit: squat / push-up / row', 4, '45 sec each', 90),
    ('stamina', 'intermediate', 5, 2, 'Farmer Carry', 4, '40 m', 90),
    -- stamina / advanced
    ('stamina', 'advanced', 1, 1, 'Long Run', 1, '45-60 min', null),
    ('stamina', 'advanced', 1, 2, 'Mobility Work', 1, '10 min', null),
    ('stamina', 'advanced', 2, 1, 'HIIT Sprints (30 s on / 90 s off)', 10, '30 sec', 90),
    ('stamina', 'advanced', 2, 2, 'Sled Push', 6, '20 m', 90),
    ('stamina', 'advanced', 3, 1, 'Bike Intervals (4 min hard / 2 min easy)', 5, '4 min', 120),
    ('stamina', 'advanced', 3, 2, 'Wall Ball', 4, '15', 60),
    ('stamina', 'advanced', 5, 1, 'Metcon Circuit (AMRAP)', 1, '20 min', null),
    ('stamina', 'advanced', 5, 2, 'Battle Ropes', 5, '30 sec', 60),
    ('stamina', 'advanced', 6, 1, 'Threshold Run', 1, '30 min', null),
    ('stamina', 'advanced', 6, 2, 'Box Jump', 4, '8', 90)
) as e(goal, level, day_index, position, name, sets, reps, rest_seconds)
  on p.goal = e.goal and p.level = e.level and dd.day_index = e.day_index;
