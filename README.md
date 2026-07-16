# Fit Focus (Supabase Edition)

Mobile-first fitness tracker built with:
- Next.js (App Router)
- TypeScript
- Tailwind CSS
- Supabase (Postgres + Auth + RLS)

Designed for iPhone usage with an Apple-inspired liquid-glass UI.

## What changed

- Replaced local storage persistence with Supabase-backed storage.
- Added Supabase Auth (email/password).
- Preserved workout plan + dashboard-driven logging flow.
- Logs are now historical in DB (`workout_sessions` + `exercise_sets`) instead of single overwritten local entries.
- Progress calculations are still derived from saved exercise completion data.

## Database schema

Migration file:
- `supabase/migrations/20260409_init_fit_focus.sql`

Core tables:
- `profiles` (one row per auth user)
- `workout_days` (seeded 5-day split, shared read-only plan)
- `exercises` (seeded exercises per day)
- `workout_sessions` (per-user workout log sessions; keeps history)
- `exercise_sets` (per-session set-level data: reps + weight + set order)
- `bodyweight_entries` (per-user weight history)
- `progress_entries` (per-user strength logs)
- `nutrition_entries` (per-user nutrition logs)

Security:
- Row Level Security enabled on all user data tables.
- Policies ensure users can only read/write their own rows.
- Shared plan tables (`workout_days`, `exercises`) are readable to all authenticated users.

## Progress and reset behavior

- Day progress is derived from the current day's saved set data per exercise.
- Exercise completion = at least one valid saved set for that exercise.
- Reset only clears the currently selected exercise in dashboard state.
- Reset does not mutate any other exercise/day state and does not touch other day sessions in DB.
- Saving creates a new `workout_session` with child `exercise_sets`, preserving history.

## Local development

1. Install dependencies:
```bash
npm install
```

2. Create `.env.local`:
```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY
```

3. Create Supabase project and run SQL migration:
- Open Supabase SQL Editor.
- Execute `supabase/migrations/20260409_init_fit_focus.sql`.

4. Enable auth provider:
- Supabase Dashboard -> Authentication -> Providers -> Email.
- Enable email/password sign-in.

5. Run app:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000), sign up, and start logging.

## Generate DB types (optional, recommended)

If using Supabase CLI:
```bash
supabase gen types typescript --project-id YOUR_PROJECT_REF --schema public > src/types/database.generated.ts
```

This project currently uses a maintained `src/types/database.ts` type map.

## Deploy to Vercel

1. Push repo to GitHub.
2. Import project in Vercel.
3. Add environment variables in Vercel Project Settings:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Deploy.
5. Ensure your Supabase Auth URL settings include your Vercel domain:
   - Authentication -> URL Configuration
   - Add site URL + redirect URLs.

## Notes

- This app is now cloud-backed and cross-device ready for iPhone browser use.
- You can later add charts/analytics without changing the persistence model.
