# GymApp

A fitness app built with [Next.js 15](https://nextjs.org) (App Router) and [Supabase](https://supabase.com).

## Features

- **Auth** — email/password with confirmation emails, Google & GitHub OAuth, forgot/reset password.
- **Onboarding** — pick your experience level (beginner / intermediate / advanced).
- **Training plans** — a 7-day weekly plan per goal (muscle, strength, stamina) matched to your level, with exercises (sets, reps, rest) for each training day and the ability to mark days as done.
- **Workout log** — record exercises with sets, reps, and weight; view and delete your history.
- **Dashboard** — greeting, quick links, and your most recent workouts.

## Setup

1. Create a [Supabase](https://supabase.com) project.
2. Run `supabase/schema.sql` in the Supabase SQL editor. It creates the tables, row-level-security policies, a signup trigger, and seeds the 9 training plans.
3. (Optional) Enable the Google and GitHub OAuth providers in Supabase Auth settings, with `<your-site-url>/auth/callback` as the redirect URL.
4. Copy `.env.example` to `.env.local` and fill in your Supabase URL, anon key, and site URL.
5. Install and run:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Structure

- `src/app/(auth)` — login, signup, forgot/reset password pages and server actions.
- `src/app/auth/callback` — OAuth / email-confirmation code exchange route.
- `src/app/onboarding` — experience-level selection.
- `src/app/training/plan/[goal]` — the weekly plan for a goal.
- `src/app/training/workouts` — workout logging and history.
- `src/lib/supabase` — Supabase client helpers (browser, server, middleware).
- `supabase/schema.sql` — database schema, RLS policies, and seed data.
