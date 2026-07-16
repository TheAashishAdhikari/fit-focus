create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create table if not exists public.workout_days (
  id text primary key,
  name text not null,
  focus text not null,
  day_index int not null unique
);

create table if not exists public.exercises (
  id text primary key,
  workout_day_id text not null references public.workout_days (id) on delete cascade,
  name text not null,
  planned_sets int not null check (planned_sets > 0),
  planned_reps text not null,
  target_area text[] not null default '{}',
  exercise_index int not null,
  unique (workout_day_id, exercise_index)
);

create table if not exists public.workout_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  workout_day_id text not null references public.workout_days (id),
  notes text,
  completed_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.exercise_sets (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.workout_sessions (id) on delete cascade,
  exercise_id text not null references public.exercises (id),
  set_index int not null check (set_index > 0),
  reps int not null check (reps > 0),
  weight numeric(8,2) not null check (weight > 0),
  created_at timestamptz not null default now(),
  unique (session_id, exercise_id, set_index)
);

create table if not exists public.bodyweight_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  recorded_at timestamptz not null default now(),
  weight numeric(6,2) not null check (weight > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.progress_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  recorded_at timestamptz not null default now(),
  bodyweight numeric(6,2) not null check (bodyweight > 0),
  lift_name text not null,
  lift_value numeric(8,2) not null check (lift_value > 0),
  created_at timestamptz not null default now()
);

create table if not exists public.nutrition_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  recorded_at timestamptz not null default now(),
  bodyweight numeric(6,2),
  protein_target int not null check (protein_target >= 0),
  protein_actual int not null check (protein_actual >= 0),
  meals_completed int not null check (meals_completed >= 0),
  water_liters numeric(4,2) not null check (water_liters >= 0),
  created_at timestamptz not null default now()
);

create index if not exists idx_workout_sessions_user_completed_at on public.workout_sessions (user_id, completed_at desc);
create index if not exists idx_exercise_sets_session on public.exercise_sets (session_id);
create index if not exists idx_bodyweight_user_recorded on public.bodyweight_entries (user_id, recorded_at desc);
create index if not exists idx_progress_user_recorded on public.progress_entries (user_id, recorded_at desc);
create index if not exists idx_nutrition_user_recorded on public.nutrition_entries (user_id, recorded_at desc);

alter table public.profiles enable row level security;
alter table public.workout_days enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_sessions enable row level security;
alter table public.exercise_sets enable row level security;
alter table public.bodyweight_entries enable row level security;
alter table public.progress_entries enable row level security;
alter table public.nutrition_entries enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id);

drop policy if exists "workout_days_read_all" on public.workout_days;
create policy "workout_days_read_all" on public.workout_days for select using (true);
drop policy if exists "exercises_read_all" on public.exercises;
create policy "exercises_read_all" on public.exercises for select using (true);

drop policy if exists "workout_sessions_own_all" on public.workout_sessions;
create policy "workout_sessions_own_all" on public.workout_sessions for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "exercise_sets_own_all" on public.exercise_sets;
create policy "exercise_sets_own_all" on public.exercise_sets for all
using (exists (
  select 1 from public.workout_sessions s where s.id = exercise_sets.session_id and s.user_id = auth.uid()
))
with check (exists (
  select 1 from public.workout_sessions s where s.id = exercise_sets.session_id and s.user_id = auth.uid()
));

drop policy if exists "bodyweight_entries_own_all" on public.bodyweight_entries;
create policy "bodyweight_entries_own_all" on public.bodyweight_entries for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "progress_entries_own_all" on public.progress_entries;
create policy "progress_entries_own_all" on public.progress_entries for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "nutrition_entries_own_all" on public.nutrition_entries;
create policy "nutrition_entries_own_all" on public.nutrition_entries for all
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

insert into public.workout_days (id, name, focus, day_index) values
('day-1', 'Day 1 - Back + Core', 'lower lats, rhomboids, upper back thickness, core', 1),
('day-2', 'Day 2 - Chest + Side Delts + Calves', 'upper chest, inner chest, side delts, calves', 2),
('day-3', 'Day 3 - Legs + Core', 'calves first, leg maintenance, pelvic/core strength', 3),
('day-4', 'Day 4 - Shoulders + Back Detail + Calves', 'side delts, rear delts, lat detail, calves', 4),
('day-5', 'Day 5 - Weak Point Upper Body', 'upper chest, lower lats, rhomboids, rear delts, abs', 5)
on conflict (id) do nothing;

