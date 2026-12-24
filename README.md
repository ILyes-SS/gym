# Gym

Weekly muscle, stamina and strength plans with a set-by-set workout tracker and rest timer.
Built with Next.js, Tailwind CSS and Supabase.

## Run it

```bash
npm install
npm run dev
```

The plans and the tracker work with no setup: progress is saved in the browser.

## Accounts

Sign-in needs a Supabase project. Set these in `.env.local`, or in the Vercel project settings:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
NEXT_PUBLIC_SITE_URL=   # optional, used in confirmation emails
```

For a signed-in user, the level in `users` and the matching rows in `plans` and `days` replace the
built-in week. Built-in plans live in `src/lib/plans.ts`.
