import { seedData } from "@/data/seed";
import { normalizeLegacyWorkoutPlan } from "@/lib/workoutPlan";
import { AppData } from "@/types/fitness";

const STORAGE_KEY = "fitness-tracker-v1";

export function loadAppData(): AppData {
  if (typeof window === "undefined") return seedData;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    return seedData;
  }

  try {
    const parsed = JSON.parse(raw) as Partial<AppData>;
    return {
      workoutPlan: normalizeLegacyWorkoutPlan(parsed.workoutPlan ?? seedData.workoutPlan),
      workoutLogs: parsed.workoutLogs ?? [],
      progressEntries: parsed.progressEntries ?? [],
      bodyweightEntries: parsed.bodyweightEntries ?? [],
      nutritionEntries: parsed.nutritionEntries ?? [],
    };
  } catch {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seedData));
    return seedData;
  }
}

export function saveAppData(data: AppData): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
