"use client";

import { useEffect, useState } from "react";
import { previewSeedState, type PreviewAppState } from "@/data/preview";
import type { NutritionEntry, ProgressEntry, SaveWorkoutPayload } from "@/types/fitness";

const PREVIEW_STORAGE_KEY = "fit-focus-preview-state-v1";

function readPreviewState(storageKey: string): PreviewAppState {
  if (typeof window === "undefined") return previewSeedState;

  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey) ?? "null") as PreviewAppState | null;
    if (!parsed) return previewSeedState;
    if (!Array.isArray(parsed.workoutLogs) || !Array.isArray(parsed.progressEntries) || !Array.isArray(parsed.bodyweightEntries) || !Array.isArray(parsed.nutritionEntries)) {
      return previewSeedState;
    }
    return parsed;
  } catch {
    return previewSeedState;
  }
}

export function usePreviewAppData(storageKey = PREVIEW_STORAGE_KEY) {
  const [state, setState] = useState<PreviewAppState>(() => readPreviewState(storageKey));

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(storageKey, JSON.stringify(state));
  }, [state, storageKey]);

  function saveWorkout(payload: SaveWorkoutPayload) {
    const nextLog = {
      id: `preview-log-${Date.now()}`,
      dayId: payload.day.id,
      dayName: payload.day.name,
      date: new Date().toISOString(),
      notes: payload.notes,
      exercises: payload.exercises,
    };

    setState((current) => ({
      ...current,
      workoutLogs: [nextLog, ...current.workoutLogs],
    }));
  }

  function logBodyweight(weight: number, date = new Date().toISOString()) {
    setState((current) => ({
      ...current,
      bodyweightEntries: [
        {
          id: `preview-bw-${Date.now()}`,
          date,
          weight,
        },
        ...current.bodyweightEntries,
      ],
    }));
  }

  function saveProgressEntry(payload: Omit<ProgressEntry, "id">) {
    setState((current) => ({
      ...current,
      progressEntries: [
        {
          id: `preview-progress-${Date.now()}`,
          ...payload,
        },
        ...current.progressEntries,
      ],
    }));
  }

  function saveNutritionEntry(payload: Omit<NutritionEntry, "id">) {
    setState((current) => ({
      ...current,
      nutritionEntries: [
        {
          id:
            current.nutritionEntries.find((entry) => entry.date.slice(0, 10) === payload.date.slice(0, 10))?.id
            ?? `preview-nutrition-${Date.now()}`,
          ...payload,
        },
        ...current.nutritionEntries.filter((entry) => entry.date.slice(0, 10) !== payload.date.slice(0, 10)),
      ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    }));
  }

  function removeNutritionEntry(entryId: string) {
    setState((current) => ({
      ...current,
      nutritionEntries: current.nutritionEntries.filter((entry) => entry.id !== entryId),
    }));
  }

  function removeBodyweightEntry(entryId: string) {
    setState((current) => ({
      ...current,
      bodyweightEntries: current.bodyweightEntries.filter((entry) => entry.id !== entryId),
    }));
  }

  function removeProgressEntry(entryId: string) {
    setState((current) => ({
      ...current,
      progressEntries: current.progressEntries.filter((entry) => entry.id !== entryId),
    }));
  }

  return {
    state,
    saveWorkout,
    logBodyweight,
    saveProgressEntry,
    saveNutritionEntry,
    removeNutritionEntry,
    removeBodyweightEntry,
    removeProgressEntry,
  };
}
