"use client";

import { useEffect, useState } from "react";
import { getRandomStoicQuote } from "@/data/stoicQuotes";
import GlassHeader from "@/components/glass/GlassHeader";
import GlassPageShell from "@/components/glass/GlassPageShell";
import GlassTabBar from "@/components/glass/GlassTabBar";
import AuthScreen from "@/components/screens/AuthScreen";
import DashboardScreen from "@/components/screens/DashboardScreen";
import HomeDashboardScreen from "@/components/screens/HomeDashboardScreen";
import MoreScreen, { type MoreView } from "@/components/screens/MoreScreen";
import NutritionScreen from "@/components/screens/NutritionScreen";
import PlanScreen from "@/components/screens/PlanScreen";
import ProgressScreen from "@/components/screens/ProgressScreen";
import { useFitnessApp } from "@/hooks/useFitnessApp";
import { PrimaryTab, Tab } from "@/types/ui";

function getDisplayName(user: { email?: string; user_metadata?: Record<string, unknown> } | null): string {
  const metadata = user?.user_metadata;
  const candidate = metadata?.full_name ?? metadata?.name ?? metadata?.display_name;
  if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
  const emailName = user?.email?.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  if (!emailName) return "GrOd Athlete";
  return emailName.replace(/\b\w/g, (character) => character.toUpperCase());
}

function getAvatarUrl(user: { user_metadata?: Record<string, unknown> } | null): string | null {
  const candidate = user?.user_metadata?.avatar_url ?? user?.user_metadata?.picture;
  return typeof candidate === "string" ? candidate : null;
}

