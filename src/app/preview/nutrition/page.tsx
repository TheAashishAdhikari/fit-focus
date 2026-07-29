"use client";

import { use } from "react";
import GlassPageShell from "@/components/glass/GlassPageShell";
import PreviewTabBar from "@/components/navigation/PreviewTabBar";
import NutritionScreen, { type NutritionPreviewState } from "@/components/screens/NutritionScreen";
import { usePreviewAppData } from "@/hooks/usePreviewAppData";

const VALID_STATES: Set<NutritionPreviewState> = new Set([
  "home",
  "settings-macros",
  "settings-timeline",
  "calendar",
  "search",
  "scan",
  "favorites",
  "quick",
  "recipes",
] as const);

export default function NutritionPreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ state?: string }>;
}) {
  const stateParam = use(searchParams).state;
  const normalizedState = stateParam ?? "home";
  const previewState = VALID_STATES.has(normalizedState as NutritionPreviewState)
    ? (normalizedState as NutritionPreviewState)
    : "home";
  const { state, saveNutritionEntry, removeNutritionEntry } = usePreviewAppData();

  return (
    <div className="dark">
      <GlassPageShell
        mainClassName="!px-0 !pt-0 !pb-[calc(13.5rem+env(safe-area-inset-bottom))]"
        header={null}
        bottomNav={<PreviewTabBar activeTab="nutrition" />}
      >
        <NutritionScreen
          entries={state.nutritionEntries}
          onSave={saveNutritionEntry}
          onRemoveEntry={removeNutritionEntry}
          previewState={previewState}
          displayName="Preview Athlete"
          storageScope="preview-athlete"
        />
      </GlassPageShell>
    </div>
  );
}
