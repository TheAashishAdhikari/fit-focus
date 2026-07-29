"use client";

import { seedWorkoutPlan } from "@/data/seed";
import { supabase } from "@/lib/supabaseClient";
import { normalizeLegacyWorkoutPlan } from "@/lib/workoutPlan";
import { AppData, BodyweightEntry, LoggedExercise, NutritionEntry, ProgressEntry, SaveWorkoutPayload, WorkoutDay, WorkoutLog } from "@/types/fitness";

function requireSupabase() {
  if (!supabase) throw new Error("Supabase client is not configured.");
  return supabase;
}

function rowsToWorkoutPlan(days: { id: string; name: string; focus: string; day_index: number }[], exercises: {
  id: string;
  workout_day_id: string;
  name: string;
  planned_sets: number;
  planned_reps: string;
  target_area: string[];
  exercise_index: number;
}[]): WorkoutDay[] {
  const exercisesByDay = new Map<string, WorkoutDay["exercises"]>();
  exercises.forEach((exercise) => {
    const list = exercisesByDay.get(exercise.workout_day_id) ?? [];
    list.push({
      id: exercise.id,
      name: exercise.name,
      sets: exercise.planned_sets,
      reps: exercise.planned_reps,
      targetArea: exercise.target_area,
    });
    exercisesByDay.set(exercise.workout_day_id, list);
  });

  return days
    .sort((a, b) => a.day_index - b.day_index)
    .map((day) => ({
      id: day.id,
      name: day.name,
      focus: day.focus,
      exercises: exercisesByDay.get(day.id) ?? [],
    }));
}

export async function seedWorkoutPlanIfMissing(): Promise<void> {
  const client = requireSupabase();
  const { count, error: countError } = await client.from("workout_days").select("id", { count: "exact", head: true });
  if (countError) throw countError;
  if ((count ?? 0) > 0) return;

  const dayRows = seedWorkoutPlan.map((day, index) => ({
    id: day.id,
    name: day.name,
    focus: day.focus,
    day_index: index + 1,
  }));
  const { error: dayError } = await client.from("workout_days").insert(dayRows);
  if (dayError) throw dayError;

  const exerciseRows = seedWorkoutPlan.flatMap((day) =>
    day.exercises.map((exercise, index) => ({
      id: exercise.id,
      workout_day_id: day.id,
      name: exercise.name,
      planned_sets: exercise.sets,
      planned_reps: exercise.reps,
      target_area: exercise.targetArea,
      exercise_index: index + 1,
    }))
  );
  const { error: exError } = await client.from("exercises").insert(exerciseRows);
  if (exError) throw exError;
}

function mapSessionToWorkoutLog(
  session: { id: string; workout_day_id: string; completed_at: string; notes: string | null },
  workoutPlanById: Map<string, WorkoutDay>,
  setsBySession: Map<string, { exercise_id: string; set_index: number; reps: number; weight: number }[]>
): WorkoutLog | null {
  const day = workoutPlanById.get(session.workout_day_id);
  if (!day) return null;
  const rows = setsBySession.get(session.id) ?? [];
  const rowsByExercise = new Map<string, { set_index: number; reps: number; weight: number }[]>();
  rows.forEach((row) => {
    const list = rowsByExercise.get(row.exercise_id) ?? [];
    list.push({ set_index: row.set_index, reps: row.reps, weight: row.weight });
    rowsByExercise.set(row.exercise_id, list);
  });

  const exercises: LoggedExercise[] = day.exercises.map((exercise) => {
    const sets = (rowsByExercise.get(exercise.id) ?? []).sort((a, b) => a.set_index - b.set_index);
    return {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      setsCompleted: sets.length,
      repsCompleted: sets.map((s) => `${s.reps}`).join(" | "),
      weightUsed: sets.map((s) => `${s.weight}`).join(" | "),
      notes: "",
      completed: sets.length > 0,
    };
  });

  return {
    id: session.id,
    dayId: day.id,
    dayName: day.name,
    date: session.completed_at,
    notes: session.notes ?? "",
    exercises,
  };
}

