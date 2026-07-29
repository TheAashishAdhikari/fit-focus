update public.workout_days
set
  name = 'Day 1 - Chest + Core',
  focus = 'upper chest, inner chest, core tension, trunk control'
where id = 'day-1';

update public.workout_days
set
  name = 'Day 2 - Back + Side Delts + Calves',
  focus = 'lower lats, rhomboids, upper back thickness, side delts, calves'
where id = 'day-2';

update public.exercises
set
  name = 'Incline Dumbbell Press',
  planned_sets = 4,
  planned_reps = '8-12',
  target_area = array['upper chest']
where id = 'd1-e1';

update public.exercises
set
  name = 'Incline Smith Press',
  planned_sets = 3,
  planned_reps = '8-10',
  target_area = array['upper chest']
where id = 'd1-e2';

update public.exercises
set
  name = 'Low to High Cable Fly',
  planned_sets = 3,
  planned_reps = '12-15',
  target_area = array['upper chest', 'inner chest']
where id = 'd1-e3';

update public.exercises
set
  name = 'Pec Deck',
  planned_sets = 3,
  planned_reps = '12',
  target_area = array['inner chest']
where id = 'd1-e4';

update public.exercises
set
  name = 'Hanging Leg Raises',
  planned_sets = 3,
  planned_reps = '12',
  target_area = array['core']
where id = 'd1-e5';

update public.exercises
set
  name = 'Cable Crunch',
  planned_sets = 3,
  planned_reps = '12',
  target_area = array['core']
where id = 'd1-e6';

update public.exercises
set
  name = 'Ab Wheel / Rollout',
  planned_sets = 3,
  planned_reps = '10',
  target_area = array['core']
where id = 'd1-e7';

update public.exercises
set
  name = 'Plank',
  planned_sets = 3,
  planned_reps = '30-45 sec',
  target_area = array['core']
where id = 'd1-e8';

update public.exercises
set
  name = 'Straight Arm Pulldown',
  planned_sets = 3,
  planned_reps = '15',
  target_area = array['lower lats']
where id = 'd2-e1';

update public.exercises
set
  name = 'Close-Grip Lat Pulldown',
  planned_sets = 4,
  planned_reps = '8-12',
  target_area = array['lower lats']
where id = 'd2-e2';

update public.exercises
set
  name = 'Chest-Supported Row',
  planned_sets = 4,
  planned_reps = '8-12',
  target_area = array['upper back']
where id = 'd2-e3';

update public.exercises
set
  name = 'Seated Cable Row',
  planned_sets = 3,
  planned_reps = '10-12',
  target_area = array['upper back']
where id = 'd2-e4';

update public.exercises
set
  name = 'Dumbbell Lateral Raise',
  planned_sets = 4,
  planned_reps = '12-15',
  target_area = array['side delts']
where id = 'd2-e5';

update public.exercises
set
  name = 'Cable Lateral Raise',
  planned_sets = 3,
  planned_reps = '12',
  target_area = array['side delts']
where id = 'd2-e6';

update public.exercises
set
  name = 'Standing Calf Raise',
  planned_sets = 5,
  planned_reps = '12-15',
  target_area = array['calves']
where id = 'd2-e7';

update public.exercises
set
  name = 'Seated Calf Raise',
  planned_sets = 4,
  planned_reps = '12-15',
  target_area = array['calves']
where id = 'd2-e8';
