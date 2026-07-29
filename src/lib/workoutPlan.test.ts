import { describe, expect, it } from "vitest";
import { seedWorkoutPlan } from "@/data/seed";
import { normalizeLegacyWorkoutPlan } from "@/lib/workoutPlan";
import type { WorkoutDay } from "@/types/fitness";

describe("normalizeLegacyWorkoutPlan", () => {
  it("replaces legacy day one and day two definitions with the current split", () => {
    const legacyPlan: WorkoutDay[] = [
      {
        id: "day-1",
        name: "Day 1 - Back + Core",
        focus: "lower lats, rhomboids, upper back thickness, core",
        exercises: [
          { id: "d1-e1", name: "Straight Arm Pulldown", sets: 3, reps: "15", targetArea: ["lower lats"] },
        ],
      },
      {
        id: "day-2",
        name: "Day 2 - Chest + Side Delts + Calves",
        focus: "upper chest, inner chest, side delts, calves",
        exercises: [
          { id: "d2-e1", name: "Incline Dumbbell Press", sets: 4, reps: "8-12", targetArea: ["upper chest"] },
        ],
      },
      seedWorkoutPlan[2],
    ];

    const normalizedPlan = normalizeLegacyWorkoutPlan(legacyPlan);

    expect(normalizedPlan[0]).toEqual(seedWorkoutPlan[0]);
    expect(normalizedPlan[1]).toEqual(seedWorkoutPlan[1]);
    expect(normalizedPlan[2]).toEqual(seedWorkoutPlan[2]);
  });

  it("leaves already-normalized plans untouched", () => {
    const normalizedPlan = normalizeLegacyWorkoutPlan(seedWorkoutPlan);

    expect(normalizedPlan).toEqual(seedWorkoutPlan);
  });
});