export async function fetchAppData(userId: string): Promise<AppData> {
  const client = requireSupabase();
  await seedWorkoutPlanIfMissing();

  const [{ data: dayRows, error: dayErr }, { data: exerciseRows, error: exErr }] = await Promise.all([
    client.from("workout_days").select("id,name,focus,day_index").order("day_index", { ascending: true }),
    client.from("exercises").select("id,workout_day_id,name,planned_sets,planned_reps,target_area,exercise_index").order("exercise_index", { ascending: true }),
  ]);
  if (dayErr) throw dayErr;
  if (exErr) throw exErr;

  const workoutPlan = normalizeLegacyWorkoutPlan(rowsToWorkoutPlan(dayRows ?? [], exerciseRows ?? []));
  const planById = new Map(workoutPlan.map((day) => [day.id, day]));

  const { data: sessions, error: sessionErr } = await client
    .from("workout_sessions")
    .select("id,workout_day_id,completed_at,notes")
    .eq("user_id", userId)
    .order("completed_at", { ascending: false })
    .limit(200);
  if (sessionErr) throw sessionErr;

  const sessionIds = (sessions ?? []).map((s) => s.id);
  const { data: setRows, error: setErr } = sessionIds.length
    ? await client
        .from("exercise_sets")
        .select("session_id,exercise_id,set_index,reps,weight")
        .in("session_id", sessionIds)
        .order("set_index", { ascending: true })
    : { data: [], error: null };
  if (setErr) throw setErr;

  const setsBySession = new Map<string, { exercise_id: string; set_index: number; reps: number; weight: number }[]>();
  (setRows ?? []).forEach((row) => {
    const list = setsBySession.get(row.session_id) ?? [];
    list.push({
      exercise_id: row.exercise_id,
      set_index: row.set_index,
      reps: row.reps,
      weight: Number(row.weight),
    });
    setsBySession.set(row.session_id, list);
  });

  const workoutLogs: WorkoutLog[] = (sessions ?? [])
    .map((session) => mapSessionToWorkoutLog(session, planById, setsBySession))
    .filter((log): log is WorkoutLog => Boolean(log));

  const [{ data: bodyweightRows, error: bwErr }, { data: progressRows, error: prErr }, { data: nutritionRows, error: nuErr }] =
    await Promise.all([
      client.from("bodyweight_entries").select("id,recorded_at,weight").eq("user_id", userId).order("recorded_at", { ascending: false }).limit(200),
      client
        .from("progress_entries")
        .select("id,recorded_at,bodyweight,lift_name,lift_value")
        .eq("user_id", userId)
        .order("recorded_at", { ascending: false })
        .limit(200),
      client
        .from("nutrition_entries")
        .select("id,recorded_at,bodyweight,protein_target,protein_actual,meals_completed,water_liters")
        .eq("user_id", userId)
        .order("recorded_at", { ascending: false })
        .limit(200),
    ]);
  if (bwErr) throw bwErr;
  if (prErr) throw prErr;
  if (nuErr) throw nuErr;

  const bodyweightEntries: BodyweightEntry[] = (bodyweightRows ?? []).map((entry) => ({
    id: entry.id,
    date: entry.recorded_at,
    weight: Number(entry.weight),
  }));
  const progressEntries: ProgressEntry[] = (progressRows ?? []).map((entry) => ({
    id: entry.id,
    date: entry.recorded_at,
    bodyweight: Number(entry.bodyweight),
    liftName: entry.lift_name,
    liftValue: Number(entry.lift_value),
  }));
  const nutritionEntries: NutritionEntry[] = (nutritionRows ?? []).map((entry) => ({
    id: entry.id,
    date: entry.recorded_at,
    bodyweight: entry.bodyweight === null ? undefined : Number(entry.bodyweight),
    proteinTarget: entry.protein_target,
    proteinActual: entry.protein_actual,
    mealsCompleted: entry.meals_completed,
    waterLiters: Number(entry.water_liters),
  }));

  return {
    workoutPlan,
    workoutLogs,
    progressEntries,
    bodyweightEntries,
    nutritionEntries,
  };
}

export async function saveWorkoutSession(userId: string, payload: SaveWorkoutPayload): Promise<void> {
  const client = requireSupabase();
  const now = new Date();
  const weekStart = new Date(now);
  const day = (weekStart.getDay() + 6) % 7;
  weekStart.setDate(weekStart.getDate() - day);
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  // Replace current-week session(s) for this day so "reset/no sets" truly clears metrics.
  const { data: existingSessions, error: existingErr } = await client
    .from("workout_sessions")
    .select("id")
    .eq("user_id", userId)
    .eq("workout_day_id", payload.day.id)
    .gte("completed_at", weekStart.toISOString())
    .lt("completed_at", weekEnd.toISOString());
  if (existingErr) throw existingErr;

  const existingIds = (existingSessions ?? []).map((row) => row.id);
  if (existingIds.length > 0) {
    const { error: deleteSetsErr } = await client.from("exercise_sets").delete().in("session_id", existingIds);
    if (deleteSetsErr) throw deleteSetsErr;

    const { error: deleteSessionsErr } = await client
      .from("workout_sessions")
      .delete()
      .eq("user_id", userId)
      .eq("workout_day_id", payload.day.id)
      .in("id", existingIds);
    if (deleteSessionsErr) throw deleteSessionsErr;
  }

  const parsedSets = payload.exercises.flatMap((exercise) => {
    const reps = exercise.repsCompleted.split("|").map((value) => Number(value.trim()));
    const weights = exercise.weightUsed.split("|").map((value) => Number(value.trim()));
    const count = Math.min(reps.length, weights.length);
    const rows: { exercise_id: string; set_index: number; reps: number; weight: number }[] = [];
    for (let i = 0; i < count; i += 1) {
      if (!Number.isFinite(reps[i]) || !Number.isFinite(weights[i])) continue;
      if (reps[i] <= 0 || weights[i] <= 0) continue;
      rows.push({
        exercise_id: exercise.exerciseId,
        set_index: i + 1,
        reps: reps[i],
        weight: weights[i],
      });
    }
    return rows;
  });

  // No valid sets means user intentionally cleared/reset this workout day.
  if (parsedSets.length === 0) return;

  const { data: session, error: sessionErr } = await client
    .from("workout_sessions")
    .insert({
      user_id: userId,
      workout_day_id: payload.day.id,
      notes: payload.notes || null,
      completed_at: now.toISOString(),
    })
    .select("id")
    .single();
  if (sessionErr) throw sessionErr;

  const setRows = parsedSets.map((setRow) => ({
    session_id: session.id,
    ...setRow,
  }));

  const { error: setErr } = await client.from("exercise_sets").insert(setRows);
  if (setErr) throw setErr;
}

