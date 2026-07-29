"use client";

import PreviewSecondaryPageShell from "@/components/preview/PreviewSecondaryPageShell";
import ProgressScreen from "@/components/screens/ProgressScreen";
import { previewWorkoutPlan } from "@/data/preview";
import { usePreviewAppData } from "@/hooks/usePreviewAppData";
import {
  getBodyweightHistory,
  getCalfSessionsThisWeek,
  getCompletedThisWeek,
  getConsistencyStreak,
  getWeeklyWorkoutCompletion,
} from "@/lib/fitness";

export default function ProgressPreviewPage() {
  const { state, logBodyweight, saveProgressEntry, removeBodyweightEntry, removeProgressEntry } = usePreviewAppData();
  const completedWeek = getCompletedThisWeek(state.workoutLogs);
  const weeklyCompletionPercent = getWeeklyWorkoutCompletion(state.workoutLogs, previewWorkoutPlan.length).percent;
  const calfWeek = getCalfSessionsThisWeek(state.workoutLogs);
  const streak = getConsistencyStreak(state.workoutLogs);

  return (
    <PreviewSecondaryPageShell title="Progress">
      <ProgressScreen
        bodyweightHistory={getBodyweightHistory(state.bodyweightEntries)}
        strengthHistory={state.progressEntries}
        completedWeek={completedWeek}
        calfWeek={calfWeek}
        streak={streak}
        weeklyCompletionPercent={weeklyCompletionPercent}
        onLogBodyweight={logBodyweight}
        onSaveStrength={saveProgressEntry}
        onRemoveBodyweight={removeBodyweightEntry}
        onRemoveStrength={removeProgressEntry}
      />
    </PreviewSecondaryPageShell>
  );
}
