import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  previewBodyweightEntries,
  previewNutritionEntries,
  previewProgressEntries,
  previewWorkoutLogs,
  previewWorkoutPlan,
} from "@/data/preview";
import FitnessApp from "@/components/FitnessApp";
import { getWeakPointStatus } from "@/lib/fitness";

const { mockUseFitnessApp, mockUsePreviewAppData } = vi.hoisted(() => ({
  mockUseFitnessApp: vi.fn(),
  mockUsePreviewAppData: vi.fn(),
}));

vi.mock("@/hooks/useFitnessApp", () => ({
  useFitnessApp: mockUseFitnessApp,
}));

vi.mock("@/hooks/usePreviewAppData", () => ({
  usePreviewAppData: mockUsePreviewAppData,
}));

vi.mock("@/data/stoicQuotes", () => ({
  getRandomStoicQuote: () => "Stay steady.",
}));

function buildHookState(overrides: Record<string, unknown> = {}) {
  return {
    theme: "dark",
    themeReady: true,
    user: {
      email: "cloud-user@example.com",
      id: "cloud-user",
      user_metadata: { name: "Cloud User" },
    },
    authLoading: false,
    dataLoading: false,
    syncError: null,
    hasSupabaseEnv: true,
    data: {
      workoutPlan: previewWorkoutPlan,
      workoutLogs: previewWorkoutLogs,
      progressEntries: previewProgressEntries,
      bodyweightEntries: previewBodyweightEntries,
      nutritionEntries: previewNutritionEntries,
    },
    metrics: {
      todayWorkout: previewWorkoutPlan[0],
      completedWeek: 1,
      weeklyWorkoutCompletion: { completed: 1, target: previewWorkoutPlan.length, percent: 20 },
      calfWeek: 1,
      streak: 3,
      latestBodyweight: previewBodyweightEntries[0].weight,
      bodyweightHistory: previewBodyweightEntries,
      weakStatus: getWeakPointStatus(previewWorkoutPlan, previewWorkoutLogs),
    },
    toggleTheme: vi.fn(),
    saveWorkout: vi.fn(),
    logBodyweight: vi.fn(),
    saveProgressEntry: vi.fn(),
    saveNutritionEntry: vi.fn(),
    removeNutritionEntry: vi.fn(),
    removeBodyweightEntry: vi.fn(),
    removeProgressEntry: vi.fn(),
    signInWithGoogle: vi.fn().mockResolvedValue({ error: null }),
    signOut: vi.fn(),
    ...overrides,
  };
}

function buildPreviewState() {
  return {
    state: {
      workoutLogs: previewWorkoutLogs,
      progressEntries: previewProgressEntries,
      bodyweightEntries: previewBodyweightEntries,
      nutritionEntries: previewNutritionEntries,
    },
    saveWorkout: vi.fn(),
    logBodyweight: vi.fn(),
    saveProgressEntry: vi.fn(),
    saveNutritionEntry: vi.fn(),
    removeNutritionEntry: vi.fn(),
    removeBodyweightEntry: vi.fn(),
    removeProgressEntry: vi.fn(),
  };
}

describe("FitnessApp", () => {
  it("enters local mode when Supabase is unavailable", async () => {
    const user = userEvent.setup();

    window.localStorage.setItem("fit-focus-greeting-last-shown:local-athlete", String(Date.now()));
    window.localStorage.setItem("fit-focus-greeting-quote:local-athlete", "Stay steady.");

    mockUseFitnessApp.mockReturnValue(
      buildHookState({
        user: null,
        hasSupabaseEnv: false,
        syncError: "Set Supabase env vars to continue.",
      })
    );
    mockUsePreviewAppData.mockReturnValue(buildPreviewState());

    render(<FitnessApp />);

    expect(screen.getByRole("button", { name: "Use Local Mode" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Use Local Mode" }));

    await waitFor(() => expect(screen.getByText("On demand")).toBeInTheDocument());
  });

  it("renders cloud content and switches between primary tabs", async () => {
    const user = userEvent.setup();

    window.localStorage.setItem("fit-focus-greeting-last-shown:cloud-user", String(Date.now()));
    window.localStorage.setItem("fit-focus-greeting-quote:cloud-user", "Stay steady.");

    mockUseFitnessApp.mockReturnValue(buildHookState());
    mockUsePreviewAppData.mockReturnValue(buildPreviewState());

    render(<FitnessApp />);

    await waitFor(() => expect(screen.getByText("On demand")).toBeInTheDocument());

    const nav = screen.getByRole("navigation", { name: "Main navigation" });

    await user.click(within(nav).getByRole("button", { name: "Dashboard" }));
    await waitFor(() => expect(screen.getByRole("button", { name: /Program/i })).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: /Program/i }));
    await waitFor(() => expect(screen.getByRole("heading", { name: "Program" })).toBeInTheDocument());

    await user.click(screen.getByRole("button", { name: "Back" }));
    await waitFor(() => expect(screen.getByText("Stats")).toBeInTheDocument());

    await user.click(within(nav).getByRole("button", { name: "Nutrition" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Nutrition settings" })).toBeInTheDocument()
    );
  });
});