export default function FitnessApp() {
  const [tab, setTab] = useState<Tab>("workout");
  const [workoutDayId, setWorkoutDayId] = useState<string | undefined>(undefined);
  const [moreView, setMoreView] = useState<MoreView>("menu");
  const [entryQuote, setEntryQuote] = useState("");
  const [showGreeting, setShowGreeting] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const {
    theme,
    themeReady,
    user,
    authLoading,
    dataLoading,
    syncError,
    hasSupabaseEnv,
    data,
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
  } = useFitnessApp();

  const isReady = !authLoading && Boolean(user);
  const headerTitle = tab === "plan" ? "Program" : "Progress";
  const displayName = getDisplayName(user);
  const avatarUrl = getAvatarUrl(user);
  const activePrimaryTab: PrimaryTab = tab === "plan" || tab === "progress" ? "dashboard" : tab;
  const shellMainClassName = !isReady
    ? "!px-0 !pt-0 !pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    : tab === "workout"
      ? "!px-0 !pt-0 !pb-[calc(11rem+env(safe-area-inset-bottom))]"
      : tab === "nutrition"
        ? "!px-0 !pt-0 !pb-[calc(13.5rem+env(safe-area-inset-bottom))]"
        : tab === "dashboard" || tab === "more"
          ? "!px-0 !pt-0 !pb-[calc(6.7rem+env(safe-area-inset-bottom))]"
      : undefined;

  useEffect(() => {
    const now = Date.now();
    const intervalMs = 60 * 60 * 1000; // 1 hour
    const lastShownRaw = window.localStorage.getItem("fit-focus-greeting-last-shown");
    const cachedQuote = window.localStorage.getItem("fit-focus-greeting-quote");
    const lastShown = lastShownRaw ? Number(lastShownRaw) : 0;
    const shouldShowGreeting = !Number.isFinite(lastShown) || now - lastShown >= intervalMs;
    const nextQuote = shouldShowGreeting ? getRandomStoicQuote() : (cachedQuote ?? "");

    if (shouldShowGreeting) {
      window.localStorage.setItem("fit-focus-greeting-last-shown", String(now));
      window.localStorage.setItem("fit-focus-greeting-quote", nextQuote);
    }

    const frame = window.requestAnimationFrame(() => {
      setEntryQuote(nextQuote);
      setShowGreeting(shouldShowGreeting);
      setIsHydrated(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <GlassPageShell
        mainClassName={shellMainClassName}
        header={isReady && (tab === "plan" || tab === "progress") ? (
          <GlassHeader
            title={headerTitle}
            subtitle={undefined}
            theme={theme}
            themeReady={themeReady}
            onToggleTheme={toggleTheme}
            onSignOut={user ? () => void signOut() : undefined}
          />
        ) : null}
        bottomNav={isReady && !(tab === "more" && moreView !== "menu") ? (
          <GlassTabBar
            activeTab={activePrimaryTab}
            onChange={(nextTab) => {
              if (nextTab !== "more") setMoreView("menu");
              setTab(nextTab);
            }}
          />
        ) : null}
      >
        {!hasSupabaseEnv && (
          <AuthScreen
            onGoogleSignIn={signInWithGoogle}
            configError={syncError ?? "Set Supabase env vars to continue."}
          />
        )}
        {hasSupabaseEnv && !isReady && (
          <AuthScreen onGoogleSignIn={signInWithGoogle} configError={syncError} />
        )}
        {hasSupabaseEnv && isReady && dataLoading && (
          <div className="text-secondary rounded-[1.2rem] border border-[color:var(--glass-border)] p-4 text-[0.88rem]">
            Syncing your data...
          </div>
        )}
        {hasSupabaseEnv && isReady && tab === "workout" && (
          <DashboardScreen
            todayWorkout={metrics.todayWorkout}
            workoutPlan={data.workoutPlan}
            workoutLogs={data.workoutLogs}
            completedWeek={metrics.completedWeek}
            weeklyCompletionPercent={metrics.weeklyWorkoutCompletion.percent}
            latestBodyweight={metrics.latestBodyweight}
            calfWeek={metrics.calfWeek}
            streak={metrics.streak}
            weakStatus={metrics.weakStatus}
            onSaveWorkout={saveWorkout}
            initialDayId={workoutDayId}
          />
        )}
        {hasSupabaseEnv && isReady && tab === "plan" && <PlanScreen workoutPlan={data.workoutPlan} />}
        {hasSupabaseEnv && isReady && tab === "progress" && (
          <ProgressScreen
            bodyweightHistory={metrics.bodyweightHistory}
            strengthHistory={data.progressEntries}
            completedWeek={metrics.completedWeek}
            calfWeek={metrics.calfWeek}
            streak={metrics.streak}
            weeklyCompletionPercent={metrics.weeklyWorkoutCompletion.percent}
            onLogBodyweight={logBodyweight}
            onSaveStrength={saveProgressEntry}
            onRemoveBodyweight={removeBodyweightEntry}
            onRemoveStrength={removeProgressEntry}
          />
        )}
        {hasSupabaseEnv && isReady && tab === "nutrition" && (
          <NutritionScreen entries={data.nutritionEntries} onSave={saveNutritionEntry} onRemoveEntry={removeNutritionEntry} />
        )}
        {hasSupabaseEnv && isReady && tab === "dashboard" && (
          <HomeDashboardScreen
            displayName={displayName}
            workoutPlan={data.workoutPlan}
            workoutLogs={data.workoutLogs}
            bodyweightHistory={metrics.bodyweightHistory}
            nutritionEntries={data.nutritionEntries}
            completedWeek={metrics.completedWeek}
            weeklyCompletionPercent={metrics.weeklyWorkoutCompletion.percent}
            onStartWorkout={(dayId) => {
              setWorkoutDayId(dayId);
              setTab("workout");
            }}
            onOpenProgram={() => setTab("plan")}
            onOpenProgress={() => setTab("progress")}
            onOpenNutrition={() => setTab("nutrition")}
            onLogBodyweight={logBodyweight}
          />
        )}
        {hasSupabaseEnv && isReady && tab === "more" && (
          <MoreScreen
            displayName={displayName}
            email={user?.email ?? "athlete@fitfocus.app"}
            avatarUrl={avatarUrl}
            initialView={moreView}
            onViewChange={setMoreView}
            onSignOut={() => void signOut()}
          />
        )}
      </GlassPageShell>

      {isHydrated && showGreeting && entryQuote && (
        <button
          type="button"
          onClick={() => setShowGreeting(false)}
          className="fixed inset-0 z-[200] flex items-center justify-center bg-white/30 px-7 text-center backdrop-blur-[28px] backdrop-saturate-[180%] dark:bg-black/30"
          aria-label="Enter app"
        >
          <p className="text-primary max-w-[32rem] text-balance text-center text-[1.02rem] font-medium leading-snug tracking-[0.005em] sm:text-[1.1rem]">
            &ldquo;{entryQuote}&rdquo;
          </p>
        </button>
      )}
    </>
  );
}
