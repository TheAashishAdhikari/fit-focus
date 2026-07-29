"use client";

import { useEffect, useMemo, useState } from "react";
import { seedData } from "@/data/seed";
import {
  getBodyweightHistory,
  getCalfSessionsThisWeek,
  getCompletedThisWeek,
  getConsistencyStreak,
  getLatestBodyweightEntry,
  getTodayWorkout,
  getWeeklyWorkoutCompletion,
  getWeakPointStatus,
} from "@/lib/fitness";
import {
  clearCurrentWeekWorkoutSessions,
  deleteBodyweightEntry,
  deleteNutritionEntry,
  deleteProgressEntry,
  fetchAppData,
  saveBodyweightEntry,
  saveNutritionEntryDb,
  saveProgressEntryDb,
  saveWorkoutSession,
} from "@/lib/supabaseData";
import { hasSupabaseEnv, supabase } from "@/lib/supabaseClient";
import { AppData, NutritionEntry, ProgressEntry, SaveWorkoutPayload } from "@/types/fitness";
import { Theme } from "@/types/ui";
import { Session } from "@supabase/supabase-js";

function describeSupabaseClientError(error: unknown): string {
  const msg =
    error instanceof Error
      ? error.message
      : typeof error === "object" && error !== null && "message" in error
        ? String((error as { message: unknown }).message)
        : String(error);
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  const lower = msg.toLowerCase();
  if (
    code === "42501" ||
    lower.includes("permission denied") ||
    lower.includes("row-level security")
  ) {
    return "Database permission error. In the Supabase SQL editor, run supabase/migrations/20260409_init_fit_focus.sql so tables, seed data, and RLS policies exist.";
  }
  if (
    lower.includes("fetch") ||
    lower.includes("network") ||
    lower.includes("connection") ||
    lower.includes("failed to fetch") ||
    lower.includes("load failed") ||
    lower.includes("econnrefused")
  ) {
    return "Could not reach Supabase. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY (or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) in .env.local, ensure the project is not paused, and allow HTTPS to *.supabase.co.";
  }
  return msg;
}