insert into public.exercises (id, workout_day_id, name, planned_sets, planned_reps, target_area, exercise_index) values
('d1-e1', 'day-1', 'Straight Arm Pulldown', 3, '15', array['lower lats'], 1),
('d1-e2', 'day-1', 'Close-Grip Lat Pulldown', 4, '8-12', array['lower lats'], 2),
('d1-e3', 'day-1', 'Chest-Supported Row', 4, '8-12', array['upper back'], 3),
('d1-e4', 'day-1', 'Seated Cable Row', 3, '10-12', array['upper back'], 4),
('d1-e5', 'day-1', 'Face Pull', 3, '12-15', array['rear delts','upper back'], 5),
('d1-e6', 'day-1', 'Hanging Leg Raises', 3, '12', array['core'], 6),
('d1-e7', 'day-1', 'Cable Crunch', 3, '12', array['core'], 7),
('d1-e8', 'day-1', 'Plank', 3, '30-45 sec', array['core'], 8),
('d2-e1', 'day-2', 'Incline Dumbbell Press', 4, '8-12', array['upper chest'], 1),
('d2-e2', 'day-2', 'Incline Smith Press', 3, '8-10', array['upper chest'], 2),
('d2-e3', 'day-2', 'Low to High Cable Fly', 3, '12-15', array['upper chest','inner chest'], 3),
('d2-e4', 'day-2', 'Pec Deck', 3, '12', array['inner chest'], 4),
('d2-e5', 'day-2', 'Dumbbell Lateral Raise', 4, '12-15', array['side delts'], 5),
('d2-e6', 'day-2', 'Cable Lateral Raise', 3, '12', array['side delts'], 6),
('d2-e7', 'day-2', 'Standing Calf Raise', 5, '12-15', array['calves'], 7),
('d2-e8', 'day-2', 'Seated Calf Raise', 4, '12-15', array['calves'], 8),
('d3-e1', 'day-3', 'Standing Calf Raise', 5, '12-15', array['calves'], 1),
('d3-e2', 'day-3', 'Single-Leg Calf Raise', 3, '12 each side', array['calves'], 2),
('d3-e3', 'day-3', 'Squat', 3, '6-8', array['legs'], 3),
('d3-e4', 'day-3', 'Leg Press', 3, '10', array['legs'], 4),
('d3-e5', 'day-3', 'Hamstring Curl', 3, '12', array['legs'], 5),
('d3-e6', 'day-3', 'Ab Wheel / Rollout', 3, '10', array['core'], 6),
('d3-e7', 'day-3', 'Reverse Crunch', 3, '12', array['core'], 7),
('d3-e8', 'day-3', 'Dead Bug', 3, '10 each side', array['core'], 8),
('d4-e1', 'day-4', 'Dumbbell Lateral Raise', 4, '12-15', array['side delts'], 1),
('d4-e2', 'day-4', 'Cable Lateral Raise', 3, '12', array['side delts'], 2),
('d4-e3', 'day-4', 'Reverse Pec Deck', 4, '12-15', array['rear delts'], 3),
('d4-e4', 'day-4', 'Face Pull', 3, '12', array['rear delts','upper back'], 4),
('d4-e5', 'day-4', 'Single-Arm Lat Pulldown', 3, '12', array['lower lats'], 5),
('d4-e6', 'day-4', 'Seated Calf Raise', 4, '15', array['calves'], 6),
('d4-e7', 'day-4', 'Donkey Calf Raise or Bodyweight Calf Raise', 3, '15', array['calves'], 7),
('d4-e8', 'day-4', 'Hanging Knee Raise', 3, '12', array['core'], 8),
('d4-e9', 'day-4', 'Side Plank', 3, '30 sec each side', array['core'], 9),
('d5-e1', 'day-5', 'Incline Dumbbell Press', 3, '8-10', array['upper chest'], 1),
('d5-e2', 'day-5', 'Cable Fly', 3, '12-15', array['inner chest'], 2),
('d5-e3', 'day-5', 'Close-Grip Lat Pulldown', 3, '10-12', array['lower lats'], 3),
('d5-e4', 'day-5', 'Chest-Supported Row', 3, '10-12', array['upper back'], 4),
('d5-e5', 'day-5', 'Reverse Pec Deck', 3, '12-15', array['rear delts'], 5),
('d5-e6', 'day-5', 'Dumbbell Lateral Raise', 3, '15', array['side delts'], 6),
('d5-e7', 'day-5', 'Cable Crunch', 3, '12', array['core'], 7),
('d5-e8', 'day-5', 'Plank', 3, '45 sec', array['core'], 8)
on conflict (id) do nothing;