export async function clearCurrentWeekWorkoutSessions(userId: string): Promise<void> {
  const client = requireSupabase();
  const now = new Date();
  const weekStart = new Date(now);
  const day = (weekStart.getDay() + 6) % 7;
  weekStart.setDate(weekStart.getDate() - day);
  weekStart.setHours(0, 0, 0, 0);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 7);

  const { data: sessions, error: sessionsErr } = await client
    .from("workout_sessions")
    .select("id")
    .eq("user_id", userId)
    .gte("completed_at", weekStart.toISOString())
    .lt("completed_at", weekEnd.toISOString());
  if (sessionsErr) throw sessionsErr;

  const sessionIds = (sessions ?? []).map((row) => row.id);
  if (sessionIds.length === 0) return;

  const { error: setDeleteErr } = await client.from("exercise_sets").delete().in("session_id", sessionIds);
  if (setDeleteErr) throw setDeleteErr;

  const { error: sessionDeleteErr } = await client
    .from("workout_sessions")
    .delete()
    .eq("user_id", userId)
    .in("id", sessionIds);
  if (sessionDeleteErr) throw sessionDeleteErr;
}

export async function saveBodyweightEntry(userId: string, weight: number, recordedAt = new Date().toISOString()) {
  const client = requireSupabase();
  const { error } = await client.from("bodyweight_entries").insert({
    user_id: userId,
    weight,
    recorded_at: recordedAt,
  });
  if (error) throw error;
}

export async function saveProgressEntryDb(userId: string, payload: Omit<ProgressEntry, "id">) {
  const client = requireSupabase();
  const { error } = await client.from("progress_entries").insert({
    user_id: userId,
    recorded_at: payload.date,
    bodyweight: payload.bodyweight,
    lift_name: payload.liftName,
    lift_value: payload.liftValue,
  });
  if (error) throw error;
}

export async function saveNutritionEntryDb(userId: string, payload: Omit<NutritionEntry, "id">) {
  const client = requireSupabase();
  const entryDate = new Date(payload.date);
  const dayStart = new Date(entryDate);
  dayStart.setUTCHours(0, 0, 0, 0);
  const dayEnd = new Date(dayStart);
  dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);

  const { data: existing, error: existingErr } = await client
    .from("nutrition_entries")
    .select("id")
    .eq("user_id", userId)
    .gte("recorded_at", dayStart.toISOString())
    .lt("recorded_at", dayEnd.toISOString())
    .order("recorded_at", { ascending: false })
    .limit(1);
  if (existingErr) throw existingErr;

  const nextPayload = {
    recorded_at: payload.date,
    bodyweight: payload.bodyweight ?? null,
    protein_target: payload.proteinTarget,
    protein_actual: payload.proteinActual,
    meals_completed: payload.mealsCompleted,
    water_liters: payload.waterLiters,
  };

  if (existing && existing.length > 0) {
    const { error } = await client
      .from("nutrition_entries")
      .update(nextPayload)
      .eq("id", existing[0].id)
      .eq("user_id", userId);
    if (error) throw error;
    return;
  }

  const { error } = await client.from("nutrition_entries").insert({
    user_id: userId,
    ...nextPayload,
  });
  if (error) throw error;
}

export async function deleteNutritionEntry(userId: string, entryId: string) {
  const client = requireSupabase();
  const { error } = await client.from("nutrition_entries").delete().eq("id", entryId).eq("user_id", userId);
  if (error) throw error;
}

export async function deleteBodyweightEntry(userId: string, entryId: string) {
  const client = requireSupabase();
  const { error } = await client.from("bodyweight_entries").delete().eq("id", entryId).eq("user_id", userId);
  if (error) throw error;
}

export async function deleteProgressEntry(userId: string, entryId: string) {
  const client = requireSupabase();
  const { error } = await client.from("progress_entries").delete().eq("id", entryId).eq("user_id", userId);
  if (error) throw error;
}
