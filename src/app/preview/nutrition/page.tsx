"use client";

import { use } from "react";
import GlassPageShell from "@/components/glass/GlassPageShell";
import GlassTabBar from "@/components/glass/GlassTabBar";
import NutritionScreen, { type NutritionPreviewState } from "@/components/screens/NutritionScreen";
import { NutritionEntry } from "@/types/fitness";

const previewNutritionEntries: NutritionEntry[] = [
  {
    id: "nutrition-preview-1",
    date: "2026-07-14T08:00:00.000Z",
    proteinTarget: 82,
    proteinActual: 74,
    mealsCompleted: 5,
    waterLiters: 3.4,
    bodyweight: 84.2,
  },
  {
    id: "nutrition-preview-2",
    date: "2026-07-15T08:00:00.000Z",
    proteinTarget: 82,
    proteinActual: 81,
    mealsCompleted: 6,
    waterLiters: 3.1,
    bodyweight: 84,
  },
];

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

  return (
    <div className="dark">
      <GlassPageShell
        mainClassName="!px-0 !pt-0 !pb-[calc(13.5rem+env(safe-area-inset-bottom))]"
        header={null}
        bottomNav={<GlassTabBar activeTab="nutrition" onChange={() => {}} />}
      >
        <NutritionScreen
          entries={previewNutritionEntries}
          onSave={() => {}}
          onRemoveEntry={() => {}}
          previewState={previewState}
        />
      </GlassPageShell>
    </div>
  );
}
