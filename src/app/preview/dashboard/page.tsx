"use client";

import { useRouter } from "next/navigation";
import GlassPageShell from "@/components/glass/GlassPageShell";
import PreviewTabBar from "@/components/navigation/PreviewTabBar";
import HomeDashboardScreen from "@/components/screens/HomeDashboardScreen";
import { previewWorkoutPlan } from "@/data/preview";
import { usePreviewAppData } from "@/hooks/usePreviewAppData";
import { getCompletedThisWeek, getWeeklyWorkoutCompletion } from "@/lib/fitness";

export default function DashboardPreviewPage() {
  const router = useRouter();
  const { state, logBodyweight } = usePreviewAppData();
  const completedWeek = getCompletedThisWeek(state.workoutLogs);
  const weeklyCompletionPercent = getWeeklyWorkoutCompletion(state.workoutLogs, previewWorkoutPlan.length).percent;

  return (
    <div className="dark">
      <GlassPageShell
        mainClassName="!px-0 !pt-0 !pb-[calc(6.7rem+env(safe-area-inset-bottom))]"
        header={null}
        bottomNav={<PreviewTabBar activeTab="dashboard" />}
      >
        <HomeDashboardScreen
          displayName="Preview Athlete"
          workoutPlan={previewWorkoutPlan}
          workoutLogs={state.workoutLogs}
          bodyweightHistory={state.bodyweightEntries}
          nutritionEntries={state.nutritionEntries}
          completedWeek={completedWeek}
          weeklyCompletionPercent={weeklyCompletionPercent}
          onStartWorkout={(dayId) => router.push(`/preview/workout?day=${encodeURIComponent(dayId)}`)}
          onOpenProgram={() => router.push("/preview/program")}
          onOpenProgress={() => router.push("/preview/progress")}
          onOpenNutrition={() => router.push("/preview/nutrition")}
          onLogBodyweight={logBodyweight}
        />
      </GlassPageShell>
    </div>
  );
}