export function useFitnessApp() {
  const [theme, setTheme] = useState<Theme>("light");
  const [themeReady, setThemeReady] = useState(false);
  const [data, setData] = useState<AppData>(seedData);
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [dataLoading, setDataLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  useEffect(() => {
    const stored = window.localStorage.getItem("fitness-theme") as Theme | null;
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    setTheme(stored ?? (prefersDark ? "dark" : "light"));
    setThemeReady(true);
  }, []);

  useEffect(() => {
    if (!themeReady) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
    window.localStorage.setItem("fitness-theme", theme);
  }, [theme, themeReady]);

  useEffect(() => {
    if (!themeReady) return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event: MediaQueryListEvent) => {
      const hasStored = window.localStorage.getItem("fitness-theme");
      if (!hasStored) setTheme(event.matches ? "dark" : "light");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [themeReady]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const authError = params.get("authError");
    if (!authError) return;

    const message =
      authError === "missing_supabase_env"
        ? "Supabase environment variables are missing."
        : authError === "missing_oauth_code"
          ? "Google sign-in returned without an authorization code. Try again."
          : "Google sign-in could not be completed. Check the Supabase redirect URL allow list and Google provider setup, then try again.";

    setSyncError(message);
    params.delete("authError");

    const nextSearch = params.toString();
    const nextUrl = `${window.location.pathname}${nextSearch ? `?${nextSearch}` : ""}${window.location.hash}`;
    window.history.replaceState(window.history.state, "", nextUrl);
  }, []);

  useEffect(() => {
    if (!hasSupabaseEnv || !supabase) {
      setAuthLoading(false);
      setSyncError("Supabase environment variables are missing.");
      return;
    }

    supabase.auth
      .getSession()
      .then(({ data: authData }) => {
        setSession(authData.session ?? null);
        setAuthLoading(false);
      })
      .catch((error) => {
        setSyncError(describeSupabaseClientError(error));
        setSession(null);
        setAuthLoading(false);
      });

    const { data } = supabase.auth.onAuthStateChange((_, nextSession) => {
      setSession(nextSession);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) {
      setData(seedData);
      return;
    }

    let active = true;
    setDataLoading(true);
    const cleanupKey = `fit-focus-week-reset-v1:${userId}`;
    const shouldRunCleanup = typeof window !== "undefined" && window.localStorage.getItem(cleanupKey) !== "done";

    const loadData = async () => {
      if (shouldRunCleanup) {
        await clearCurrentWeekWorkoutSessions(userId);
        window.localStorage.setItem(cleanupKey, "done");
      }
      return fetchAppData(userId);
    };

    loadData()
      .then((nextData) => {
        if (!active) return;
        setData(nextData);
        setSyncError(null);
      })
      .catch((error) => {
        if (!active) return;
        setSyncError(describeSupabaseClientError(error));
      })
      .finally(() => {
        if (!active) return;
        setDataLoading(false);
      });

    return () => {
      active = false;
    };
  }, [session?.user?.id]);

  const metrics = useMemo(
    () => ({
      todayWorkout: getTodayWorkout(data.workoutPlan),
      completedWeek: getCompletedThisWeek(data.workoutLogs),
      weeklyWorkoutCompletion: getWeeklyWorkoutCompletion(data.workoutLogs),
      calfWeek: getCalfSessionsThisWeek(data.workoutLogs),
      streak: getConsistencyStreak(data.workoutLogs),
      latestBodyweight: getLatestBodyweightEntry(data.bodyweightEntries),
      bodyweightHistory: getBodyweightHistory(data.bodyweightEntries),
      weakStatus: getWeakPointStatus(data.workoutPlan, data.workoutLogs),
    }),
    [data]
  );

  function toggleTheme() {
    setTheme((prev) => (prev === "light" ? "dark" : "light"));
  }

  async function refreshData(userId: string) {
    const nextData = await fetchAppData(userId);
    setData(nextData);
  }

  async function saveWorkout(payload: SaveWorkoutPayload) {
    const userId = session?.user?.id;
    if (!userId) return;
    await saveWorkoutSession(userId, payload);
    await refreshData(userId);
  }

  async function logBodyweight(weight: number, date = new Date().toISOString()) {
    const userId = session?.user?.id;
    if (!userId) return;
    await saveBodyweightEntry(userId, weight, date);
    await refreshData(userId);
  }

  async function saveProgressEntry(payload: Omit<ProgressEntry, "id">) {
    const userId = session?.user?.id;
    if (!userId) return;
    await saveProgressEntryDb(userId, payload);
    await refreshData(userId);
  }

  async function saveNutritionEntry(payload: Omit<NutritionEntry, "id">) {
    const userId = session?.user?.id;
    if (!userId) return;
    await saveNutritionEntryDb(userId, payload);
    await refreshData(userId);
  }

  async function removeNutritionEntry(entryId: string) {
    const userId = session?.user?.id;
    if (!userId) return;
    await deleteNutritionEntry(userId, entryId);
    await refreshData(userId);
  }

  async function removeBodyweightEntry(entryId: string) {
    const userId = session?.user?.id;
    if (!userId) return;
    await deleteBodyweightEntry(userId, entryId);
    await refreshData(userId);
  }

  async function removeProgressEntry(entryId: string) {
    const userId = session?.user?.id;
    if (!userId) return;
    await deleteProgressEntry(userId, entryId);
    await refreshData(userId);
  }

  async function signInWithGoogle() {
    if (!supabase) return { error: new Error("Supabase is not configured.") };
    try {
      const callbackUrl = new URL("/auth/callback", window.location.origin);
      callbackUrl.searchParams.set("next", `${window.location.pathname}${window.location.search}` || "/");
      const result = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: callbackUrl.toString(),
          skipBrowserRedirect: true,
        },
      });
      if (result.error) {
        return {
          ...result,
          error: new Error(describeSupabaseClientError(new Error(result.error.message))),
        };
      }
      const oauthUrl = result.data?.url;
      if (!oauthUrl) {
        return { error: new Error("Google sign-in URL was not returned by Supabase.") };
      }
      window.location.assign(oauthUrl);
      return { error: null };
    } catch (error) {
      return { error: new Error(describeSupabaseClientError(error)) };
    }
  }

  async function signOut() {
    if (!supabase) return;
    await supabase.auth.signOut();
  }

  return {
    theme,
    themeReady,
    data,
    user: session?.user ?? null,
    authLoading,
    dataLoading,
    syncError,
    hasSupabaseEnv,
    metrics,
    toggleTheme,
    saveWorkout,
    logBodyweight,
    saveProgressEntry,
    saveNutritionEntry,
    removeNutritionEntry,
    removeBodyweightEntry,
    removeProgressEntry,
    signInWithGoogle,
    signOut,
  };
}
