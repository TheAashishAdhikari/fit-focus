import { weakPoints } from "@/data/seed";
import { BodyweightEntry, ProgressEntry, WeakPointStatus, WeeklyCompletion, WorkoutDay, WorkoutLog } from "@/types/fitness";

const WEAK_POINT_TARGETS: Record<string, number> = {
  "lower lats": 2,
  "upper back": 2,
  "upper chest": 2,
  "side delts": 2,
  "rear delts": 2,
  calves: 4,
  core: 3,
};

const WEAK_POINT_ALIASES: Record<string, string[]> = {
  "lower lats": ["lower lats", "lats", "lat"],
  "upper back": ["upper back", "rhomboids", "back detail"],
  "upper chest": ["upper chest", "inner chest", "chest"],
  "side delts": ["side delts", "lateral delts"],
  "rear delts": ["rear delts", "posterior delts"],
  calves: ["calves", "calf"],
  core: ["core", "abs", "pelvic"],
};

function getWeekKey(dateInput: string): string {
  const date = new Date(dateInput);
  const start = new Date(date);
  const day = (date.getDay() + 6) % 7;
  start.setDate(date.getDate() - day);
  start.setHours(0, 0, 0, 0);
  return start.toISOString().slice(0, 10);
}

function hasValidSetPair(repsValue: string, weightValue: string): boolean {
  const reps = Number(repsValue.trim());
  const weight = Number(weightValue.trim());
  return Number.isFinite(reps) && Number.isFinite(weight) && reps > 0 && weight > 0;
}

function getLatestLogsByDay(logs: WorkoutLog[]): WorkoutLog[] {
  const latestByDay = new Map<string, WorkoutLog>();
  for (const log of logs) {
    const existing = latestByDay.get(log.dayId);
    if (!existing || new Date(log.date).getTime() > new Date(existing.date).getTime()) {
      latestByDay.set(log.dayId, log);
    }
  }
  return Array.from(latestByDay.values());
}

export function getCurrentWeekKey(): string {
  return getWeekKey(new Date().toISOString());
}

export function getTodayWorkout(plan: WorkoutDay[]): WorkoutDay {
  const dayIndex = (new Date().getDay() + 6) % 7;
  return plan[Math.min(dayIndex, plan.length - 1)] ?? plan[0];
}

/** True when at least one exercise has sets, reps, and weight recorded. Empty saves do not count. */
export function hasRecordedExercise(log: WorkoutLog): boolean {
  return log.exercises.some((ex) => {
    const repsParts = ex.repsCompleted.split("|").map((item) => item.trim());
    const weightParts = ex.weightUsed.split("|").map((item) => item.trim());
    const total = Math.max(repsParts.length, weightParts.length);
    for (let i = 0; i < total; i += 1) {
      if (hasValidSetPair(repsParts[i] ?? "", weightParts[i] ?? "")) return true;
    }
    return false;
  });
}

export function getCompletedThisWeek(logs: WorkoutLog[]): number {
  const weekKey = getCurrentWeekKey();
  return getLatestLogsByDay(logs).filter((log) => getWeekKey(log.date) === weekKey && hasRecordedExercise(log)).length;
}

export function getWeeklyWorkoutCompletion(logs: WorkoutLog[], target = 5): WeeklyCompletion {
  const completed = getCompletedThisWeek(logs);
  const percent = target <= 0 ? 0 : Math.min(100, Math.round((completed / target) * 100));
  return { completed, target, percent };
}

export function getCalfSessionsThisWeek(logs: WorkoutLog[]): number {
  const weekKey = getCurrentWeekKey();
  return getLatestLogsByDay(logs).filter((log) => {
    if (getWeekKey(log.date) !== weekKey) return false;
    return log.exercises.some((exercise) => exercise.completed && /calf/i.test(exercise.exerciseName));
  }).length;
}

export function getConsistencyStreak(logs: WorkoutLog[]): number {
  const meaningful = logs.filter(hasRecordedExercise);
  if (meaningful.length === 0) return 0;
  const byDate = [...new Set(meaningful.map((log) => log.date.slice(0, 10)))].sort().reverse();
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);

  for (const dateText of byDate) {
    const current = cursor.toISOString().slice(0, 10);
    if (dateText === current) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }
  return streak;
}

export function getLatestBodyweight(progressEntries: ProgressEntry[]): number | null {
  const sorted = [...progressEntries].sort((a, b) => b.date.localeCompare(a.date));
  return sorted[0]?.bodyweight ?? null;
}

export function getLatestBodyweightEntry(bodyweightEntries: BodyweightEntry[]): number | null {
  const sorted = [...bodyweightEntries].sort((a, b) => b.date.localeCompare(a.date));
  return sorted[0]?.weight ?? null;
}

export function getBodyweightHistory(bodyweightEntries: BodyweightEntry[]): BodyweightEntry[] {
  return [...bodyweightEntries].sort((a, b) => b.date.localeCompare(a.date));
}

export function getWeakPointStatus(plan: WorkoutDay[], logs: WorkoutLog[]): WeakPointStatus[] {
  const weekKey = getCurrentWeekKey();
  const weeklyLogs = getLatestLogsByDay(logs).filter(
    (log) => getWeekKey(log.date) === weekKey && hasRecordedExercise(log)
  );

  return weakPoints.map((point) => {
    const targetWeeklyHits = WEAK_POINT_TARGETS[point] ?? 2;
    const aliases = WEAK_POINT_ALIASES[point] ?? [point];
    const plannedExerciseNames = new Set(
      plan
        .flatMap((day) => day.exercises)
        .filter((exercise) =>
          exercise.targetArea.some((area) => {
            const normalizedArea = area.toLowerCase();
            return aliases.some((alias) => normalizedArea.includes(alias));
          })
        )
        .map((exercise) => exercise.name.toLowerCase())
    );

    // Count all completed weak-point exercise hits across this week's sessions.
    const currentWeeklyHits = weeklyLogs.reduce((total, log) => {
      const sessionHits = log.exercises.filter((exercise) => {
        if (!exercise.completed) return false;
        const exerciseName = exercise.exerciseName.toLowerCase();
        const matchesAlias = aliases.some((alias) => exerciseName.includes(alias));
        return matchesAlias || plannedExerciseNames.has(exerciseName);
      }).length;

      return total + sessionHits;
    }, 0);

    return {
      id: point,
      name: point,
      targetWeeklyHits,
      currentWeeklyHits,
      complete: currentWeeklyHits >= targetWeeklyHits,
    };
  });
}
