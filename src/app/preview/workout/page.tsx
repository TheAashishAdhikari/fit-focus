"use client";

import DashboardScreen from "@/components/screens/DashboardScreen";
import GlassPageShell from "@/components/glass/GlassPageShell";
import GlassTabBar from "@/components/glass/GlassTabBar";
import { seedWorkoutPlan } from "@/data/seed";
import { WeakPointStatus, WorkoutLog } from "@/types/fitness";

const previewLogs: WorkoutLog[] = [
  {
    id: "preview-day-1",
    dayId: "day-1",
    dayName: "Day 1 - Back + Core",
    date: "2026-07-14T08:00:00.000Z",
    notes: "Strong session.",
    exercises: [
      { exerciseId: "d1-e1", exerciseName: "Straight Arm Pulldown", setsCompleted: 3, repsCompleted: "15 | 15 | 15", weightUsed: "22.5 | 22.5 | 25", notes: "", completed: true },
      { exerciseId: "d1-e2", exerciseName: "Close-Grip Lat Pulldown", setsCompleted: 4, repsCompleted: "12 | 10 | 10 | 8", weightUsed: "45 | 50 | 50 | 55", notes: "", completed: true },
      { exerciseId: "d1-e3", exerciseName: "Chest-Supported Row", setsCompleted: 4, repsCompleted: "12 | 10 | 10 | 8", weightUsed: "35 | 40 | 40 | 45", notes: "", completed: true },
      { exerciseId: "d1-e4", exerciseName: "Seated Cable Row", setsCompleted: 3, repsCompleted: "12 | 12 | 10", weightUsed: "42.5 | 42.5 | 47.5", notes: "", completed: true },
      { exerciseId: "d1-e5", exerciseName: "Face Pull", setsCompleted: 3, repsCompleted: "15 | 15 | 12", weightUsed: "20 | 20 | 22.5", notes: "", completed: true },
      { exerciseId: "d1-e6", exerciseName: "Hanging Leg Raises", setsCompleted: 3, repsCompleted: "12 | 12 | 12", weightUsed: "5 | 5 | 5", notes: "", completed: true },
      { exerciseId: "d1-e7", exerciseName: "Cable Crunch", setsCompleted: 3, repsCompleted: "12 | 12 | 12", weightUsed: "27.5 | 27.5 | 30", notes: "", completed: true },
      { exerciseId: "d1-e8", exerciseName: "Plank", setsCompleted: 3, repsCompleted: "45 | 45 | 45", weightUsed: "1 | 1 | 1", notes: "", completed: true },
    ],
  },
  {
    id: "preview-day-2-history",
    dayId: "day-2",
    dayName: "Day 2 - Chest + Side Delts + Calves",
    date: "2026-07-08T08:00:00.000Z",
    notes: "Controlled tempo, solid incline work.",
    exercises: [
      { exerciseId: "d2-e1", exerciseName: "Incline Dumbbell Press", setsCompleted: 4, repsCompleted: "12 | 10 | 8 | 8", weightUsed: "27.5 | 30 | 32.5 | 32.5", notes: "", completed: true },
      { exerciseId: "d2-e2", exerciseName: "Incline Smith Press", setsCompleted: 3, repsCompleted: "10 | 10 | 8", weightUsed: "50 | 55 | 60", notes: "", completed: true },
      { exerciseId: "d2-e3", exerciseName: "Low to High Cable Fly", setsCompleted: 3, repsCompleted: "15 | 15 | 12", weightUsed: "12.5 | 12.5 | 15", notes: "", completed: true },
      { exerciseId: "d2-e4", exerciseName: "Pec Deck", setsCompleted: 3, repsCompleted: "12 | 12 | 12", weightUsed: "40 | 45 | 45", notes: "", completed: true },
      { exerciseId: "d2-e5", exerciseName: "Dumbbell Lateral Raise", setsCompleted: 4, repsCompleted: "15 | 15 | 12 | 12", weightUsed: "10 | 10 | 12.5 | 12.5", notes: "", completed: true },
      { exerciseId: "d2-e6", exerciseName: "Cable Lateral Raise", setsCompleted: 3, repsCompleted: "12 | 12 | 12", weightUsed: "7.5 | 7.5 | 10", notes: "", completed: true },
      { exerciseId: "d2-e7", exerciseName: "Standing Calf Raise", setsCompleted: 5, repsCompleted: "15 | 15 | 15 | 12 | 12", weightUsed: "45 | 45 | 50 | 55 | 55", notes: "", completed: true },
      { exerciseId: "d2-e8", exerciseName: "Seated Calf Raise", setsCompleted: 4, repsCompleted: "15 | 15 | 12 | 12", weightUsed: "35 | 35 | 40 | 40", notes: "", completed: true },
    ],
  },
];

const previewWeakStatus: WeakPointStatus[] = [
  { id: "lower lats", name: "lower lats", targetWeeklyHits: 2, currentWeeklyHits: 1, complete: false },
  { id: "upper back", name: "upper back", targetWeeklyHits: 2, currentWeeklyHits: 1, complete: false },
  { id: "upper chest", name: "upper chest", targetWeeklyHits: 2, currentWeeklyHits: 2, complete: true },
  { id: "side delts", name: "side delts", targetWeeklyHits: 2, currentWeeklyHits: 1, complete: false },
  { id: "rear delts", name: "rear delts", targetWeeklyHits: 2, currentWeeklyHits: 1, complete: false },
  { id: "calves", name: "calves", targetWeeklyHits: 4, currentWeeklyHits: 2, complete: false },
  { id: "core", name: "core", targetWeeklyHits: 3, currentWeeklyHits: 1, complete: false },
];

export default function WorkoutPreviewPage() {
  return (
    <div className="dark">
      <GlassPageShell
        mainClassName="!px-0 !pt-0 !pb-[calc(11rem+env(safe-area-inset-bottom))]"
        header={null}
        bottomNav={<GlassTabBar activeTab="workout" onChange={() => {}} />}
      >
        <DashboardScreen
          todayWorkout={seedWorkoutPlan[1]}
          workoutPlan={seedWorkoutPlan}
          workoutLogs={previewLogs}
          completedWeek={2}
          weeklyCompletionPercent={40}
          latestBodyweight={84.2}
          calfWeek={2}
          streak={2}
          weakStatus={previewWeakStatus}
          onSaveWorkout={() => {}}
          initialDayId="day-2"
        />
      </GlassPageShell>
    </div>
  );
}
