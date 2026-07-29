import { seedWorkoutPlan } from "@/data/seed";
import type { WorkoutDay } from "@/types/fitness";

const CANONICAL_DAYS = new Map(seedWorkoutPlan.map((day) => [day.id, day] as const));
const CANONICAL_DAY_IDS = new Set(["day-1", "day-2"]);

export function normalizeLegacyWorkoutPlan(workoutPlan: WorkoutDay[]): WorkoutDay[] {
  return workoutPlan.map((day) => {
    if (!CANONICAL_DAY_IDS.has(day.id)) return day;

    const canonical = CANONICAL_DAYS.get(day.id);
    if (!canonical) return day;

    const matchesCanonical =
      day.name === canonical.name &&
      day.focus === canonical.focus &&
      day.exercises[0]?.name === canonical.exercises[0]?.name;

    return matchesCanonical ? day : canonical;
  });
}
