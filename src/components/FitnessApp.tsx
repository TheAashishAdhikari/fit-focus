"use client";

import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { previewWorkoutPlan } from "@/data/preview";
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
import { usePreviewAppData } from "@/hooks/usePreviewAppData";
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

const LOCAL_MODE_FLAG = "fit-focus-local-mode-enabled-v1";
const LOCAL_MODE_STORAGE_KEY = "fit-focus-local-state-v1";
const LOCAL_MODE_SCOPE = "local-athlete";
const LOCAL_MODE_NAME = "Local Athlete";
const LOCAL_MODE_ENABLED = "enabled";
const LOCAL_MODE_DISABLED = "disabled";

function isLocalDevHost(hostname: string) {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1" || hostname === "[::1]";
}

export default function FitnessApp() {
  const [tab, setTab] = useState<Tab>("workout");
  const [workoutDayId, setWorkoutDayId] = useState<string | undefined>(undefined);
  const [moreView, setMoreView] = useState<MoreView>("menu");
  const [entryQuote, setEntryQuote] = useState("");
  const [showGreeting, setShowGreeting] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [localModeEnabled, setLocalModeEnabled] = useState(false);
  const [allowLocalhostBypass, setAllowLocalhostBypass] = useState(false);
  const [hostResolved, setHostResolved] = useState(false);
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
  const {
    state: localData,
    saveWorkout: saveLocalWorkout,
    logBodyweight: logLocalBodyweight,
    saveProgressEntry: saveLocalProgressEntry,
    saveNutritionEntry: saveLocalNutritionEntry,
    removeNutritionEntry: removeLocalNutritionEntry,
    removeBodyweightEntry: removeLocalBodyweightEntry,
    removeProgressEntry: removeLocalProgressEntry,
  } = usePreviewAppData(LOCAL_MODE_STORAGE_KEY);

  const isLocalMode = localModeEnabled && (!hasSupabaseEnv || allowLocalhostBypass);
  const isCloudReady = !authLoading && Boolean(user);
  const isReady = isLocalMode || isCloudReady;
  const headerTitle = tab === "plan" ? "Program" : "Progress";
  const displayName = isLocalMode ? LOCAL_MODE_NAME : getDisplayName(user);
  const avatarUrl = isLocalMode ? null : getAvatarUrl(user);
  const userStorageScope = isLocalMode ? LOCAL_MODE_SCOPE : user?.id ?? "anonymous";
  const activePrimaryTab: PrimaryTab = tab === "plan" || tab === "progress" ? "dashboard" : tab;
  const activeWorkoutPlan = isLocalMode ? previewWorkoutPlan : data.workoutPlan;
  const activeWorkoutLogs = isLocalMode ? localData.workoutLogs : data.workoutLogs;
  const activeProgressEntries = isLocalMode ? localData.progressEntries : data.progressEntries;
  const activeBodyweightEntries = isLocalMode ? localData.bodyweightEntries : data.bodyweightEntries;
  const activeNutritionEntries = isLocalMode ? localData.nutritionEntries : data.nutritionEntries;
  const activeTodayWorkout = isLocalMode ? getTodayWorkout(activeWorkoutPlan) : metrics.todayWorkout;
  const activeCompletedWeek = isLocalMode ? getCompletedThisWeek(activeWorkoutLogs) : metrics.completedWeek;
  const activeWeeklyWorkoutCompletion = isLocalMode
    ? getWeeklyWorkoutCompletion(activeWorkoutLogs, activeWorkoutPlan.length)
    : metrics.weeklyWorkoutCompletion;
  const activeCalfWeek = isLocalMode ? getCalfSessionsThisWeek(activeWorkoutLogs) : metrics.calfWeek;
  const activeStreak = isLocalMode ? getConsistencyStreak(activeWorkoutLogs) : metrics.streak;
  const activeLatestBodyweight = isLocalMode ? getLatestBodyweightEntry(activeBodyweightEntries) : metrics.latestBodyweight;
  const activeBodyweightHistory = isLocalMode ? getBodyweightHistory(activeBodyweightEntries) : metrics.bodyweightHistory;
  const activeWeakStatus = isLocalMode ? getWeakPointStatus(activeWorkoutPlan, activeWorkoutLogs) : metrics.weakStatus;
  const handleSaveWorkout = isLocalMode ? saveLocalWorkout : saveWorkout;
  const handleLogBodyweight = isLocalMode ? logLocalBodyweight : logBodyweight;
  const handleSaveProgressEntry = isLocalMode ? saveLocalProgressEntry : saveProgressEntry;
  const handleSaveNutritionEntry = isLocalMode ? saveLocalNutritionEntry : saveNutritionEntry;
  const handleRemoveNutritionEntry = isLocalMode ? removeLocalNutritionEntry : removeNutritionEntry;
  const handleRemoveBodyweightEntry = isLocalMode ? removeLocalBodyweightEntry : removeBodyweightEntry;
  const handleRemoveProgressEntry = isLocalMode ? removeLocalProgressEntry : removeProgressEntry;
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
    if (typeof window === "undefined") return;
    const localhostBypass = isLocalDevHost(window.location.hostname);
    let nextLocalModeEnabled = false;

    if (localhostBypass) {
      const storedPreference = window.localStorage.getItem(LOCAL_MODE_FLAG);
      if (storedPreference === null) {
        window.localStorage.setItem(LOCAL_MODE_FLAG, LOCAL_MODE_ENABLED);
      }
      nextLocalModeEnabled = window.localStorage.getItem(LOCAL_MODE_FLAG) === LOCAL_MODE_ENABLED;
    } else if (hasSupabaseEnv) {
      window.localStorage.removeItem(LOCAL_MODE_FLAG);
    } else {
      nextLocalModeEnabled = window.localStorage.getItem(LOCAL_MODE_FLAG) === LOCAL_MODE_ENABLED;
    }

    const frame = window.requestAnimationFrame(() => {
      setAllowLocalhostBypass((current) => (current === localhostBypass ? current : localhostBypass));
      setHostResolved(true);
      setLocalModeEnabled((current) => (current === nextLocalModeEnabled ? current : nextLocalModeEnabled));
    });

    return () => window.cancelAnimationFrame(frame);
  }, [hasSupabaseEnv]);

  useEffect(() => {
    if (!userStorageScope || userStorageScope === "anonymous") {
      const frame = window.requestAnimationFrame(() => {
        setEntryQuote("");
        setShowGreeting(false);
        setIsHydrated(true);
      });
      return () => window.cancelAnimationFrame(frame);
    }

    const now = Date.now();
    const intervalMs = 60 * 60 * 1000; // 1 hour
    const lastShownKey = `fit-focus-greeting-last-shown:${userStorageScope}`;
    const cachedQuoteKey = `fit-focus-greeting-quote:${userStorageScope}`;
    const lastShownRaw = window.localStorage.getItem(lastShownKey);
    const cachedQuote = window.localStorage.getItem(cachedQuoteKey);
    const lastShown = lastShownRaw ? Number(lastShownRaw) : 0;
    const shouldShowGreeting = !Number.isFinite(lastShown) || now - lastShown >= intervalMs;
    const nextQuote = shouldShowGreeting ? getRandomStoicQuote() : (cachedQuote ?? "");

    if (shouldShowGreeting) {
      window.localStorage.setItem(lastShownKey, String(now));
      window.localStorage.setItem(cachedQuoteKey, nextQuote);
    }

    const frame = window.requestAnimationFrame(() => {
      setEntryQuote(nextQuote);
      setShowGreeting(shouldShowGreeting);
      setIsHydrated(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [userStorageScope]);

  function runViewTransition(update: () => void) {
    if (typeof document === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      return;
    }

    const transitionDocument = document as Document & {
      startViewTransition?: (callback: () => void) => unknown;
    };

    if (!transitionDocument.startViewTransition) {
      update();
      return;
    }

    transitionDocument.startViewTransition(() => {
      flushSync(update);
    });
  }

  function enterLocalMode() {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LOCAL_MODE_FLAG, LOCAL_MODE_ENABLED);
    }
    runViewTransition(() => {
      setLocalModeEnabled(true);
      setWorkoutDayId(undefined);
      setMoreView("menu");
      setTab("workout");
    });
  }

  function exitLocalMode() {
    if (typeof window !== "undefined") {
      if (allowLocalhostBypass) {
        window.localStorage.setItem(LOCAL_MODE_FLAG, LOCAL_MODE_DISABLED);
      } else {
        window.localStorage.removeItem(LOCAL_MODE_FLAG);
      }
    }
    runViewTransition(() => {
      setLocalModeEnabled(false);
      setWorkoutDayId(undefined);
      setMoreView("menu");
      setTab("workout");
    });
  }

  function changeTab(nextTab: Tab) {
    runViewTransition(() => {
      if (nextTab !== "more") setMoreView("menu");
      setTab(nextTab);
    });
  }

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
            onBack={tab === "plan" ? () => changeTab("dashboard") : undefined}
            onToggleTheme={toggleTheme}
            onSignOut={isReady ? () => void (isLocalMode ? exitLocalMode() : signOut()) : undefined}
          />
        ) : null}
        bottomNav={isReady && !(tab === "more" && moreView !== "menu") ? (
          <GlassTabBar
            activeTab={activePrimaryTab}
            onChange={changeTab}
          />
        ) : null}
      >
        {!hasSupabaseEnv && !isLocalMode && (
          <AuthScreen
            onGoogleSignIn={signInWithGoogle}
            hasSupabaseEnv={hasSupabaseEnv}
            configError={syncError ?? "Set Supabase env vars to continue."}
            onEnterLocalMode={enterLocalMode}
            allowLocalMode={allowLocalhostBypass}
          />
        )}
        {hasSupabaseEnv && !isReady && hostResolved && (
          <AuthScreen
            onGoogleSignIn={signInWithGoogle}
            hasSupabaseEnv={hasSupabaseEnv}
            configError={syncError}
            onEnterLocalMode={allowLocalhostBypass ? enterLocalMode : undefined}
            allowLocalMode={allowLocalhostBypass}
          />
        )}
        {hasSupabaseEnv && isCloudReady && dataLoading && (
          <div className="text-secondary rounded-[1.2rem] border border-[color:var(--glass-border)] p-4 text-[0.88rem]">
            Syncing your data...
          </div>
        )}
        {isReady && tab === "workout" && (
          <DashboardScreen
            todayWorkout={activeTodayWorkout}
            workoutPlan={activeWorkoutPlan}
            workoutLogs={activeWorkoutLogs}
            completedWeek={activeCompletedWeek}
            weeklyCompletionPercent={activeWeeklyWorkoutCompletion.percent}
            latestBodyweight={activeLatestBodyweight}
            calfWeek={activeCalfWeek}
            streak={activeStreak}
            weakStatus={activeWeakStatus}
            onSaveWorkout={handleSaveWorkout}
            initialDayId={workoutDayId}
          />
        )}
        {isReady && tab === "plan" && <PlanScreen workoutPlan={activeWorkoutPlan} />}
        {isReady && tab === "progress" && (
          <ProgressScreen
            bodyweightHistory={activeBodyweightHistory}
            strengthHistory={activeProgressEntries}
            completedWeek={activeCompletedWeek}
            calfWeek={activeCalfWeek}
            streak={activeStreak}
            weeklyCompletionPercent={activeWeeklyWorkoutCompletion.percent}
            onLogBodyweight={handleLogBodyweight}
            onSaveStrength={handleSaveProgressEntry}
            onRemoveBodyweight={handleRemoveBodyweightEntry}
            onRemoveStrength={handleRemoveProgressEntry}
          />
        )}
        {isReady && tab === "nutrition" && (
          <NutritionScreen
            entries={activeNutritionEntries}
            onSave={handleSaveNutritionEntry}
            onRemoveEntry={handleRemoveNutritionEntry}
            displayName={displayName}
            storageScope={userStorageScope}
          />
        )}
        {isReady && tab === "dashboard" && (
          <HomeDashboardScreen
            displayName={displayName}
            workoutPlan={activeWorkoutPlan}
            workoutLogs={activeWorkoutLogs}
            bodyweightHistory={activeBodyweightHistory}
            nutritionEntries={activeNutritionEntries}
            completedWeek={activeCompletedWeek}
            weeklyCompletionPercent={activeWeeklyWorkoutCompletion.percent}
            onStartWorkout={(dayId) => {
              runViewTransition(() => {
                setWorkoutDayId(dayId);
                setTab("workout");
              });
            }}
            onOpenProgram={() => changeTab("plan")}
            onOpenProgress={() => changeTab("progress")}
            onOpenNutrition={() => changeTab("nutrition")}
            onLogBodyweight={handleLogBodyweight}
          />
        )}
        {isReady && tab === "more" && (
          <MoreScreen
            key={userStorageScope}
            displayName={displayName}
            email={isLocalMode ? "" : user?.email ?? ""}
            avatarUrl={avatarUrl}
            initialView={moreView}
            onViewChange={setMoreView}
            onSignOut={() => void (isLocalMode ? exitLocalMode() : signOut())}
            storageScope={userStorageScope}
          />
        )}
      </GlassPageShell>

      {isReady && isHydrated && showGreeting && entryQuote && (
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
