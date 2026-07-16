"use client";

import GlassPageShell from "@/components/glass/GlassPageShell";
import GlassTabBar from "@/components/glass/GlassTabBar";
import HomeDashboardScreen from "@/components/screens/HomeDashboardScreen";
import { seedWorkoutPlan } from "@/data/seed";
import type { BodyweightEntry, NutritionEntry, WorkoutLog } from "@/types/fitness";

const previewLogs: WorkoutLog[] = [
  {
    id: "dashboard-workout-1",
    dayId: "day-1",
    dayName: "Day 1 - Back + Core",
    date: "2026-07-15T08:02:00.000Z",
    notes: "Strong controlled session.",
    exercises: seedWorkoutPlan[0].exercises.map((exercise) => ({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      setsCompleted: exercise.sets,
      repsCompleted: Array.from({ length: exercise.sets }, () => "10").join(" | "),
      weightUsed: Array.from({ length: exercise.sets }, () => "40").join(" | "),
      notes: "",
      completed: true,
    })),
  },
];

const previewWeights: BodyweightEntry[] = [
  { id: "weight-1", date: "2026-07-15T06:02:00.000Z", weight: 78 },
];

const previewNutrition: NutritionEntry[] = [
  {
    id: "nutrition-1",
    date: "2026-07-17T08:00:00.000Z",
    proteinTarget: 165,
    proteinActual: 92,
    mealsCompleted: 2,
    waterLiters: 1.8,
  },
];

export default function DashboardPreviewPage() {
  return (
    <div className="dark">
      <GlassPageShell
        mainClassName="!px-0 !pt-0 !pb-[calc(6.7rem+env(safe-area-inset-bottom))]"
        header={null}
        bottomNav={<GlassTabBar activeTab="dashboard" onChange={() => {}} />}
      >
        <HomeDashboardScreen
          displayName="Aashish Adhikari"
          workoutPlan={seedWorkoutPlan}
          workoutLogs={previewLogs}
          bodyweightHistory={previewWeights}
          nutritionEntries={previewNutrition}
          completedWeek={1}
          weeklyCompletionPercent={20}
          onStartWorkout={() => {}}
          onOpenProgram={() => {}}
          onOpenProgress={() => {}}
          onOpenNutrition={() => {}}
          onLogBodyweight={() => {}}
        />
      </GlassPageShell>
    </div>
  );
}
