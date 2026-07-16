"use client";

import { useEffect, useMemo, useState } from "react";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import { GlassTextArea, GlassTextInput } from "@/components/glass/GlassInput";
import GlassSegmentedControl from "@/components/glass/GlassSegmentedControl";
import { cn } from "@/lib/cn";
import { LoggedExercise, SaveWorkoutPayload, WorkoutDay, WorkoutLog } from "@/types/fitness";

interface LogScreenProps {
  workoutPlan: WorkoutDay[];
  workoutLogs: WorkoutLog[];
  onSaveWorkout: (payload: SaveWorkoutPayload) => void;
}

function buildDefaultExercises(day: WorkoutDay): LoggedExercise[] {
  return day.exercises.map((exercise) => ({
    exerciseId: exercise.id,
    exerciseName: exercise.name,
    setsCompleted: exercise.sets,
    repsCompleted: exercise.reps,
    weightUsed: "",
    notes: "",
    completed: false,
  }));
}

export default function LogScreen({ workoutPlan, workoutLogs, onSaveWorkout }: LogScreenProps) {
  const [selectedDayId, setSelectedDayId] = useState(workoutPlan[0]?.id ?? "");
  const [sessionExercises, setSessionExercises] = useState<LoggedExercise[]>(() =>
    workoutPlan[0] ? buildDefaultExercises(workoutPlan[0]) : []
  );
  const [sessionNotes, setSessionNotes] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const selectedDay = useMemo(
    () => workoutPlan.find((day) => day.id === selectedDayId) ?? workoutPlan[0],
    [selectedDayId, workoutPlan]
  );

  const daySegments = useMemo(
    () => workoutPlan.map((d, i) => ({ value: d.id, label: `Day ${i + 1}` })),
    [workoutPlan]
  );

  function loadDay(dayId: string) {
    const day = workoutPlan.find((d) => d.id === dayId) ?? workoutPlan[0];
    if (!day) return;
    const log = workoutLogs.find((l) => l.dayId === day.id);
    setSelectedDayId(day.id);
    setSessionExercises(log?.exercises ?? buildDefaultExercises(day));
    setSessionNotes(log?.notes ?? "");
  }

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(t);
  }, [toast]);

  function updateExercise(idx: number, patch: Partial<LoggedExercise>) {
    setSessionExercises((prev) => prev.map((exercise, i) => (i === idx ? { ...exercise, ...patch } : exercise)));
  }

  function handleSave() {
    if (!selectedDay) return;
    onSaveWorkout({ day: selectedDay, exercises: sessionExercises, notes: sessionNotes });
    setToast("Workout saved on this device");
  }

  if (!selectedDay || workoutPlan.length === 0) {
    return <p className="px-1 text-center text-sm text-zinc-500">No workout plan loaded.</p>;
  }

  return (
    <div className="relative flex flex-col gap-3.5 pb-2">
      {toast && (
        <div
          className="pointer-events-none glass-surface-strong glass-inner-shine fixed left-1/2 top-[max(4.5rem,env(safe-area-inset-top))] z-[110] -translate-x-1/2 rounded-full px-4 py-2.5 text-center text-[0.8rem] font-semibold text-zinc-900 shadow-lg dark:text-zinc-50"
          role="status"
        >
          {toast}
        </div>
      )}

      <GlassCard>
        <p className="mb-2.5 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-zinc-500">Workout day</p>
        <GlassSegmentedControl options={daySegments} value={selectedDayId} onChange={loadDay} />
      </GlassCard>

      {sessionExercises.map((exercise, idx) => (
        <GlassCard
          key={exercise.exerciseId}
          className={cn(
            "transition-all duration-200",
            exercise.completed && "ring-2 ring-emerald-400/70 ring-offset-2 ring-offset-transparent dark:ring-emerald-400/50"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[0.98rem] font-semibold tracking-[-0.02em] text-zinc-900 dark:text-zinc-50">
                {exercise.exerciseName}
              </p>
              <p className="mt-1 text-[0.78rem] text-zinc-500">Tap done when finished</p>
            </div>
            <button
              type="button"
              onClick={() => updateExercise(idx, { completed: !exercise.completed })}
              className={cn(
                "flex min-h-[44px] min-w-[44px] shrink-0 touch-manipulation items-center justify-center rounded-full border text-[0.72rem] font-bold uppercase tracking-wide transition active:scale-95",
                exercise.completed
                  ? "border-emerald-500/50 bg-emerald-500/20 text-emerald-800 dark:text-emerald-200"
                  : "border-white/50 bg-white/30 text-zinc-600 dark:border-white/15 dark:bg-white/10 dark:text-zinc-300"
              )}
              aria-pressed={exercise.completed}
              aria-label={exercise.completed ? "Mark incomplete" : "Mark complete"}
            >
              {exercise.completed ? "Done" : "Tap"}
            </button>
          </div>

          <div className="mt-3.5">
            <p className="mb-1.5 text-[0.72rem] font-medium uppercase tracking-[0.14em] text-zinc-500">Sets</p>
            <div className="flex items-center gap-2">
              <GlassButton
                type="button"
                variant="secondary"
                className="h-11 w-11 min-h-11 min-w-11 shrink-0 rounded-full p-0 text-xl leading-none"
                onClick={() => updateExercise(idx, { setsCompleted: Math.max(0, exercise.setsCompleted - 1) })}
                aria-label="Decrease sets"
              >
                −
              </GlassButton>
              <GlassTextInput
                inputMode="numeric"
                className="text-center"
                value={exercise.setsCompleted}
                onChange={(e) => updateExercise(idx, { setsCompleted: Number(e.target.value) || 0 })}
              />
              <GlassButton
                type="button"
                variant="secondary"
                className="h-11 w-11 min-h-11 min-w-11 shrink-0 rounded-full p-0 text-xl leading-none"
                onClick={() => updateExercise(idx, { setsCompleted: exercise.setsCompleted + 1 })}
                aria-label="Increase sets"
              >
                +
              </GlassButton>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <div>
              <p className="mb-1.5 text-[0.72rem] font-medium uppercase tracking-[0.14em] text-zinc-500">Reps</p>
              <GlassTextInput
                value={exercise.repsCompleted}
                onChange={(e) => updateExercise(idx, { repsCompleted: e.target.value })}
                placeholder="Reps"
              />
            </div>
            <div>
              <p className="mb-1.5 text-[0.72rem] font-medium uppercase tracking-[0.14em] text-zinc-500">Weight</p>
              <GlassTextInput
                value={exercise.weightUsed}
                onChange={(e) => updateExercise(idx, { weightUsed: e.target.value })}
                placeholder="kg"
              />
            </div>
          </div>

          <GlassTextArea
            className="mt-3"
            rows={2}
            value={exercise.notes}
            onChange={(e) => updateExercise(idx, { notes: e.target.value })}
            placeholder="Exercise notes"
          />
        </GlassCard>
      ))}

      <GlassCard>
        <p className="mb-2 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-zinc-500">Session notes</p>
        <GlassTextArea
          rows={3}
          value={sessionNotes}
          onChange={(e) => setSessionNotes(e.target.value)}
          placeholder="How did this session feel?"
        />
        <GlassButton type="button" variant="primary" className="mt-1 w-full" onClick={handleSave}>
          Save workout
        </GlassButton>
      </GlassCard>
    </div>
  );
}
