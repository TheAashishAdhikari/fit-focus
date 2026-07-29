import { seedWorkoutPlan } from "@/data/seed";
import type { AppData, BodyweightEntry, NutritionEntry, ProgressEntry, WorkoutLog } from "@/types/fitness";

export type PreviewAppState = Pick<AppData, "workoutLogs" | "progressEntries" | "bodyweightEntries" | "nutritionEntries">;

export const previewWorkoutLogs: WorkoutLog[] = [
  {
    id: "preview-day-1",
    dayId: "day-1",
    dayName: "Day 1 - Chest + Core",
    date: "2026-07-14T08:00:00.000Z",
    notes: "Smooth pressing and solid trunk control.",
    exercises: [
      { exerciseId: "d1-e1", exerciseName: "Incline Dumbbell Press", setsCompleted: 4, repsCompleted: "12 | 10 | 8 | 8", weightUsed: "27.5 | 30 | 32.5 | 32.5", notes: "", completed: true },
      { exerciseId: "d1-e2", exerciseName: "Incline Smith Press", setsCompleted: 3, repsCompleted: "10 | 10 | 8", weightUsed: "50 | 55 | 60", notes: "", completed: true },
      { exerciseId: "d1-e3", exerciseName: "Low to High Cable Fly", setsCompleted: 3, repsCompleted: "15 | 15 | 12", weightUsed: "12.5 | 12.5 | 15", notes: "", completed: true },
      { exerciseId: "d1-e4", exerciseName: "Pec Deck", setsCompleted: 3, repsCompleted: "12 | 12 | 12", weightUsed: "40 | 45 | 45", notes: "", completed: true },
      { exerciseId: "d1-e5", exerciseName: "Hanging Leg Raises", setsCompleted: 3, repsCompleted: "12 | 12 | 12", weightUsed: "5 | 5 | 5", notes: "", completed: true },
      { exerciseId: "d1-e6", exerciseName: "Cable Crunch", setsCompleted: 3, repsCompleted: "12 | 12 | 12", weightUsed: "27.5 | 27.5 | 30", notes: "", completed: true },
      { exerciseId: "d1-e7", exerciseName: "Ab Wheel / Rollout", setsCompleted: 3, repsCompleted: "10 | 10 | 8", weightUsed: "1 | 1 | 1", notes: "", completed: true },
      { exerciseId: "d1-e8", exerciseName: "Plank", setsCompleted: 3, repsCompleted: "45 | 45 | 45", weightUsed: "1 | 1 | 1", notes: "", completed: true },
    ],
  },
  {
    id: "preview-day-2-history",
    dayId: "day-2",
    dayName: "Day 2 - Back + Side Delts + Calves",
    date: "2026-07-18T08:00:00.000Z",
    notes: "Strong upper-back work with solid calf volume.",
    exercises: [
      { exerciseId: "d2-e1", exerciseName: "Straight Arm Pulldown", setsCompleted: 3, repsCompleted: "15 | 15 | 15", weightUsed: "22.5 | 22.5 | 25", notes: "", completed: true },
      { exerciseId: "d2-e2", exerciseName: "Close-Grip Lat Pulldown", setsCompleted: 4, repsCompleted: "12 | 10 | 10 | 8", weightUsed: "45 | 50 | 50 | 55", notes: "", completed: true },
      { exerciseId: "d2-e3", exerciseName: "Chest-Supported Row", setsCompleted: 4, repsCompleted: "12 | 10 | 10 | 8", weightUsed: "35 | 40 | 40 | 45", notes: "", completed: true },
      { exerciseId: "d2-e4", exerciseName: "Seated Cable Row", setsCompleted: 3, repsCompleted: "12 | 12 | 10", weightUsed: "42.5 | 42.5 | 47.5", notes: "", completed: true },
      { exerciseId: "d2-e5", exerciseName: "Dumbbell Lateral Raise", setsCompleted: 4, repsCompleted: "15 | 15 | 12 | 12", weightUsed: "10 | 10 | 12.5 | 12.5", notes: "", completed: true },
      { exerciseId: "d2-e6", exerciseName: "Cable Lateral Raise", setsCompleted: 3, repsCompleted: "12 | 12 | 12", weightUsed: "7.5 | 7.5 | 10", notes: "", completed: true },
      { exerciseId: "d2-e7", exerciseName: "Standing Calf Raise", setsCompleted: 5, repsCompleted: "15 | 15 | 15 | 12 | 12", weightUsed: "45 | 45 | 50 | 55 | 55", notes: "", completed: true },
      { exerciseId: "d2-e8", exerciseName: "Seated Calf Raise", setsCompleted: 4, repsCompleted: "15 | 15 | 12 | 12", weightUsed: "35 | 35 | 40 | 40", notes: "", completed: true },
    ],
  },
];

export const previewBodyweightEntries: BodyweightEntry[] = [
  { id: "preview-weight-1", date: "2026-07-18T06:02:00.000Z", weight: 84.2 },
  { id: "preview-weight-2", date: "2026-07-16T06:02:00.000Z", weight: 84.4 },
  { id: "preview-weight-3", date: "2026-07-14T06:02:00.000Z", weight: 84.8 },
];

export const previewProgressEntries: ProgressEntry[] = [
  {
    id: "preview-progress-1",
    date: "2026-07-18T09:00:00.000Z",
    bodyweight: 84.2,
    liftName: "Incline Dumbbell Press",
    liftValue: 32.5,
  },
  {
    id: "preview-progress-2",
    date: "2026-07-15T09:00:00.000Z",
    bodyweight: 84.4,
    liftName: "Chest-Supported Row",
    liftValue: 45,
  },
];

export const previewNutritionEntries: NutritionEntry[] = [
  {
    id: "nutrition-preview-1",
    date: "2026-07-18T08:00:00.000Z",
    proteinTarget: 165,
    proteinActual: 148,
    mealsCompleted: 5,
    waterLiters: 3.4,
    bodyweight: 84.2,
  },
  {
    id: "nutrition-preview-2",
    date: "2026-07-17T08:00:00.000Z",
    proteinTarget: 165,
    proteinActual: 138,
    mealsCompleted: 4,
    waterLiters: 3.1,
    bodyweight: 84,
  },
];

export const previewSeedState: PreviewAppState = {
  workoutLogs: previewWorkoutLogs,
  progressEntries: previewProgressEntries,
  bodyweightEntries: previewBodyweightEntries,
  nutritionEntries: previewNutritionEntries,
};

export { seedWorkoutPlan as previewWorkoutPlan };
