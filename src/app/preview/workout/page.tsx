"use client";

import { use, useMemo } from "react";
import DashboardScreen from "@/components/screens/DashboardScreen";
import GlassPageShell from "@/components/glass/GlassPageShell";
import PreviewTabBar from "@/components/navigation/PreviewTabBar";
import { previewWorkoutPlan } from "@/data/preview";
import { usePreviewAppData } from "@/hooks/usePreviewAppData";
import {
  getCalfSessionsThisWeek,
  getCompletedThisWeek,
  getConsistencyStreak,
  getLatestBodyweightEntry,
  getWeakPointStatus,
  getWeeklyWorkoutCompletion,
} from "@/lib/fitness";

export default function WorkoutPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string }>;
}) {
  const selectedDayId = use(searchParams).day;
  const { state, saveWorkout } = usePreviewAppData();
  const initialDayId = useMemo(
    () => previewWorkoutPlan.find((day) => day.id === selectedDayId)?.id ?? "day-2",
    [selectedDayId]
  );
  const todayWorkout = previewWorkoutPlan.find((day) => day.id === initialDayId) ?? previewWorkoutPlan[1];
  const completedWeek = getCompletedThisWeek(state.workoutLogs);
  const weeklyCompletionPercent = getWeeklyWorkoutCompletion(state.workoutLogs, previewWorkoutPlan.length).percent;
  const calfWeek = getCalfSessionsThisWeek(state.workoutLogs);
  const streak = getConsistencyStreak(state.workoutLogs);
  const latestBodyweight = getLatestBodyweightEntry(state.bodyweightEntries);
  const weakStatus = getWeakPointStatus(previewWorkoutPlan, state.workoutLogs);

  return (
    <div className="dark">
      <GlassPageShell
        mainClassName="!px-0 !pt-0 !pb-[calc(11rem+env(safe-area-inset-bottom))]"
        header={null}
        bottomNav={<PreviewTabBar activeTab="workout" />}
      >
        <DashboardScreen
          key={initialDayId}
          todayWorkout={todayWorkout}
          workoutPlan={previewWorkoutPlan}
          workoutLogs={state.workoutLogs}
          completedWeek={completedWeek}
          weeklyCompletionPercent={weeklyCompletionPercent}
          latestBodyweight={latestBodyweight}
          calfWeek={calfWeek}
          streak={streak}
          weakStatus={weakStatus}
          onSaveWorkout={saveWorkout}
          initialDayId={initialDayId}
        />
      </GlassPageShell>
    </div>
  );
}
