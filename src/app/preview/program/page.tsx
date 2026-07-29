"use client";

import PreviewSecondaryPageShell from "@/components/preview/PreviewSecondaryPageShell";
import PlanScreen from "@/components/screens/PlanScreen";
import { previewWorkoutPlan } from "@/data/preview";

export default function ProgramPreviewPage() {
  return (
    <PreviewSecondaryPageShell title="Program">
      <PlanScreen workoutPlan={previewWorkoutPlan} />
    </PreviewSecondaryPageShell>
  );
}
