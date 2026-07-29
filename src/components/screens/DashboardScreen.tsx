"use client";

import { type Dispatch, type ReactNode, type SetStateAction, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "framer-motion";
import { GlassTextArea, GlassTextInput } from "@/components/glass/GlassInput";
import StackedBottomSheet from "@/components/glass/StackedBottomSheet";
import ExerciseTypeArtwork from "@/components/screens/workout/ExerciseTypeArtwork";
import {
  RearrangeExercisesPage,
  SwapExercisePage,
  WorkoutDetailPage,
} from "@/components/screens/workout/WorkoutDetailViews";
import { cn } from "@/lib/cn";
import { Exercise, LoggedExercise, SaveWorkoutPayload, WeakPointStatus, WorkoutDay, WorkoutLog } from "@/types/fitness";

interface DashboardScreenProps {
  todayWorkout: WorkoutDay;
  workoutPlan: WorkoutDay[];
  workoutLogs: WorkoutLog[];
  completedWeek: number;
  weeklyCompletionPercent: number;
  latestBodyweight: number | null;
  calfWeek: number;
  streak: number;
  weakStatus: WeakPointStatus[];
  onSaveWorkout: (payload: SaveWorkoutPayload) => void;
  initialDayId?: string;
}

interface SetEntry {
  reps: string;
  weight: string;
}

interface RestTimerState {
  anchorSetIndex: number;
  secondsLeft: number;
}

type SheetMode = "tip" | "training" | "weak" | "notes" | "history" | "dayHistory" | "finish" | "library" | "builder" | "demand";

interface OnDemandExercise extends Exercise {
  cue: string;
}

interface OnDemandSession {
  id: string;
  title: string;
  category: "Mobility" | "Recovery" | "Warm up" | "Favorites";
  level: "Beginner" | "Intermediate";
  minutes: number;
  series: number;
  description: string;
  exercises: OnDemandExercise[];
}

const ON_DEMAND_SESSIONS: OnDemandSession[] = [
  {
    id: "range-reset",
    title: "Range Reset",
    category: "Mobility",
    level: "Beginner",
    minutes: 8,
    series: 4,
    description: "Open the hips, shoulders, and upper back before training.",
    exercises: [
      {
        id: "range-reset-90-90",
        name: "90/90 Hip Switch",
        sets: 1,
        reps: "6 / side",
        targetArea: ["hips"],
        cue: "Stay tall through the spine and let the back hip stay heavy during the switch.",
      },
      {
        id: "range-reset-deep-squat",
        name: "Deep Squat Breathing",
        sets: 1,
        reps: "5 breaths",
        targetArea: ["ankles"],
        cue: "Hold the bottom position, exhale fully, and use the elbows to open the knees.",
      },
      {
        id: "range-reset-t-spine",
        name: "T-Spine Reach Through",
        sets: 1,
        reps: "8 / side",
        targetArea: ["upper back"],
        cue: "Keep the hips stacked so the rotation comes from the upper back instead of the low back.",
      },
      {
        id: "range-reset-lat-reach",
        name: "Hanging Lat Reach",
        sets: 1,
        reps: "30 sec",
        targetArea: ["lats"],
        cue: "Relax the ribs, reach long through the hands, and let the shoulders open gradually.",
      },
    ],
  },
  {
    id: "knee-ready",
    title: "Knee Ready",
    category: "Recovery",
    level: "Beginner",
    minutes: 6,
    series: 3,
    description: "A low-impact sequence for quads, ankles, and knee control.",
    exercises: [
      {
        id: "knee-ready-tibialis",
        name: "Tibialis Raise",
        sets: 1,
        reps: "15 reps",
        targetArea: ["shins"],
        cue: "Lift the toes hard at the top and lower slowly to wake up the front of the lower leg.",
      },
      {
        id: "knee-ready-spanish-squat",
        name: "Spanish Squat Hold",
        sets: 1,
        reps: "30 sec",
        targetArea: ["quads"],
        cue: "Sit back into the strap or band and keep even pressure through the full foot.",
      },
      {
        id: "knee-ready-step-down",
        name: "Step-Down Iso",
        sets: 1,
        reps: "6 / side",
        targetArea: ["knees"],
        cue: "Control the lowering phase and keep the knee tracking over the middle toes.",
      },
    ],
  },
  {
    id: "shoulder-primer",
    title: "Shoulder Primer",
    category: "Warm up",
    level: "Beginner",
    minutes: 10,
    series: 5,
    description: "Prepare the shoulder blades and rotator cuff for pressing.",
    exercises: [
      {
        id: "shoulder-primer-wall-slide",
        name: "Foam Roller Wall Slide",
        sets: 1,
        reps: "8 reps",
        targetArea: ["shoulders"],
        cue: "Keep the forearms heavy on the roller and reach upward without shrugging.",
      },
      {
        id: "shoulder-primer-scap-push-up",
        name: "Scap Push-Up",
        sets: 1,
        reps: "10 reps",
        targetArea: ["serratus"],
        cue: "Move only through the shoulder blades and keep the elbows softly unlocked.",
      },
      {
        id: "shoulder-primer-pull-apart",
        name: "Band Pull-Apart",
        sets: 1,
        reps: "12 reps",
        targetArea: ["rear delts"],
        cue: "Pull to the chest, pause for a beat, and finish with the shoulders down.",
      },
      {
        id: "shoulder-primer-y-raise",
        name: "Prone Y Raise",
        sets: 1,
        reps: "8 reps",
        targetArea: ["lower traps"],
        cue: "Think long arms and lift from the upper back instead of the neck.",
      },
      {
        id: "shoulder-primer-press-out",
        name: "Half-Kneeling Press-Out",
        sets: 1,
        reps: "8 / side",
        targetArea: ["rotator cuff"],
        cue: "Brace the ribs down and keep the shoulder centered as the hands move forward.",
      },
    ],
  },
  {
    id: "pump-builder",
    title: "Pump Builder",
    category: "Favorites",
    level: "Intermediate",
    minutes: 12,
    series: 6,
    description: "A saved upper-body finisher for extra chest, delt, and arm volume.",
    exercises: [
      {
        id: "pump-builder-push-up",
        name: "Incline Push-Up",
        sets: 1,
        reps: "12 reps",
        targetArea: ["chest"],
        cue: "Stay long through the torso and stop just before the shoulders roll forward.",
      },
      {
        id: "pump-builder-fly",
        name: "Cable Fly",
        sets: 1,
        reps: "15 reps",
        targetArea: ["chest"],
        cue: "Keep a soft bend in the elbow and squeeze in front of the sternum.",
      },
      {
        id: "pump-builder-lateral",
        name: "Lateral Raise",
        sets: 1,
        reps: "15 reps",
        targetArea: ["side delts"],
        cue: "Lead with the elbows and stop the set before the traps take over.",
      },
      {
        id: "pump-builder-hammer",
        name: "Rope Hammer Curl",
        sets: 1,
        reps: "12 reps",
        targetArea: ["biceps"],
        cue: "Keep the elbows quiet and spread the rope at the top of every rep.",
      },
      {
        id: "pump-builder-pressdown",
        name: "Rope Pressdown",
        sets: 1,
        reps: "12 reps",
        targetArea: ["triceps"],
        cue: "Lock the upper arm in place and finish with the rope split apart.",
      },
      {
        id: "pump-builder-hold",
        name: "Push-Up Hold",
        sets: 1,
        reps: "30 sec",
        targetArea: ["chest"],
        cue: "Own the mid-range position and keep the abs tight while you breathe steadily.",
      },
    ],
  },
];

function hasValidSet(repsValue: string, weightValue: string): boolean {
  const reps = Number(repsValue.trim());
  const weight = Number(weightValue.trim());
  return Number.isFinite(reps) && Number.isFinite(weight) && reps > 0 && weight > 0;
}

function getSuggestedNumericTarget(target: string): string {
  const match = target.match(/\d+(?:\.\d+)?/);
  return match?.[0] ?? "";
}

function formatShortDate(date: string): string {
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) return "Recent";
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
  }).format(parsed);
}

function isSameCalendarDay(value: string, comparison = new Date()): boolean {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return false;
  return date.getFullYear() === comparison.getFullYear()
    && date.getMonth() === comparison.getMonth()
    && date.getDate() === comparison.getDate();
}

function formatWeight(value: number): string {
  return Number.isInteger(value) ? `${value}` : value.toFixed(1);
}

function formatElapsedTime(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function getDayDisplayName(name: string): string {
  return name.replace(/^Day\s+\d+\s*-\s*/i, "");
}

function formatFocusAreas(focus: string, limit = 4): string {
  return focus
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, limit)
    .map((item) => item.replace(/\b\w/g, (char) => char.toUpperCase()))
    .join(" • ");
}

function formatOnDemandPreview(exercises: Exercise[], limit = 3): string {
  return exercises
    .slice(0, limit)
    .map((exercise) => exercise.name)
    .join(" • ");
}

function getEstimatedWorkoutMinutes(day: WorkoutDay): number {
  const totalSets = day.exercises.reduce((count, exercise) => count + exercise.sets, 0);
  return Math.max(35, Math.round(totalSets * 2.5));
}

function getWorkoutIntensityLabel(day: WorkoutDay): string {
  const totalSets = day.exercises.reduce((count, exercise) => count + exercise.sets, 0);
  if (totalSets >= 30) return "Advanced";
  if (totalSets >= 22) return "Intermediate";
  return "Build";
}

function getSetStageLabel(index: number, total: number): string {
  if (total <= 1) return "WRK";
  if (index === total - 1 && total > 2) return "BO";
  return "WRK";
}

function getTrainerTip(exercise: Exercise): string {
  const name = exercise.name.toLowerCase();
  if (name.includes("press")) return "Keep your shoulder blades stable, lower with control, and finish each rep without losing your pressing line.";
  if (name.includes("row") || name.includes("pulldown")) return "Lead with the elbows and keep your torso quiet. Stop the set when your shoulders begin to roll forward.";
  if (name.includes("raise") || name.includes("fly")) return "Use a smooth arc and keep tension on the target area. Reduce the load before momentum takes over.";
  if (name.includes("squat") || name.includes("leg press")) return "Brace before every rep, keep pressure through the full foot, and use the same depth throughout the set.";
  return "Use a controlled tempo and repeat the same position on every rep. End the set when your technique starts to change.";
}

function nameForSwapPattern(name: string): string {
  const normalized = name.toLowerCase();
  if (normalized.includes("row")) return "Row";
  if (normalized.includes("raise")) return "Raise";
  if (normalized.includes("fly")) return "Fly";
  if (normalized.includes("pulldown")) return "Pulldown";
  return "Press";
}

type ActionKind = "tip" | "history" | "swap" | "rearrange" | "notes" | "training" | "weak";

function ActionGlyph({ kind, className }: { kind: ActionKind; className?: string }) {
  if (kind === "tip") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <path d="M9 18h6M10 21h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M8.2 14.7A6 6 0 1 1 15.8 14.7c-.7.6-1.1 1.2-1.2 2.1H9.4c-.1-.9-.5-1.5-1.2-2.1Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "history") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M4 12a8 8 0 1 0 2.34-5.66L4 8.68" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "notes") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <path d="M7 5h10a2 2 0 0 1 2 2v10l-4-2-4 2-4-2-2 1V7a2 2 0 0 1 2-2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 9h6M9 12h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "training") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <path d="M7 4v3M17 4v3M5 9h14M6 6h12a1 1 0 0 1 1 1v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a1 1 0 0 1 1-1Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "swap") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <path d="M7 7h11l-3-3M17 17H6l3 3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (kind === "rearrange") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <path d="M8 6h11M8 12h11M8 18h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <path d="m3.5 7 1.5-2 1.5 2M3.5 17 5 19l1.5-2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M12 4 4 8l8 4 8-4-8-4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M6 10.5V15a6 6 0 0 0 12 0v-4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ChevronRight({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="m6.5 12.5 3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MenuGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M5 7h14M9 12h10M7 17h12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function RestGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M15.8 4.8a7.4 7.4 0 1 0 3.4 10.2A6.6 6.6 0 0 1 15.8 4.8Z" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17 7.2v2M18 8.2h-2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function LibraryGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M5 7.5h14M6.5 4.5h11M4.5 10.5h15v8a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5v-8Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 14.5h6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function BuilderGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <rect x="4" y="4" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
      <rect x="14" y="4" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
      <rect x="4" y="14" width="6" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
      <path d="M17 13.5v7M13.5 17h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function ActionChip({
  label,
  icon,
  active,
  onClick,
}: {
  label: string;
  icon: ActionKind;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-h-[2.55rem] min-w-max shrink-0 items-center justify-center gap-1.5 rounded-full border px-3 text-[0.84rem] font-medium tracking-[-0.02em] transition-[transform,border-color,background-color,color] duration-200 active:scale-[0.985]",
        active
          ? "border-[rgba(var(--accent-rgb),0.48)] bg-[rgba(var(--accent-rgb),0.16)] text-[var(--gold-bright)]"
          : "border-white/7 bg-white/[0.04] text-[#c6ccd5]"
      )}
    >
      <ActionGlyph kind={icon} className={cn("h-[0.9rem] w-[0.9rem] shrink-0", active ? "text-[#7fb0ff]" : "text-[#97a0ad]")} />
      <span className="truncate">{label}</span>
    </button>
  );
}

function OverviewStat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0 px-2 text-center">
      <p className="text-[1.7rem] font-semibold leading-none tracking-[-0.04em] text-white">{value}</p>
      <p className="mt-2 text-[0.82rem] font-medium tracking-[-0.01em] text-[#8a92a0]">{label}</p>
    </div>
  );
}

export default function DashboardScreen({
  todayWorkout,
  workoutPlan,
  workoutLogs,
  completedWeek,
  weeklyCompletionPercent,
  latestBodyweight,
  calfWeek,
  streak,
  weakStatus,
  onSaveWorkout,
  initialDayId,
}: DashboardScreenProps) {
  const [todayExercisesOpen, setTodayExercisesOpen] = useState(true);
  const [sheetMode, setSheetMode] = useState<SheetMode | null>(null);
  const sheetOpen = sheetMode !== null;
  const [pageMode, setPageMode] = useState<null | "overview" | "swap" | "rearrange">(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [workoutStarted, setWorkoutStarted] = useState(false);
  const [overviewDayId, setOverviewDayId] = useState(initialDayId ?? workoutPlan[0]?.id ?? "");
  const overviewTrackRef = useRef<HTMLDivElement | null>(null);
  const ignoreOverviewScrollRef = useRef(Boolean(initialDayId));
  const [savedDayIds, setSavedDayIds] = useState<string[]>([]);
  const [scheduledDayIds, setScheduledDayIds] = useState<string[]>([]);
  const [markedOffDayIds, setMarkedOffDayIds] = useState<string[]>([]);
  const [swapSelectionId, setSwapSelectionId] = useState<string | null>(null);
  const [libraryQuery, setLibraryQuery] = useState("");
  const [builderExerciseIds, setBuilderExerciseIds] = useState<string[]>([]);
  const [selectedDemandId, setSelectedDemandId] = useState<string>(ON_DEMAND_SESSIONS[0].id);

  function toDraftExercises(day: WorkoutDay, log?: WorkoutLog): LoggedExercise[] {
    if (log) return log.exercises;
    return day.exercises.map((exercise) => ({
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      setsCompleted: 0,
      repsCompleted: "",
      weightUsed: "",
      notes: "",
      completed: false,
    }));
  }

  function isExerciseLogged(exercise: LoggedExercise): boolean {
    const repsParts = exercise.repsCompleted.split("|").map((item) => item.trim());
    const weightParts = exercise.weightUsed.split("|").map((item) => item.trim());
    const total = Math.max(repsParts.length, weightParts.length);
    for (let i = 0; i < total; i += 1) {
      if (hasValidSet(repsParts[i] ?? "", weightParts[i] ?? "")) return true;
    }
    return false;
  }

  function isDayComplete(day: WorkoutDay, log?: WorkoutLog): boolean {
    if (!log) return false;
    return day.exercises.every((planned) => {
      const done = log.exercises.find((exercise) => exercise.exerciseId === planned.id);
      return done ? isExerciseLogged(done) : false;
    });
  }

  function getLoggedSetCountFromLog(log?: WorkoutLog): number {
    if (!log) return 0;
    return log.exercises.reduce((count, exercise) => count + exercise.setsCompleted, 0);
  }

  const logsByDay = useMemo(() => {
    const map = new Map<string, WorkoutLog>();
    workoutLogs.forEach((log) => {
      const existing = map.get(log.dayId);
      if (!existing || new Date(log.date).getTime() > new Date(existing.date).getTime()) {
        map.set(log.dayId, log);
      }
    });
    return map;
  }, [workoutLogs]);

  const dayCompletion = workoutPlan.map((day) => isDayComplete(day, logsByDay.get(day.id)));

  const unlockedIndex = useMemo(() => {
    let idx = 0;
    while (idx < dayCompletion.length && dayCompletion[idx]) idx += 1;
    return Math.min(idx, Math.max(dayCompletion.length - 1, 0));
  }, [dayCompletion]);

  const [activePlanDayId, setActivePlanDayId] = useState(() => {
    if (initialDayId) return initialDayId;
    if (typeof window === "undefined") return workoutPlan[0]?.id ?? "";
    const stored = window.localStorage.getItem("fit-focus-active-day");
    if (!stored) return workoutPlan[0]?.id ?? "";
    const index = workoutPlan.findIndex((d) => d.id === stored);
    if (index === -1) return workoutPlan[0]?.id ?? "";
    return index <= unlockedIndex ? stored : workoutPlan[Math.max(0, unlockedIndex)]?.id ?? workoutPlan[0]?.id ?? "";
  });
  const [dayNotes, setDayNotes] = useState("");
  const [saveToast, setSaveToast] = useState<string | null>(null);
  const [exerciseSetsById, setExerciseSetsById] = useState<Record<string, SetEntry[]>>({});
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [setDraft, setSetDraft] = useState<SetEntry>({ reps: "", weight: "" });
  const [restTimer, setRestTimer] = useState<RestTimerState | null>(null);

  const activePlanDay = useMemo(
    () => workoutPlan.find((d) => d.id === activePlanDayId) ?? workoutPlan[0],
    [activePlanDayId, workoutPlan]
  );
  const [sessionExercises, setSessionExercises] = useState<Exercise[]>(() => activePlanDay?.exercises ?? []);
  const [rearrangeDraft, setRearrangeDraft] = useState<Exercise[]>(() => activePlanDay?.exercises ?? []);
  const overviewDay = useMemo(
    () => workoutPlan.find((d) => d.id === overviewDayId) ?? activePlanDay ?? todayWorkout,
    [activePlanDay, overviewDayId, todayWorkout, workoutPlan]
  );
  const currentExercise = sessionExercises[currentExerciseIndex];
  const currentExerciseSetCount = currentExercise ? (exerciseSetsById[currentExercise.id] ?? []).length : 0;
  const canGoNext = !!activePlanDay && currentExerciseSetCount > 0 && currentExerciseIndex < sessionExercises.length - 1;
  const showActionControls = currentExerciseSetCount >= 3;

  const planTabs = useMemo(() => workoutPlan.map((d, i) => ({ id: d.id, shortLabel: `D${i + 1}` })), [workoutPlan]);
  const currentDayCompletedExercises = useMemo(() => {
    if (!activePlanDay) return 0;
    return sessionExercises.reduce((count, exercise) => {
      const sets = exerciseSetsById[exercise.id] ?? [];
      return sets.length > 0 ? count + 1 : count;
    }, 0);
  }, [activePlanDay, exerciseSetsById, sessionExercises]);
  const totalPlannedSets = useMemo(() => {
    if (!activePlanDay) return 0;
    return sessionExercises.reduce((count, exercise) => count + exercise.sets, 0);
  }, [activePlanDay, sessionExercises]);
  const currentDayLoggedSets = useMemo(() => {
    if (!activePlanDay) return 0;
    return sessionExercises.reduce((count, exercise) => count + (exerciseSetsById[exercise.id] ?? []).length, 0);
  }, [activePlanDay, exerciseSetsById, sessionExercises]);
  const currentDayProgressPercent = useMemo(() => {
    if (!activePlanDay || sessionExercises.length === 0) return 0;
    return Math.round((currentDayCompletedExercises / sessionExercises.length) * 100);
  }, [activePlanDay, currentDayCompletedExercises, sessionExercises.length]);
  const currentDaySetProgressPercent = useMemo(() => {
    if (totalPlannedSets === 0) return 0;
    return Math.round((currentDayLoggedSets / totalPlannedSets) * 100);
  }, [currentDayLoggedSets, totalPlannedSets]);
  const isWorkoutStarted = workoutStarted;
  const currentExerciseLetter = useMemo(
    () => String.fromCharCode(65 + Math.min(currentExerciseIndex, 25)),
    [currentExerciseIndex]
  );
  const activePlanDayIndex = useMemo(
    () => Math.max(0, workoutPlan.findIndex((day) => day.id === activePlanDayId)),
    [activePlanDayId, workoutPlan]
  );
  const overviewDayIndex = useMemo(
    () => Math.max(0, workoutPlan.findIndex((day) => day.id === overviewDay.id)),
    [overviewDay, workoutPlan]
  );
  const trainingDaysCircleValue = useMemo(() => {
    if (!activePlanDay || planTabs.length === 0) return "—";
    return planTabs.find((t) => t.id === activePlanDayId)?.shortLabel ?? "—";
  }, [activePlanDay, activePlanDayId, planTabs]);
  const overviewTrainingDayValue = useMemo(() => {
    if (planTabs.length === 0) return "—";
    return planTabs.find((t) => t.id === overviewDay.id)?.shortLabel ?? "—";
  }, [overviewDay.id, planTabs]);
  const weakPointSummary = useMemo(() => {
    if (weakStatus.length === 0) return "No targets";
    const done = weakStatus.filter((w) => w.complete).length;
    return `${done}/${weakStatus.length} targets on track`;
  }, [weakStatus]);
  const weakDoneCount = useMemo(() => weakStatus.filter((w) => w.complete).length, [weakStatus]);
  const weakTotalCount = weakStatus.length;
  const upcomingExercises = useMemo(() => {
    if (!activePlanDay) return [];
    return sessionExercises
      .map((exercise, index) => ({ exercise, index }))
      .filter((item) => item.index > currentExerciseIndex)
      .slice(0, 3);
  }, [activePlanDay, currentExerciseIndex, sessionExercises]);
  const overviewDayLog = useMemo(() => logsByDay.get(overviewDay.id), [logsByDay, overviewDay.id]);
  const overviewDayHistory = useMemo(
    () => workoutLogs
      .filter((log) => log.dayId === overviewDay.id)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 8),
    [overviewDay.id, workoutLogs]
  );
  const overviewDayLoggedSets = useMemo(() => {
    if (overviewDay.id === activePlanDayId) return currentDayLoggedSets;
    return getLoggedSetCountFromLog(overviewDayLog);
  }, [activePlanDayId, currentDayLoggedSets, overviewDay.id, overviewDayLog]);
  const overviewDayEstimatedMinutes = useMemo(() => getEstimatedWorkoutMinutes(overviewDay), [overviewDay]);
  const overviewDaySetCount = useMemo(
    () => overviewDay.exercises.reduce((count, exercise) => count + exercise.sets, 0),
    [overviewDay]
  );
  const overviewDayIntensity = useMemo(() => getWorkoutIntensityLabel(overviewDay), [overviewDay]);
  const overviewDayLocked = overviewDayIndex > unlockedIndex;
  const overviewDayComplete = dayCompletion[overviewDayIndex] ?? false;
  const overviewDayActionLabel = overviewDayLocked ? "Locked" : overviewDayLoggedSets > 0 ? "Resume" : "Start day";
  const completedWorkoutDays = useMemo(() => dayCompletion.filter(Boolean).length, [dayCompletion]);
  const remainingWorkoutDays = useMemo(
    () => Math.max(workoutPlan.length - completedWorkoutDays, 0),
    [completedWorkoutDays, workoutPlan.length]
  );
  const overviewSummary = useMemo(() => {
    const remaining = Math.max(workoutPlan.length - completedWeek, 0);
    if (weakTotalCount === 0) return `${completedWeek} sessions complete, ${remaining} left this cycle.`;
    return `${completedWeek} sessions complete, ${remaining} left. ${weakDoneCount} of ${weakTotalCount} focus areas are on track.`;
  }, [completedWeek, weakDoneCount, weakTotalCount, workoutPlan.length]);
  const overviewFocusAreas = useMemo(() => formatFocusAreas(overviewDay.focus), [overviewDay.focus]);
  const overviewWeekSlots = useMemo(
    () => [
      { type: "day" as const, sequence: 1, day: workoutPlan[0] },
      { type: "day" as const, sequence: 2, day: workoutPlan[1] },
      { type: "rest" as const, sequence: null, day: null },
      { type: "day" as const, sequence: 3, day: workoutPlan[2] },
      { type: "day" as const, sequence: 4, day: workoutPlan[3] },
      { type: "day" as const, sequence: 5, day: workoutPlan[4] },
      { type: "rest" as const, sequence: null, day: null },
    ],
    [workoutPlan]
  );
  const allPlanExercises = useMemo(() => {
    const seen = new Set<string>();
    return workoutPlan.flatMap((day) => day.exercises).filter((exercise) => {
      if (seen.has(exercise.id)) return false;
      seen.add(exercise.id);
      return true;
    });
  }, [workoutPlan]);
  const onDemandExercises = useMemo(() => {
    const seen = new Set<string>();
    return ON_DEMAND_SESSIONS.flatMap((session) => session.exercises).filter((exercise) => {
      if (seen.has(exercise.id)) return false;
      seen.add(exercise.id);
      return true;
    });
  }, []);
  const exerciseCatalog = useMemo(() => {
    const seen = new Set<string>();
    return [...allPlanExercises, ...onDemandExercises].filter((exercise) => {
      if (seen.has(exercise.id)) return false;
      seen.add(exercise.id);
      return true;
    });
  }, [allPlanExercises, onDemandExercises]);
  const filteredLibraryExercises = useMemo(() => {
    const query = libraryQuery.trim().toLowerCase();
    if (!query) return exerciseCatalog;
    return exerciseCatalog.filter((exercise) =>
      exercise.name.toLowerCase().includes(query)
      || exercise.targetArea.some((area) => area.toLowerCase().includes(query))
    );
  }, [exerciseCatalog, libraryQuery]);
  const selectedDemandSession = ON_DEMAND_SESSIONS.find((session) => session.id === selectedDemandId) ?? ON_DEMAND_SESSIONS[0];
  const builderExercises = exerciseCatalog.filter((exercise) => builderExerciseIds.includes(exercise.id));
  const currentExerciseHistory = useMemo(() => {
    if (!currentExercise) return [];
    return workoutLogs
      .map((log) => {
        const exercise = log.exercises.find((entry) => entry.exerciseId === currentExercise.id);
        return exercise && isExerciseLogged(exercise) ? { log, exercise } : null;
      })
      .filter((item): item is { log: WorkoutLog; exercise: LoggedExercise } => Boolean(item))
      .sort((a, b) => new Date(b.log.date).getTime() - new Date(a.log.date).getTime())
      .slice(0, 6);
  }, [currentExercise, workoutLogs]);
  const swapRecommendations = useMemo(() => {
    if (!currentExercise) return [];
    const activeIds = new Set(sessionExercises.map((exercise) => exercise.id));
    const targetAreas = new Set(currentExercise.targetArea.map((area) => area.toLowerCase()));
    const seenNames = new Set<string>([currentExercise.name.toLowerCase()]);
    const matches: Exercise[] = [];

    workoutPlan.flatMap((day) => day.exercises).forEach((exercise) => {
      const normalizedName = exercise.name.toLowerCase();
      const overlaps = exercise.targetArea.some((area) => targetAreas.has(area.toLowerCase()));
      if (!overlaps || activeIds.has(exercise.id) || seenNames.has(normalizedName)) return;
      seenNames.add(normalizedName);
      matches.push(exercise);
    });

    const primaryArea = currentExercise.targetArea[0] ?? "target muscle";
    const fallback: Exercise[] = [
      {
        id: `${currentExercise.id}-swap-machine`,
        name: `${primaryArea.replace(/\b\w/g, (char) => char.toUpperCase())} Machine Press`,
        sets: currentExercise.sets,
        reps: currentExercise.reps,
        targetArea: currentExercise.targetArea,
      },
      {
        id: `${currentExercise.id}-swap-cable`,
        name: `Single-Arm Cable ${nameForSwapPattern(currentExercise.name)}`,
        sets: currentExercise.sets,
        reps: currentExercise.reps,
        targetArea: currentExercise.targetArea,
      },
    ];

    fallback.forEach((exercise) => {
      if (!seenNames.has(exercise.name.toLowerCase())) matches.push(exercise);
    });
    return matches.slice(0, 8);
  }, [currentExercise, sessionExercises, workoutPlan]);
  const bestLoggedWeightLabel = useMemo(() => {
    const historicWeights = currentExerciseHistory.flatMap(({ exercise }) =>
      exercise.weightUsed
        .split("|")
        .map((item) => Number(item.trim()))
        .filter((value) => Number.isFinite(value) && value > 0)
    );
    const liveWeights = currentExercise
      ? (exerciseSetsById[currentExercise.id] ?? [])
          .map((entry) => Number(entry.weight.trim()))
          .filter((value) => Number.isFinite(value) && value > 0)
      : [];
    const maxWeight = Math.max(0, ...historicWeights, ...liveWeights);
    return maxWeight > 0 ? formatWeight(maxWeight) : "—";
  }, [currentExercise, currentExerciseHistory, exerciseSetsById]);
  const canSubmitDraft = useMemo(() => {
    if (!currentExercise) return false;
    return hasValidSet(setDraft.reps.trim() || getSuggestedNumericTarget(currentExercise.reps), setDraft.weight);
  }, [currentExercise, setDraft.reps, setDraft.weight]);

  const liveSetDisplay = useMemo(() => {
    if (totalPlannedSets === 0) return "0/0";
    return `${Math.min(currentDayLoggedSets + 1, totalPlannedSets)}/${totalPlannedSets}`;
  }, [currentDayLoggedSets, totalPlannedSets]);

  const restSeconds = useMemo(() => {
    if (!currentExercise) return 90;
    return currentExercise.name.toLowerCase().includes("press") ? 150 : currentExercise.sets >= 4 ? 120 : 90;
  }, [currentExercise]);

  const repeatedRepTargets = useMemo(() => {
    if (!currentExercise) return [];
    return Array.from({ length: currentExercise.sets }, () => currentExercise.reps);
  }, [currentExercise]);

  useEffect(() => {
    if (!saveToast) return;
    const timer = window.setTimeout(() => setSaveToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [saveToast]);

  useEffect(() => {
    if (!pageMode) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [pageMode]);

  useEffect(() => {
    if (!isWorkoutStarted) return;
    const main = document.querySelector("main");
    main?.scrollTo({ top: 0, behavior: "auto" });
    window.scrollTo({ top: 0, behavior: "auto" });
    const timer = window.setInterval(() => {
      setElapsedSeconds((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isWorkoutStarted]);

  useEffect(() => {
    if (!restTimer || restTimer.secondsLeft <= 0) return;
    const timer = window.setTimeout(() => {
      setRestTimer((current) =>
        current
          ? current.secondsLeft <= 1
            ? null
            : {
                ...current,
                secondsLeft: current.secondsLeft - 1,
              }
          : current
      );
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [restTimer]);

  useEffect(() => {
    if (isWorkoutStarted) return;
    const node = overviewTrackRef.current;
    if (!node) return;
    const activeCard = node.children[overviewDayIndex] as HTMLElement | undefined;
    if (!activeCard) return;
    ignoreOverviewScrollRef.current = true;
    activeCard.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
    const timer = window.setTimeout(() => {
      ignoreOverviewScrollRef.current = false;
    }, 420);
    return () => window.clearTimeout(timer);
  }, [isWorkoutStarted, overviewDayIndex]);

  useEffect(() => {
    if (isWorkoutStarted) return;
    const node = overviewTrackRef.current;
    if (!node) return;

    const handleScroll = () => {
      if (ignoreOverviewScrollRef.current) return;
      const cards = Array.from(node.children) as HTMLElement[];
      if (cards.length === 0) return;
      const center = node.scrollLeft + node.clientWidth / 2;
      let nextIndex = 0;
      let bestDistance = Number.POSITIVE_INFINITY;

      cards.forEach((card, index) => {
        const distance = Math.abs(card.offsetLeft + card.offsetWidth / 2 - center);
        if (distance < bestDistance) {
          bestDistance = distance;
          nextIndex = index;
        }
      });

      const nextDay = workoutPlan[nextIndex];
      if (nextDay && nextDay.id !== overviewDayId) {
        setOverviewDayId(nextDay.id);
      }
    };

    node.addEventListener("scroll", handleScroll, { passive: true });
    return () => node.removeEventListener("scroll", handleScroll);
  }, [isWorkoutStarted, overviewDayId, workoutPlan]);

  function loadDay(dayId: string, force = false) {
    const index = workoutPlan.findIndex((d) => d.id === dayId);
    if (index < 0 || (!force && index > unlockedIndex)) return;
    const day = workoutPlan[index];
    const latestLog = logsByDay.get(day.id);
    const log = latestLog && isSameCalendarDay(latestLog.date) ? latestLog : undefined;
    setActivePlanDayId(day.id);
    setSessionExercises(day.exercises);
    setRearrangeDraft(day.exercises);
    const nextExercises = toDraftExercises(day, log);
    const nextMap: Record<string, SetEntry[]> = {};
    nextExercises.forEach((exercise) => {
      const repsParts = exercise.repsCompleted.split("|").map((item) => item.trim()).filter(Boolean);
      const weightParts = exercise.weightUsed.split("|").map((item) => item.trim()).filter(Boolean);
      const total = Math.max(exercise.setsCompleted, repsParts.length, weightParts.length);
      const sets: SetEntry[] = [];
      for (let i = 0; i < total; i += 1) {
        const reps = repsParts[i] ?? (total === 1 ? exercise.repsCompleted.trim() : "");
        const weight = weightParts[i] ?? (total === 1 ? exercise.weightUsed.trim() : "");
        if (hasValidSet(reps, weight)) sets.push({ reps, weight });
      }
      nextMap[exercise.exerciseId] = sets;
    });
    setExerciseSetsById(nextMap);
    const firstIncomplete = day.exercises.findIndex((exercise) => (nextMap[exercise.id] ?? []).length === 0);
    setCurrentExerciseIndex(firstIncomplete >= 0 ? firstIncomplete : 0);
    setSetDraft({ reps: "", weight: "" });
    setDayNotes(log?.notes ?? "");
    setTodayExercisesOpen(true);
    setSheetMode(null);
    setRestTimer(null);
    setElapsedSeconds(0);
    setWorkoutStarted(false);
    setPageMode(null);
    setSwapSelectionId(null);
    setOverviewDayId(day.id);
    if (typeof window !== "undefined") window.localStorage.setItem("fit-focus-active-day", day.id);
  }

  function toggleDayState(dayId: string, setter: Dispatch<SetStateAction<string[]>>) {
    setter((current) => current.includes(dayId) ? current.filter((id) => id !== dayId) : [...current, dayId]);
  }

  function openRearrangePage() {
    setRearrangeDraft(sessionExercises);
    setPageMode("rearrange");
  }

  function moveRearrangeExercise(index: number, direction: -1 | 1) {
    setRearrangeDraft((current) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= current.length) return current;
      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return next;
    });
  }

  function dropRearrangeExercise(from: number, to: number) {
    setRearrangeDraft((current) => {
      if (from < 0 || to < 0 || from >= current.length || to >= current.length || from === to) return current;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  }

  function saveRearrangedExercises() {
    const currentExerciseId = currentExercise?.id;
    setSessionExercises(rearrangeDraft);
    if (currentExerciseId) {
      const nextIndex = rearrangeDraft.findIndex((exercise) => exercise.id === currentExerciseId);
      setCurrentExerciseIndex(Math.max(0, nextIndex));
    }
    setPageMode(null);
    setSaveToast("Exercise order updated for this session.");
  }

  function applyExerciseSwap() {
    if (!currentExercise || !swapSelectionId) return;
    const replacement = swapRecommendations.find((exercise) => exercise.id === swapSelectionId);
    if (!replacement) return;
    const outgoingId = currentExercise.id;
    setSessionExercises((current) => current.map((exercise, index) => index === currentExerciseIndex ? replacement : exercise));
    setExerciseSetsById((current) => {
      const next = { ...current };
      delete next[outgoingId];
      next[replacement.id] = [];
      return next;
    });
    setSetDraft({ reps: "", weight: "" });
    setRestTimer(null);
    setSwapSelectionId(null);
    setPageMode(null);
    setSaveToast(`${replacement.name} added to this session.`);
  }

  function addSetForCurrent(draft: SetEntry) {
    if (!currentExercise) return;
    const reps = draft.reps.trim() || getSuggestedNumericTarget(currentExercise.reps);
    const weight = draft.weight.trim();
    const repsNumber = Number(reps);
    const weightNumber = Number(weight);
    if (!Number.isFinite(repsNumber) || !Number.isFinite(weightNumber)) return;
    if (repsNumber <= 0 || weightNumber <= 0) return;
    setExerciseSetsById((prev) => ({
      ...prev,
      [currentExercise.id]: [...(prev[currentExercise.id] ?? []), { reps, weight }],
    }));
    setWorkoutStarted(true);
    setRestTimer({
      anchorSetIndex: activeSetRows.length,
      secondsLeft: restSeconds,
    });
    setSetDraft({ reps: "", weight: "" });
  }

  function removeSetForCurrent(setIndex: number) {
    if (!currentExercise) return;
    setExerciseSetsById((prev) => {
      const existing = prev[currentExercise.id] ?? [];
      return {
        ...prev,
        [currentExercise.id]: existing.filter((_, idx) => idx !== setIndex),
      };
    });
    setRestTimer(null);
  }

  function resetCurrentExercise() {
    if (!currentExercise) return;
    setExerciseSetsById((prev) => ({
      ...prev,
      [currentExercise.id]: [],
    }));
    setRestTimer(null);
    setSetDraft({ reps: "", weight: "" });
    setSaveToast("Current exercise reset.");
  }

  function adjustRestTimer(delta: number) {
    setRestTimer((current) =>
      current
        ? current.secondsLeft + delta <= 0
          ? null
          : {
              ...current,
              secondsLeft: current.secondsLeft + delta,
            }
        : current
    );
  }

  function handleDraftChange(field: keyof SetEntry, value: string) {
    const sanitized =
      field === "reps" ? value.replace(/\D/g, "") : value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
    setSetDraft((prev) => ({ ...prev, [field]: sanitized }));
  }

  function saveDayLog() {
    if (!activePlanDay) return;
    const normalized = sessionExercises.map((exercise) => {
      const sets = exerciseSetsById[exercise.id] ?? [];
      return {
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        setsCompleted: sets.length,
        repsCompleted: sets.map((set) => set.reps).join(" | "),
        weightUsed: sets.map((set) => set.weight).join(" | "),
        notes: "",
        completed: sets.length > 0,
      };
    });
    onSaveWorkout({
      day: { ...activePlanDay, exercises: sessionExercises },
      exercises: normalized,
      notes: dayNotes,
    });
    const finished = normalized.every(isExerciseLogged);
    if (finished) {
      const activeIndex = workoutPlan.findIndex((d) => d.id === activePlanDay.id);
      const nextIndex = Math.min(activeIndex + 1, workoutPlan.length - 1);
      if (nextIndex !== activeIndex) {
        const nextDay = workoutPlan[nextIndex];
        setSaveToast(`${activePlanDay.name} complete. ${nextDay.name} unlocked.`);
        loadDay(nextDay.id, true);
      } else {
        setSaveToast("Final day complete. Great week.");
      }
    } else {
      setSaveToast("Workout progress saved.");
    }
  }

  function discardDayWorkout() {
    if (!activePlanDay) return;
    loadDay(activePlanDay.id, true);
    setSaveToast("Workout discarded.");
  }

  function startOverviewWorkout() {
    if (!overviewDay || overviewDayLocked) return;
    loadDay(overviewDay.id, true);
    setWorkoutStarted(true);
    setPageMode(null);
  }

  function openWorkoutBuilder(seedIds = overviewDay.exercises.map((exercise) => exercise.id)) {
    setBuilderExerciseIds(seedIds);
    setSheetMode("builder");
  }

  function toggleBuilderExercise(exerciseId: string) {
    setBuilderExerciseIds((current) =>
      current.includes(exerciseId)
        ? current.filter((id) => id !== exerciseId)
        : [...current, exerciseId]
    );
  }

  function startBuilderWorkout() {
    if (builderExercises.length === 0) return;
    setActivePlanDayId(overviewDay.id);
    setOverviewDayId(overviewDay.id);
    setSessionExercises(builderExercises);
    setRearrangeDraft(builderExercises);
    setExerciseSetsById(Object.fromEntries(builderExercises.map((exercise) => [exercise.id, []])));
    setCurrentExerciseIndex(0);
    setSetDraft({ reps: "", weight: "" });
    setDayNotes("");
    setRestTimer(null);
    setElapsedSeconds(0);
    setTodayExercisesOpen(true);
    setSheetMode(null);
    setWorkoutStarted(true);
    setSaveToast(`Custom session ready with ${builderExercises.length} movements.`);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("fit-focus-active-day", overviewDay.id);
      window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    }
  }

  const activeSetRows = currentExercise ? exerciseSetsById[currentExercise.id] ?? [] : [];
  const activeInputRowIndex = currentExercise
    ? Math.min(activeSetRows.length, Math.max((currentExercise.sets ?? 1) - 1, 0))
    : 0;

  return (
    <>
      {typeof document !== "undefined" && createPortal(
        <>
          {pageMode === "overview" && (
            <WorkoutDetailPage
          day={overviewDay}
          dayIndex={overviewDayIndex}
          minutes={overviewDayEstimatedMinutes}
          saved={savedDayIds.includes(overviewDay.id)}
          scheduled={scheduledDayIds.includes(overviewDay.id)}
          markedOff={markedOffDayIds.includes(overviewDay.id)}
          locked={overviewDayLocked}
          onBack={() => setPageMode(null)}
          onSave={() => {
            toggleDayState(overviewDay.id, setSavedDayIds);
            setSaveToast(savedDayIds.includes(overviewDay.id) ? "Removed from saved workouts." : "Workout saved.");
          }}
          onSchedule={() => {
            toggleDayState(overviewDay.id, setScheduledDayIds);
            setSaveToast(scheduledDayIds.includes(overviewDay.id) ? "Workout removed from schedule." : "Workout added to your schedule.");
          }}
          onHistory={() => setSheetMode("dayHistory")}
          onMarkOff={() => {
            toggleDayState(overviewDay.id, setMarkedOffDayIds);
            setSaveToast(markedOffDayIds.includes(overviewDay.id) ? "Workout restored." : "Workout marked as a rest day.");
          }}
          onStart={startOverviewWorkout}
            />
          )}

          {pageMode === "swap" && currentExercise && (
            <SwapExercisePage
          current={currentExercise}
          recommendations={swapRecommendations}
          selectedId={swapSelectionId}
          onSelect={setSwapSelectionId}
          onBack={() => {
            setSwapSelectionId(null);
            setPageMode(null);
          }}
          onConfirm={applyExerciseSwap}
            />
          )}

          {pageMode === "rearrange" && (
            <RearrangeExercisesPage
          exercises={rearrangeDraft}
          onBack={() => setPageMode(null)}
          onMove={moveRearrangeExercise}
          onDropMove={dropRearrangeExercise}
          onSave={saveRearrangedExercises}
            />
          )}
        </>,
        document.body
      )}

      <motion.div
        className={cn(
          "relative flex flex-col gap-4 px-0 pb-4 pt-0",
          sheetOpen && "transition-transform duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]"
        )}
        initial={false}
      >
        {saveToast && (
          <div className="premium-toast fixed left-1/2 top-[max(4.4rem,env(safe-area-inset-top))] z-[120] -translate-x-1/2 rounded-full border border-[var(--gold-primary)]/12 bg-[#19160f]/96 px-4 py-2 text-[0.82rem] font-semibold tracking-[-0.01em] text-white shadow-[0_20px_48px_rgba(0,0,0,0.32)] backdrop-blur-xl">
            {saveToast}
          </div>
        )}

        {isWorkoutStarted ? (
          <>
            <section className="border-b border-white/8 px-3.5 pb-4 pt-[max(0.5rem,env(safe-area-inset-top))]">
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-4 text-white">
                  <p className="text-[1rem] font-semibold tracking-[-0.04em] text-white">{formatElapsedTime(elapsedSeconds)}</p>
                  <span className="h-7 w-px bg-white/10" aria-hidden />
                  <p className="truncate text-[1rem] font-semibold tracking-[-0.04em] text-white">Set {liveSetDisplay}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSheetMode("finish")}
                  className="inline-flex h-12 shrink-0 items-center justify-center rounded-full border border-white/14 bg-white/[0.03] px-6 text-[1rem] font-semibold tracking-[-0.03em] text-white transition-transform active:scale-[0.985]"
                >
                  End workout
                </button>
              </div>
            </section>

            <section className="overflow-hidden bg-transparent">
              <div className="px-3.5 pb-3.5 pt-2.5">
                <div className="flex items-start justify-between gap-3.5">
                  <div className="min-w-0">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[#7b8491]">
                      Session live
                    </p>
                    <h2 className="mt-1 text-[1.05rem] font-semibold leading-[1.15] tracking-[-0.03em] text-white">
                      D{activePlanDayIndex + 1} · {activePlanDay?.name ?? todayWorkout.name}
                    </h2>
                    <p className="mt-2 max-w-[24rem] text-[0.86rem] leading-[1.45] text-[#97a0ad]">
                      {activePlanDay?.focus ?? todayWorkout.focus}
                    </p>
                  </div>
                  <div className="shrink-0 rounded-[1.45rem] border border-white/8 bg-white/[0.03] px-3.5 py-2.5 text-right">
                    <p className="text-[0.68rem] font-semibold uppercase tracking-[0.14em] text-[#7b8491]">Logged</p>
                    <p className="mt-1 text-[1rem] font-semibold tracking-[-0.03em] text-white">{currentDayLoggedSets}/{totalPlannedSets}</p>
                  </div>
                </div>

                <div className="mt-3.5 flex flex-wrap items-center gap-2 text-[0.78rem] font-medium tracking-[-0.01em] text-[#b9c1cc]">
                  <span className="rounded-full border border-white/8 bg-white/[0.04] px-3 py-1.5">{trainingDaysCircleValue}</span>
                  <span className="rounded-full border border-white/6 bg-[#0f1218] px-3 py-1.5">
                    Exercise {currentExerciseIndex + 1}/{sessionExercises.length}
                  </span>
                  <span className="rounded-full bg-[rgba(var(--accent-rgb),0.13)] px-3 py-1.5 text-[var(--gold-bright)]">
                    {currentDaySetProgressPercent}% logged
                  </span>
                  <span className="rounded-full border border-white/6 bg-[#0f1218] px-3 py-1.5 text-[#cfd4db]">
                    {currentDayProgressPercent}% complete
                  </span>
                  <button
                    type="button"
                    onClick={() => setTodayExercisesOpen((value) => !value)}
                    className="rounded-full border border-white/8 bg-white/[0.04] px-3 py-1.5 text-white transition-transform active:scale-[0.985]"
                  >
                    {todayExercisesOpen ? "Collapse" : "Expand"}
                  </button>
                </div>
              </div>

            </section>
          </>
        ) : (
          <>
            <section className="border-b border-white/8 px-3.5 pb-4 pt-[max(0.5rem,env(safe-area-inset-top))]">
              <div className="flex items-center justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex shrink-0 gap-1">
                    <span className="h-6 w-2 rounded-full bg-[var(--gold-bright)]" />
                    <span className="h-6 w-2 rounded-full bg-[var(--gold-primary)]" />
                    <span className="h-6 w-2 rounded-full bg-[var(--gold-deep)]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.22em] text-[#9da5b3]">
                      GROD: SHIFT
                    </p>
                    <p className="mt-1 truncate text-[1.55rem] font-semibold tracking-[-0.05em] text-white">
                      Workout
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSheetMode("training")}
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 text-white transition-transform active:scale-[0.97]"
                  aria-label="Open training days"
                >
                  <span className="text-[0.82rem] font-semibold tracking-[-0.02em] text-white/84">Days</span>
                  <MenuGlyph className="h-4 w-4 text-white/72" />
                </button>
              </div>
            </section>

            <section className="space-y-4 px-3.5 pb-3.5 pt-4">
              <div className="rounded-[1.45rem] border border-white/7 bg-[#14161b] px-4 py-4 shadow-[0_18px_42px_rgba(0,0,0,0.22)]">
                <div className="flex items-start justify-between gap-3.5">
                  <div className="min-w-0">
                    <p className="text-[1.38rem] font-semibold leading-[1.02] tracking-[-0.04em] text-white">
                      Weekly drive
                    </p>
                    <p className="mt-1.5 max-w-[28ch] text-[0.94rem] leading-[1.45] tracking-[-0.01em] text-[#a2aab7]">
                      {completedWorkoutDays} day{completedWorkoutDays === 1 ? "" : "s"} banked, {remainingWorkoutDays} left in this split.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSheetMode("weak")}
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[0.8rem] font-medium tracking-[-0.02em] text-white/82 transition-transform active:scale-[0.98]"
                  >
                    Targets
                    <ChevronRight className="h-3.5 w-3.5 text-white/52" />
                  </button>
                </div>

                <p className="mt-2.5 max-w-[34ch] text-[0.88rem] leading-[1.45] tracking-[-0.01em] text-[#808996]">
                  {overviewSummary}
                </p>

                <div className="mt-4 flex gap-1.5">
                  {workoutPlan.map((day, index) => {
                    const isSelected = day.id === overviewDay.id;
                    const isComplete = dayCompletion[index] ?? false;
                    const isLocked = index > unlockedIndex;
                    return (
                      <button
                        key={`${day.id}-progress`}
                        type="button"
                        onClick={() => !isLocked && setOverviewDayId(day.id)}
                        disabled={isLocked}
                        className="flex-1 rounded-full transition-transform active:scale-[0.98] disabled:opacity-40"
                        aria-label={`Select ${day.name}`}
                        title={day.name}
                      >
                        <span
                          className={cn(
                            "block h-3 rounded-full transition-colors",
                            isSelected ? "bg-white" : isComplete ? "bg-white/74" : "bg-white/18"
                          )}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-3 px-1">
                  <button
                    type="button"
                    onClick={() => setOverviewDayId(workoutPlan[Math.max(0, overviewDayIndex - 1)]?.id ?? overviewDay.id)}
                    disabled={overviewDayIndex === 0}
                    className="inline-flex h-9 w-9 items-center justify-center text-white transition-transform active:scale-[0.97] disabled:opacity-30"
                    aria-label="Previous day"
                  >
                    <ChevronRight className="h-5 w-5 rotate-180 text-white/72" />
                  </button>
                  <p className="text-[1.25rem] font-semibold tracking-[-0.04em] text-white">Week 1</p>
                  <button
                    type="button"
                    onClick={() => setOverviewDayId(workoutPlan[Math.min(workoutPlan.length - 1, overviewDayIndex + 1)]?.id ?? overviewDay.id)}
                    disabled={overviewDayIndex === workoutPlan.length - 1}
                    className="inline-flex h-9 w-9 items-center justify-center text-white transition-transform active:scale-[0.97] disabled:opacity-30"
                    aria-label="Next day"
                  >
                    <ChevronRight className="h-5 w-5 text-white/72" />
                  </button>
                </div>

                <div className="grid grid-cols-7 gap-1.5">
                  {overviewWeekSlots.map((slot, index) => {
                    if (slot.type === "rest") {
                      return (
                        <div key={`rest-${index}`} className="flex flex-col items-center gap-2 px-1 py-1.5 text-center">
                          <div className="flex h-5 items-center justify-center text-white/56">
                            <RestGlyph className="h-4.5 w-4.5" />
                          </div>
                          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-[#737b88]">Rest</p>
                          <div className="h-7 w-7 rounded-full bg-white/[0.04]" aria-hidden />
                        </div>
                      );
                    }

                    const slotDay = slot.day;
                    if (!slotDay) return <div key={`empty-${index}`} />;
                    const slotDayIndex = workoutPlan.findIndex((day) => day.id === slotDay.id);
                    const slotActive = slotDay.id === overviewDay.id;
                    const slotComplete = dayCompletion[slotDayIndex] ?? false;
                    const slotLocked = slotDayIndex > unlockedIndex;

                    return (
                      <button
                        key={slotDay.id}
                        type="button"
                        onClick={() => !slotLocked && setOverviewDayId(slotDay.id)}
                        disabled={slotLocked}
                        className="flex flex-col items-center gap-2 rounded-[1rem] px-1 py-1.5 text-center transition-transform active:scale-[0.97] disabled:opacity-35"
                      >
                        <div className="flex h-5 items-center justify-center">
                          {slotActive ? (
                            <span className="h-3 w-3 rounded-full bg-white" />
                          ) : slotComplete ? (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-white/[0.14] text-white">
                              <CheckGlyph className="h-3.5 w-3.5" />
                            </span>
                          ) : (
                            <span className="h-3 w-3 rounded-full border border-white/14 bg-transparent" />
                          )}
                        </div>
                        <p className={cn("text-[0.72rem] font-semibold uppercase tracking-[0.12em]", slotActive ? "text-white" : "text-[#737b88]")}>
                          Day
                        </p>
                        <p className={cn("text-[1rem] font-semibold tracking-[-0.03em]", slotActive ? "text-white" : "text-white/72")}>
                          {slot.sequence}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                ref={overviewTrackRef}
                className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {workoutPlan.map((day, index) => {
                  const heroActive = day.id === overviewDay.id;
                  const heroLocked = index > unlockedIndex;
                  const heroTitle = getDayDisplayName(day.name);
                  const heroMovement = day.exercises[0]?.name ?? heroTitle;
                  const heroMinutes = getEstimatedWorkoutMinutes(day);
                  const heroSetCount = day.exercises.reduce((count, exercise) => count + exercise.sets, 0);
                  return (
                    <button
                      key={day.id}
                      type="button"
                      onClick={() => {
                        if (heroLocked) return;
                        setOverviewDayId(day.id);
                        setPageMode("overview");
                      }}
                      disabled={heroLocked}
                      className={cn(
                        "relative h-[29rem] min-w-[92%] snap-start overflow-hidden rounded-[2rem] border border-white/8 bg-[#0d1014] text-left shadow-[0_24px_58px_rgba(0,0,0,0.34)] transition-transform active:scale-[0.99] disabled:opacity-45",
                        heroActive ? "ring-1 ring-white/16" : "opacity-90"
                      )}
                    >
                      <ExerciseTypeArtwork name={heroMovement} badge={`Day ${index + 1}`} variant="hero" />
                      <div className="absolute left-8 top-8 right-8 flex items-center justify-between gap-3">
                        <span aria-hidden />
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/8 bg-black/18 text-white/72">
                          <ChevronRight className="h-4.5 w-4.5" />
                        </span>
                      </div>
                      <div className="absolute bottom-8 left-8 right-8">
                        <p className="max-w-[26ch] text-[0.96rem] font-medium tracking-[-0.01em] text-white/68">
                          {formatFocusAreas(day.focus)}
                        </p>
                        <div className="mt-5 flex items-center gap-3 text-[0.84rem] font-medium tracking-[-0.01em] text-white/76">
                          <span>{day.exercises.length} exercises</span>
                          <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden />
                          <span>{heroSetCount} sets</span>
                          <span className="h-1 w-1 rounded-full bg-white/30" aria-hidden />
                          <span>{heroMinutes} mins</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-[1.45rem] border border-white/7 bg-[#17191f] p-3.5 shadow-[0_18px_42px_rgba(0,0,0,0.24)]">
                <div className="flex items-center justify-between gap-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[1.32rem] font-semibold tracking-[-0.04em] text-white">
                      {getDayDisplayName(overviewDay.name)}
                    </p>
                    <p className="mt-1 text-[0.9rem] leading-[1.45] tracking-[-0.01em] text-[#9da5b3]">
                      Program • W1 / {overviewTrainingDayValue} • {overviewDayEstimatedMinutes} mins • {overviewDayIntensity}
                    </p>
                    <p className="mt-2 text-[0.88rem] leading-[1.45] tracking-[-0.01em] text-[#848d9b]">
                      {overviewFocusAreas}
                    </p>
                    <p className="mt-3 text-[0.82rem] font-medium tracking-[-0.01em] text-white/54">
                      {overviewDay.exercises.length} movements • {overviewDaySetCount} total sets
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={startOverviewWorkout}
                    disabled={overviewDayLocked}
                    className={cn(
                      "inline-flex min-h-[3.55rem] min-w-[7.75rem] shrink-0 items-center justify-center rounded-[1.15rem] px-5 text-[1rem] font-semibold tracking-[-0.03em] transition-transform active:scale-[0.985] disabled:opacity-35",
                      overviewDayLoggedSets > 0 || overviewDayComplete ? "bg-white/[0.08] text-white" : "bg-white text-[#0b0e13]"
                    )}
                  >
                    {overviewDayActionLabel}
                  </button>
                </div>
              </div>

              <div className="overflow-hidden rounded-[1.35rem] border border-white/7 bg-[#14161a] shadow-[0_18px_42px_rgba(0,0,0,0.22)]">
                <div className="grid grid-cols-3 divide-x divide-white/8 px-2 py-4">
                  <div className="text-center">
                    <p className="text-[1.9rem] font-semibold tracking-[-0.055em] text-white">{overviewDay.exercises.length}</p>
                    <p className="mt-2 text-[0.82rem] font-medium text-white/43">Exercises</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[1.9rem] font-semibold tracking-[-0.055em] text-white">{overviewDaySetCount}</p>
                    <p className="mt-2 text-[0.82rem] font-medium text-white/43">Sets</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[1.9rem] font-semibold tracking-[-0.055em] text-white">{overviewDayEstimatedMinutes}</p>
                    <p className="mt-2 text-[0.82rem] font-medium text-white/43">Minutes</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setSheetMode("library")}
                  className="flex min-h-[9.75rem] flex-col items-start justify-between rounded-[1.25rem] border border-white/6 bg-[#15171b] p-4 text-left transition-transform active:scale-[0.985]"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[0.9rem] bg-white/[0.055] text-white/72">
                    <LibraryGlyph className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-[1.05rem] font-semibold tracking-[-0.035em] text-white">Exercise library</span>
                    <span className="mt-2 block text-[0.8rem] leading-[1.35] text-white/42">Explore {exerciseCatalog.length} movements</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => openWorkoutBuilder()}
                  className="flex min-h-[9.75rem] flex-col items-start justify-between rounded-[1.25rem] border border-white/6 bg-[#15171b] p-4 text-left transition-transform active:scale-[0.985]"
                >
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-[0.9rem] bg-white/[0.055] text-white/72">
                    <BuilderGlyph className="h-6 w-6" />
                  </span>
                  <span>
                    <span className="block text-[1.05rem] font-semibold tracking-[-0.035em] text-white">Workout builder</span>
                    <span className="mt-2 block text-[0.8rem] leading-[1.35] text-white/42">Build a custom session</span>
                  </span>
                </button>
              </div>

              <section className="pt-1.5">
                <div className="flex items-end justify-between gap-4 px-1">
                  <div>
                    <h2 className="text-[1.75rem] font-semibold tracking-[-0.05em] text-white">On demand</h2>
                    <p className="mt-1 text-[0.95rem] tracking-[-0.02em] text-white/40">Quick sessions by goal</p>
                  </div>
                  <button type="button" onClick={() => setSheetMode("demand")} className="inline-flex items-center gap-1 pb-1 text-[0.86rem] font-semibold text-white/46">
                    View all
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {["Mobility", "Recovery", "Warm up", "Favorites"].map((category, index) => (
                    <button
                      key={category}
                      type="button"
                      onClick={() => {
                        const session = ON_DEMAND_SESSIONS[index] ?? ON_DEMAND_SESSIONS[0];
                        setSelectedDemandId(session.id);
                      }}
                      className={cn(
                        "shrink-0 rounded-full px-3.5 py-1.5 text-[0.85rem] font-medium tracking-[-0.02em]",
                        selectedDemandSession.category === category ? "bg-white/[0.13] text-white" : "bg-white/[0.055] text-white/64"
                      )}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {ON_DEMAND_SESSIONS.map((session) => {
                    const isSelected = session.id === selectedDemandSession.id;

                    return (
                      <button
                        key={session.id}
                        type="button"
                        onClick={() => {
                          setSelectedDemandId(session.id);
                          setSheetMode("demand");
                        }}
                        className={cn(
                          "flex w-full items-center justify-between gap-3.5 rounded-[1.15rem] border px-4 py-4 text-left transition-transform active:scale-[0.99]",
                          isSelected
                            ? "min-h-[7.75rem] border-[var(--gold-primary)]/18 bg-[#18314d]"
                            : "min-h-[6.9rem] border-white/5 bg-[#14161a]"
                        )}
                      >
                        <span className="min-w-0">
                          <span className="block text-[1.22rem] font-medium tracking-[-0.04em] text-white">{session.title}</span>
                          <span className="mt-3 block text-[0.84rem] font-medium text-white/47">
                            <span className="text-[#6ed7b0]">{session.level}</span> · {session.minutes} mins · {session.series} series
                          </span>
                          {isSelected && (
                            <span className="mt-3 block max-w-[32ch] text-[0.82rem] leading-[1.45] text-white/58">
                              {formatOnDemandPreview(session.exercises)}
                            </span>
                          )}
                        </span>
                        <ChevronRight className="h-5 w-5 shrink-0 text-white/34" />
                      </button>
                    );
                  })}
                </div>
              </section>
            </section>
          </>
        )}

        {isWorkoutStarted && currentExercise && (
          <section className="overflow-hidden bg-transparent">
            <>
              <div className="border-t border-white/6 px-4 pb-5 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[0.8rem] font-semibold uppercase tracking-[0.18em] text-[#7b8491]">
                    {currentExerciseLetter} series &gt;&gt;&gt;
                  </p>
                  <div className="flex items-center gap-2">
                    {currentExerciseIndex > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setRestTimer(null);
                          setCurrentExerciseIndex((index) => Math.max(0, index - 1));
                        }}
                        className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/8 bg-white/[0.04] text-white transition-transform active:scale-[0.97]"
                        aria-label="Previous exercise"
                      >
                        <ChevronRight className="h-4 w-4 rotate-180 text-white/78" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setRestTimer(null);
                        setCurrentExerciseIndex((index) =>
                          Math.min(Math.max(sessionExercises.length - 1, 0), index + 1)
                        );
                      }}
                      disabled={!canGoNext}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/8 bg-white/[0.04] text-white transition-transform active:scale-[0.97] disabled:opacity-35"
                      aria-label="Next exercise"
                    >
                      <ChevronRight className="h-4 w-4 text-white/78" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-start gap-4">
                  <div className="h-[5.65rem] w-[5.65rem] shrink-0">
                    <ExerciseTypeArtwork name={currentExercise.name} badge={`${currentExerciseLetter}${currentExerciseIndex + 1}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[1.7rem] font-semibold leading-[1.02] tracking-[-0.05em] text-white">
                      {currentExercise.name}
                    </h3>
                    <div className="mt-2 text-[0.98rem] font-medium tracking-[-0.01em] text-[#d7dce3]">
                      <p>
                        Reps:
                        <span className="ml-2 inline-flex flex-wrap gap-x-3 gap-y-1 font-semibold text-white/84">
                          {repeatedRepTargets.map((target, index) => (
                            <span key={`${currentExercise.id}-target-${index}`}>{target}</span>
                          ))}
                        </span>
                      </p>
                      <p className="mt-2 text-[0.92rem] text-[#9fa8b4]">
                        Focus:
                        <span className="ml-2 font-medium capitalize text-white/72">
                          {currentExercise.targetArea.slice(0, 4).join(" · ")}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  <ActionChip
                    label="Tip"
                    icon="tip"
                    active={sheetMode === "tip"}
                    onClick={() => setSheetMode((mode) => (mode === "tip" ? null : "tip"))}
                  />
                  <ActionChip
                    label="History"
                    icon="history"
                    active={sheetMode === "history"}
                    onClick={() => setSheetMode((mode) => (mode === "history" ? null : "history"))}
                  />
                  <ActionChip
                    label="Swap"
                    icon="swap"
                    active={pageMode === "swap"}
                    onClick={() => {
                      setSwapSelectionId(null);
                      setPageMode("swap");
                    }}
                  />
                  <ActionChip
                    label="Rearrange"
                    icon="rearrange"
                    active={pageMode === "rearrange"}
                    onClick={openRearrangePage}
                  />
                  <ActionChip
                    label="Notes"
                    icon="notes"
                    active={sheetMode === "notes"}
                    onClick={() => setSheetMode((mode) => (mode === "notes" ? null : "notes"))}
                  />
                </div>
              </div>

              {todayExercisesOpen && (
                <>
                  <div className="bg-[#05070a]">
                    <div className="bg-[rgba(var(--accent-rgb),0.14)] px-5 py-2 text-center text-[0.86rem] font-medium tracking-[-0.01em] text-[var(--gold-bright)]">
                      Best load logged · {bestLoggedWeightLabel}
                    </div>

                    <div className="px-4 pb-4 pt-3">
                      <div className="grid grid-cols-[4rem_4.7rem_minmax(0,1fr)_4rem_3.25rem] items-center gap-2 px-1.5 pb-2 text-[0.77rem] font-medium tracking-[-0.01em] text-[#7b8491]">
                        <span>Set</span>
                        <span>Reps</span>
                        <span>Weight</span>
                        <span>Rest</span>
                        <span className="text-right">Log</span>
                      </div>

                      <div className="space-y-1">
                        {Array.from({ length: currentExercise.sets }).map((_, index) => {
                          const logged = activeSetRows[index];
                          const isActiveRow = !logged && index === activeInputRowIndex;
                          const isFutureRow = !logged && !isActiveRow;
                          return (
                            <div key={`${currentExercise.id}-row-${index}`} className="space-y-1">
                              <div
                                className={cn(
                                  "grid grid-cols-[4rem_4.7rem_minmax(0,1fr)_4rem_3.25rem] items-center gap-2 px-1.5 py-1.5 transition-colors"
                                )}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="w-3.5 text-[0.92rem] font-medium tracking-[-0.02em] text-white/78">
                                    {index + 1}
                                  </span>
                                  <span
                                    className={cn(
                                      "inline-flex min-w-[2.45rem] items-center justify-center rounded-[0.75rem] px-2 py-1 text-[0.64rem] font-semibold uppercase tracking-[0.08em]",
                                      logged || isActiveRow
                                        ? "bg-[rgba(var(--accent-rgb),0.18)] text-[var(--gold-bright)]"
                                        : "bg-white/[0.05] text-[#97a0ad]"
                                    )}
                                  >
                                    {getSetStageLabel(index, currentExercise.sets)}
                                  </span>
                                </div>

                                {logged ? (
                                  <div className="rounded-[0.9rem] border border-white/6 bg-[#0a0c10] px-3 py-2.5 text-center text-[0.96rem] font-medium tabular-nums tracking-[-0.03em] text-white">
                                    {logged.reps}
                                  </div>
                                ) : isActiveRow ? (
                                  <GlassTextInput
                                    value={setDraft.reps}
                                    onChange={(event) => handleDraftChange("reps", event.target.value)}
                                    inputMode="numeric"
                                    placeholder={currentExercise.reps}
                                    className="min-h-[2.75rem] rounded-[0.9rem] px-3 text-center text-[0.96rem] font-medium tracking-[-0.03em]"
                                  />
                                ) : (
                                  <div className="rounded-[0.9rem] border border-white/6 bg-[#0a0c10] px-3 py-2.5 text-center text-[0.94rem] font-medium tracking-[-0.03em] text-white/42">
                                    {currentExercise.reps}
                                  </div>
                                )}

                                {logged ? (
                                  <div className="rounded-[0.9rem] border border-white/6 bg-[#0a0c10] px-3 py-2.5 text-center text-[0.96rem] font-medium tabular-nums tracking-[-0.03em] text-white">
                                    {logged.weight}
                                  </div>
                                ) : isActiveRow ? (
                                  <GlassTextInput
                                    value={setDraft.weight}
                                    onChange={(event) => handleDraftChange("weight", event.target.value)}
                                    inputMode="decimal"
                                    placeholder="Load"
                                    className="min-h-[2.75rem] rounded-[0.9rem] px-3 text-center text-[0.96rem] font-medium tracking-[-0.03em]"
                                  />
                                ) : (
                                  <div className="rounded-[0.9rem] border border-white/6 bg-[#0a0c10] px-3 py-2.5 text-center text-[0.94rem] font-medium tracking-[-0.03em] text-white/35">
                                    --
                                  </div>
                                )}

                                <div className="text-center text-[0.94rem] font-medium tabular-nums tracking-[-0.03em] text-white/74">
                                  {restSeconds}s
                                </div>

                                <button
                                  type="button"
                                  onClick={() => (logged ? removeSetForCurrent(index) : addSetForCurrent(setDraft))}
                                  disabled={isFutureRow || (!logged && !canSubmitDraft)}
                                  className={cn(
                                    "inline-flex h-[2.85rem] w-[2.85rem] items-center justify-center rounded-full border transition-[transform,border-color,background-color,opacity] duration-200 active:scale-[0.95]",
                                    logged
                                      ? "border-[rgba(var(--accent-rgb),0.5)] bg-[rgba(var(--accent-rgb),0.12)] text-[var(--gold-bright)]"
                                      : isActiveRow
                                        ? "border-white/20 bg-white/[0.02] text-white"
                                        : "border-white/[0.05] bg-transparent text-white/30",
                                    (isFutureRow || (!logged && !canSubmitDraft)) && "opacity-45"
                                  )}
                                  aria-label={
                                    logged ? `Remove logged set ${index + 1}` : `Log set ${index + 1}`
                                  }
                                >
                                  <CheckGlyph className="h-5 w-5" />
                                </button>
                              </div>

                              {logged && restTimer && index === restTimer.anchorSetIndex && (
                                <div className="grid grid-cols-[5.25rem_minmax(0,1fr)_5.25rem] items-center gap-3 rounded-[0.95rem] bg-white/[0.04] px-2 py-2.5">
                                  <button
                                    type="button"
                                    onClick={() => adjustRestTimer(-15)}
                                    className="inline-flex h-11 items-center justify-center rounded-[0.9rem] bg-white/[0.04] text-[0.94rem] font-semibold tracking-[-0.03em] text-white/92"
                                  >
                                    -15s
                                  </button>
                                  <div className="text-center text-[0.98rem] font-semibold tracking-[-0.03em] text-white">
                                    {`Rest ${restTimer.secondsLeft} sec`}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => adjustRestTimer(15)}
                                    className="inline-flex h-11 items-center justify-center rounded-[0.9rem] bg-white/[0.04] text-[0.94rem] font-semibold tracking-[-0.03em] text-white/92"
                                  >
                                    +15s
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {upcomingExercises.length > 0 && (
                    <div className="border-t border-white/6 px-4 pb-5 pt-5">
                      <div className="mt-1 space-y-0">
                        {upcomingExercises.map(({ exercise, index }) => {
                          const letter = String.fromCharCode(65 + Math.min(index, 25));
                          const loggedCount = (exerciseSetsById[exercise.id] ?? []).length;
                          return (
                            <button
                              key={exercise.id}
                              type="button"
                              onClick={() => {
                                setRestTimer(null);
                                setCurrentExerciseIndex(index);
                              }}
                              className="flex w-full items-center gap-3 border-t border-white/6 px-0 py-4 text-left transition-transform active:scale-[0.995]"
                            >
                              <div className="h-[5.65rem] w-[5.65rem] shrink-0">
                                <ExerciseTypeArtwork name={exercise.name} badge={letter} />
                              </div>
                              <div className="min-w-0 flex-1">
                                <p className="text-[0.74rem] font-semibold uppercase tracking-[0.18em] text-[#7b8491]">
                                  {letter} series
                                </p>
                                <p className="mt-1 truncate text-[1.08rem] font-semibold tracking-[-0.03em] text-white">
                                  {exercise.name}
                                </p>
                                <p className="mt-1 text-[0.87rem] font-medium tracking-[-0.01em] text-[#9ea7b4]">
                                  Reps:
                                  <span className="ml-1.5 text-white">{exercise.reps}</span>
                                  <span className="mx-2 text-white/20">·</span>
                                  Sets:
                                  <span className="ml-1.5 text-white">{exercise.sets}</span>
                                  {loggedCount > 0 && (
                                    <>
                                      <span className="mx-2 text-white/20">·</span>
                                      {loggedCount} logged
                                    </>
                                  )}
                                </p>
                              </div>
                              <ChevronRight className="h-5 w-5 shrink-0 text-white/40" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </>
              )}
            </>
          </section>
        )}
        <section className="overflow-hidden rounded-[1.7rem] border border-white/7 bg-[#121419] shadow-[0_18px_48px_rgba(0,0,0,0.22)]">
          <div className="grid grid-cols-4 divide-x divide-white/8 px-2 py-4">
            <OverviewStat label="Sessions" value={completedWeek} />
            <OverviewStat label="BW" value={latestBodyweight ?? "—"} />
            <OverviewStat label="Calves" value={calfWeek} />
            <OverviewStat label="Streak" value={streak} />
          </div>
        </section>
      </motion.div>

      {!isWorkoutStarted && !sheetOpen && !pageMode && (
        <div className="premium-dock-enter pointer-events-none fixed inset-x-0 bottom-[calc(5.7rem+env(safe-area-inset-bottom))] z-[88] flex justify-center px-4">
          <div className="pointer-events-auto touch-pan-y w-full max-w-md rounded-t-[1.45rem] border-x border-t border-white/7 bg-[#17181d]/96 px-3 pb-3 pt-3 shadow-[0_-18px_42px_rgba(0,0,0,0.28)] backdrop-blur-xl">
            <button
              type="button"
              onClick={startOverviewWorkout}
              disabled={overviewDayLocked}
              className="touch-pan-y inline-flex min-h-[4.05rem] w-full items-center justify-center rounded-[1.05rem] bg-[#f5f6f7] text-[1.05rem] font-semibold tracking-[-0.035em] text-[#090b0f] transition-transform active:scale-[0.99] disabled:opacity-35"
            >
              {overviewDayActionLabel} {overviewTrainingDayValue}
            </button>
          </div>
        </div>
      )}

      {showActionControls && isWorkoutStarted && (
        <div className="premium-dock-enter pointer-events-none fixed inset-x-0 bottom-[calc(6.4rem+env(safe-area-inset-bottom))] z-[95] flex justify-center px-4">
          <div className="pointer-events-auto touch-pan-y w-full max-w-md">
            <div className="touch-pan-y rounded-[1.9rem] border border-white/8 bg-[#17181d]/96 p-3 shadow-[0_22px_56px_rgba(0,0,0,0.34)] backdrop-blur-xl">
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={resetCurrentExercise}
                  className="touch-pan-y inline-flex min-h-[3.65rem] items-center justify-center rounded-[1.15rem] bg-white/[0.07] px-4 text-[1rem] font-semibold tracking-[-0.03em] text-white transition-transform active:scale-[0.985]"
                >
                  Reset
                </button>
                <button
                  type="button"
                  onClick={saveDayLog}
                  className="touch-pan-y inline-flex min-h-[3.65rem] items-center justify-center rounded-[1.15rem] bg-white px-4 text-[1rem] font-semibold tracking-[-0.03em] text-[#0b0e13] transition-transform active:scale-[0.985]"
                >
                  Save workout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {sheetMode && (
        <StackedBottomSheet
          open
          onClose={() => setSheetMode(null)}
          title={
            sheetMode === "finish"
              ? "Finish workout"
              : sheetMode === "training"
              ? "Training days"
              : sheetMode === "weak"
                ? "Weak point"
                : sheetMode === "tip"
                  ? "Trainer tip"
                : sheetMode === "notes"
                  ? "Add notes"
                  : sheetMode === "dayHistory"
                    ? "Workout history"
                    : sheetMode === "library"
                      ? "Exercise library"
                      : sheetMode === "builder"
                        ? "Workout builder"
                        : sheetMode === "demand"
                          ? "On demand"
                          : "Exercise history"
          }
        >
          {sheetMode === "finish" ? (
            <div className="space-y-5 pb-1">
              <div>
                <p className="text-[1.8rem] font-semibold leading-[1.04] tracking-[-0.05em] text-white">
                  Save this workout?
                </p>
                <p className="mt-2 max-w-[30ch] text-[0.94rem] leading-[1.45] tracking-[-0.01em] text-[#9aa3af]">
                  Your logged sets and notes are ready to be saved to your FitFocus history.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 rounded-[1.45rem] border border-white/7 bg-white/[0.03] p-4">
                <div className="rounded-[1rem] bg-[#0d1015] px-4 py-4 text-center">
                  <p className="text-[1.6rem] font-semibold tracking-[-0.04em] text-white">{formatElapsedTime(elapsedSeconds)}</p>
                  <p className="mt-2 text-[0.82rem] font-medium tracking-[-0.01em] text-[#8f98a5]">Total time</p>
                </div>
                <div className="rounded-[1rem] bg-[#0d1015] px-4 py-4 text-center">
                  <p className="text-[1.6rem] font-semibold tracking-[-0.04em] text-white">{currentDayLoggedSets}</p>
                  <p className="mt-2 text-[0.82rem] font-medium tracking-[-0.01em] text-[#8f98a5]">Total sets</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={discardDayWorkout}
                  className="inline-flex min-h-[3.7rem] w-full items-center justify-center rounded-[1.15rem] bg-white/[0.07] text-[1rem] font-semibold tracking-[-0.03em] text-white transition-transform active:scale-[0.985]"
                >
                  Discard workout
                </button>
                <button
                  type="button"
                  onClick={() => {
                    saveDayLog();
                    setSheetMode(null);
                  }}
                  className="inline-flex min-h-[3.7rem] w-full items-center justify-center rounded-[1.15rem] bg-white text-[1rem] font-semibold tracking-[-0.03em] text-[#0b0e13] transition-transform active:scale-[0.985]"
                >
                  Save workout
                </button>
              </div>
            </div>
          ) : sheetMode === "tip" ? (
            <div className="space-y-5 pb-1">
              <div className="rounded-[1.5rem] border border-white/7 bg-white/[0.035] px-5 py-6 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.06] text-white">
                  <ActionGlyph kind="tip" className="h-6 w-6" />
                </div>
                <p className="mt-4 text-[1.65rem] font-semibold tracking-[-0.045em] text-white">Training cue</p>
                <p className="mt-4 text-[1rem] leading-[1.5] tracking-[-0.015em] text-[#b4bac4]">
                  {currentExercise ? getTrainerTip(currentExercise) : "Move with control and keep every rep consistent."}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-[1.15rem] bg-[#0e1116] px-4 py-4">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.15em] text-white/38">Target</p>
                  <p className="mt-2 text-[0.95rem] font-semibold capitalize text-white">{currentExercise?.targetArea[0] ?? "Technique"}</p>
                </div>
                <div className="rounded-[1.15rem] bg-[#0e1116] px-4 py-4">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.15em] text-white/38">Working sets</p>
                  <p className="mt-2 text-[0.95rem] font-semibold text-white">{currentExercise?.sets ?? 0}</p>
                </div>
              </div>
              <button type="button" onClick={() => setSheetMode(null)} className="inline-flex min-h-[3.7rem] w-full items-center justify-center rounded-[1.15rem] bg-white text-[1rem] font-semibold tracking-[-0.03em] text-[#0b0e13] transition-transform active:scale-[0.985]">Got it</button>
            </div>
          ) : sheetMode === "notes" ? (
            <div className="space-y-5 pb-1">
              <div>
                <p className="text-[1.55rem] font-semibold leading-[1.08] tracking-[-0.04em] text-white">
                  {currentExercise?.name ?? activePlanDay?.name ?? "Notes"}
                </p>
                <p className="mt-2 max-w-[30ch] text-[0.92rem] leading-[1.45] tracking-[-0.01em] text-[#9aa3af]">
                  Capture a cue, load reminder, or form note for your next session.
                </p>
              </div>
              <GlassTextArea
                value={dayNotes}
                onChange={(event) => setDayNotes(event.target.value)}
                placeholder="Write session notes"
                className="min-h-[14rem] rounded-[1.55rem] !border-white/8 !bg-[#23252a] px-4 py-4 text-[1rem] leading-[1.45] !text-white placeholder:!text-white/35"
              />
              <p className="text-[0.82rem] tracking-[-0.01em] text-[#7e8895]">Notes save when you log the workout.</p>
              <button
                type="button"
                onClick={() => setSheetMode(null)}
                className="inline-flex min-h-[3.7rem] w-full items-center justify-center rounded-[1.15rem] bg-white text-[1rem] font-semibold tracking-[-0.03em] text-[#0b0e13] transition-transform active:scale-[0.985]"
              >
                Save note
              </button>
            </div>
          ) : sheetMode === "history" ? (
            currentExerciseHistory.length > 0 ? (
              <div className="space-y-4 pb-1">
                <div className="rounded-[1.45rem] border border-white/7 bg-white/[0.03] px-4 py-4">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#7b8491]">Best load</p>
                  <p className="mt-2 text-[1.8rem] font-semibold tracking-[-0.04em] text-white">{bestLoggedWeightLabel}</p>
                  <p className="mt-1 text-[0.88rem] leading-[1.45] text-[#98a1ad]">
                    Recent sets for {currentExercise?.name}.
                  </p>
                </div>

                <div className="space-y-3">
                  {currentExerciseHistory.map(({ log, exercise }) => (
                    <div key={log.id} className="rounded-[1.35rem] border border-white/7 bg-white/[0.03] px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[1rem] font-semibold tracking-[-0.03em] text-white">{formatShortDate(log.date)}</p>
                        <span className="rounded-full bg-white/[0.05] px-3 py-1 text-[0.75rem] font-medium text-[#b7bec9]">
                          {exercise.setsCompleted} sets
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div className="rounded-[1rem] bg-[#0d1015] px-3 py-3">
                          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#7b8491]">Reps</p>
                          <p className="mt-1 text-[0.96rem] font-medium tracking-[-0.02em] text-white">
                            {exercise.repsCompleted}
                          </p>
                        </div>
                        <div className="rounded-[1rem] bg-[#0d1015] px-3 py-3">
                          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.14em] text-[#7b8491]">Load</p>
                          <p className="mt-1 text-[0.96rem] font-medium tracking-[-0.02em] text-white">
                            {exercise.weightUsed}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex min-h-[19rem] flex-col items-center justify-center px-5 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/[0.04]">
                  <ActionGlyph kind="history" className="h-7 w-7 text-white/35" />
                </div>
                <p className="mt-6 text-[1.5rem] font-semibold tracking-[-0.04em] text-white">
                  No history yet
                </p>
                <p className="mt-2 max-w-[28ch] text-[0.95rem] leading-[1.45] tracking-[-0.01em] text-[#97a0ad]">
                  Log this movement once and recent sets will show here.
                </p>
              </div>
            )
          ) : sheetMode === "dayHistory" ? (
            overviewDayHistory.length > 0 ? (
              <div className="space-y-3 pb-1">
                <div className="rounded-[1.45rem] border border-white/7 bg-white/[0.03] px-4 py-4">
                  <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#7b8491]">{overviewDay.name}</p>
                  <p className="mt-2 text-[1.8rem] font-semibold tracking-[-0.04em] text-white">{overviewDayHistory.length}</p>
                  <p className="mt-1 text-[0.88rem] text-[#98a1ad]">Saved session{overviewDayHistory.length === 1 ? "" : "s"} in your FitFocus history.</p>
                </div>
                {overviewDayHistory.map((log) => {
                  const loggedSets = log.exercises.reduce((count, exercise) => count + exercise.setsCompleted, 0);
                  return (
                    <div key={log.id} className="rounded-[1.35rem] border border-white/7 bg-white/[0.03] px-4 py-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-[1rem] font-semibold tracking-[-0.03em] text-white">{formatShortDate(log.date)}</p>
                        <span className="rounded-full bg-white/[0.05] px-3 py-1 text-[0.75rem] font-medium text-[#b7bec9]">{loggedSets} sets</span>
                      </div>
                      <p className="mt-3 text-[0.86rem] leading-[1.45] text-[#98a1ad]">{log.notes || `${log.exercises.filter((exercise) => exercise.completed).length} exercises logged.`}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex min-h-[20rem] flex-col items-center justify-center px-5 text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white/[0.04]"><ActionGlyph kind="history" className="h-7 w-7 text-white/35" /></div>
                <p className="mt-6 text-[1.5rem] font-semibold tracking-[-0.04em] text-white">No sessions yet</p>
                <p className="mt-2 max-w-[28ch] text-[0.95rem] leading-[1.45] text-[#97a0ad]">Complete this workout and its history will appear here.</p>
              </div>
            )
          ) : sheetMode === "library" ? (
            <div className="space-y-4 pb-1">
              <label className="flex min-h-[3.7rem] items-center gap-3 rounded-[1.05rem] border border-white/7 bg-white/[0.04] px-4">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-white/42" aria-hidden>
                  <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
                  <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
                <input
                  value={libraryQuery}
                  onChange={(event) => setLibraryQuery(event.target.value)}
                  placeholder="Search movements or muscle groups"
                  className="min-w-0 flex-1 bg-transparent text-[0.95rem] text-white outline-none placeholder:text-white/32"
                />
              </label>

              <div className="space-y-2">
                {filteredLibraryExercises.slice(0, 18).map((exercise, index) => (
                  <button
                    key={exercise.id}
                    type="button"
                    onClick={() => {
                      const next = builderExerciseIds.includes(exercise.id)
                        ? builderExerciseIds
                        : [...builderExerciseIds, exercise.id];
                      openWorkoutBuilder(next);
                    }}
                    className="flex w-full items-center gap-3 rounded-[1.15rem] border border-white/6 bg-white/[0.025] p-3 text-left transition-transform active:scale-[0.99]"
                  >
                    <div className="h-[4.6rem] w-[4.6rem] shrink-0">
                      <ExerciseTypeArtwork name={exercise.name} badge={`L${index + 1}`} />
                    </div>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.98rem] font-semibold tracking-[-0.03em] text-white">{exercise.name}</span>
                      <span className="mt-1 block truncate text-[0.76rem] capitalize text-white/42">{exercise.targetArea.join(" + ")}</span>
                    </span>
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/9 bg-white/[0.035] text-xl text-white/62">+</span>
                  </button>
                ))}
              </div>
            </div>
          ) : sheetMode === "builder" ? (
            <div className="space-y-4 pb-1">
              <div className="rounded-[1.35rem] border border-white/7 bg-white/[0.03] px-4 py-4">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-white/40">Custom session</p>
                <div className="mt-2 flex items-end justify-between gap-3">
                  <p className="text-[1.8rem] font-semibold tracking-[-0.05em] text-white">{builderExerciseIds.length}</p>
                  <p className="pb-1 text-[0.82rem] text-white/44">movements selected</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {exerciseCatalog.slice(0, 16).map((exercise) => {
                  const selected = builderExerciseIds.includes(exercise.id);
                  return (
                    <button
                      key={exercise.id}
                      type="button"
                      onClick={() => toggleBuilderExercise(exercise.id)}
                      className={cn(
                        "min-h-[5.5rem] rounded-[1.05rem] border p-3 text-left transition-colors",
                        selected ? "border-[var(--gold-primary)]/50 bg-[var(--gold-primary)]/12" : "border-white/7 bg-white/[0.025]"
                      )}
                    >
                      <span className="line-clamp-2 text-[0.9rem] font-semibold leading-[1.15] tracking-[-0.025em] text-white">{exercise.name}</span>
                      <span className={cn("mt-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full text-[0.7rem]", selected ? "bg-[var(--gold-primary)] text-[var(--accent-contrast)]" : "border border-white/12 text-white/40")}>{selected ? "✓" : "+"}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={startBuilderWorkout}
                disabled={builderExerciseIds.length === 0}
                className="inline-flex min-h-[3.9rem] w-full items-center justify-center rounded-[1.1rem] bg-white text-[1rem] font-semibold tracking-[-0.03em] text-[#090b0f] transition-transform active:scale-[0.99] disabled:opacity-35"
              >
                Start custom workout
              </button>
            </div>
          ) : sheetMode === "demand" ? (
            <div className="space-y-4 pb-1">
              <div className="rounded-[1.55rem] border border-[var(--gold-primary)]/16 bg-[radial-gradient(80%_80%_at_100%_0%,rgba(var(--accent-rgb),0.18),transparent_68%)] px-5 py-6">
                <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[var(--gold-bright)]">{selectedDemandSession.category}</p>
                <h3 className="mt-3 text-[2rem] font-semibold leading-[0.95] tracking-[-0.055em] text-white">{selectedDemandSession.title}</h3>
                <p className="mt-4 max-w-[30ch] text-[0.93rem] leading-[1.5] text-white/56">{selectedDemandSession.description}</p>
                <div className="mt-5 flex gap-2 text-[0.78rem] font-medium text-white/68">
                  <span className="rounded-full bg-white/[0.06] px-3 py-1.5">{selectedDemandSession.minutes} mins</span>
                  <span className="rounded-full bg-white/[0.06] px-3 py-1.5">{selectedDemandSession.series} series</span>
                  <span className="rounded-full bg-white/[0.06] px-3 py-1.5">{selectedDemandSession.level}</span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {ON_DEMAND_SESSIONS.map((session) => (
                  <button
                    key={session.id}
                    type="button"
                    onClick={() => setSelectedDemandId(session.id)}
                    className={cn(
                      "min-h-[4.6rem] rounded-[1rem] border px-2 text-[0.78rem] font-semibold leading-[1.15]",
                      session.id === selectedDemandSession.id ? "border-[var(--gold-primary)]/50 bg-[var(--gold-primary)]/12 text-[var(--gold-bright)]" : "border-white/7 bg-white/[0.025] text-white/52"
                    )}
                  >
                    {session.title}
                  </button>
                ))}
              </div>

              <div className="rounded-[1.45rem] border border-white/7 bg-white/[0.03] p-4">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#7b8491]">Session flow</p>
                    <p className="mt-2 text-[1.05rem] font-semibold tracking-[-0.03em] text-white">
                      {selectedDemandSession.exercises.length} exercises to open up and reset
                    </p>
                  </div>
                  <span className="rounded-full bg-white/[0.05] px-3 py-1 text-[0.74rem] font-medium text-[#b7bec9]">
                    {selectedDemandSession.category}
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {selectedDemandSession.exercises.map((exercise, index) => (
                    <div key={exercise.id} className="rounded-[1.15rem] bg-[#0d1015] px-4 py-4">
                      <div className="flex items-start gap-3">
                        <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[0.8rem] font-semibold text-white/78">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-3">
                            <p className="text-[0.97rem] font-semibold tracking-[-0.02em] text-white">{exercise.name}</p>
                            <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[0.72rem] font-medium text-[#b7bec9]">
                              {exercise.targetArea[0]}
                            </span>
                          </div>
                          <p className="mt-2 text-[0.82rem] font-medium uppercase tracking-[0.12em] text-white/34">
                            {exercise.reps}
                          </p>
                          <p className="mt-2 text-[0.86rem] leading-[1.45] text-[#98a1ad]">
                            {exercise.cue}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => openWorkoutBuilder(selectedDemandSession.exercises.map((exercise) => exercise.id))}
                className="inline-flex min-h-[3.9rem] w-full items-center justify-center rounded-[1.1rem] bg-white text-[1rem] font-semibold tracking-[-0.03em] text-[#090b0f] transition-transform active:scale-[0.99]"
              >
                Open in workout builder
              </button>
            </div>
          ) : sheetMode === "training" ? (
            <div id="dashboard-training-days-sheet" className="space-y-4 pb-1">
              <div className="rounded-[1.45rem] border border-white/7 bg-white/[0.03] px-4 py-4">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#7b8491]">This week</p>
                <p className="mt-2 text-[1.8rem] font-semibold tracking-[-0.04em] text-white">{weeklyCompletionPercent}%</p>
                <p className="mt-1 text-[0.88rem] leading-[1.45] text-[#98a1ad]">
                  {activePlanDay ? `${trainingDaysCircleValue} · ${activePlanDay.name}` : "Choose a training day."}
                </p>
              </div>

              <div className="rounded-[1.35rem] border border-white/7 bg-white/[0.03] p-2">
                <div
                  role="tablist"
                  aria-label="Training days"
                  className="flex gap-2 overflow-x-auto [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {planTabs.map((tab) => {
                    const selected = activePlanDayId === tab.id;
                    const tabIndex = workoutPlan.findIndex((day) => day.id === tab.id);
                    const locked = tabIndex > unlockedIndex;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={selected}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => loadDay(tab.id)}
                        disabled={locked}
                        className={cn(
                          "inline-flex h-10 min-w-[3.25rem] shrink-0 items-center justify-center rounded-full border px-3 text-[0.8rem] font-semibold tracking-[-0.02em] transition-transform active:scale-[0.98]",
                          selected
                            ? "border-[rgba(var(--accent-rgb),0.42)] bg-[rgba(var(--accent-rgb),0.14)] text-[var(--gold-bright)]"
                            : "border-white/8 bg-white/[0.03] text-[#b4bdc9]",
                          locked && "opacity-40"
                        )}
                      >
                        {tab.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              {activePlanDay && (
                <div className="rounded-[1.35rem] border border-white/7 bg-white/[0.03] px-4 py-4">
                  <h3 className="text-[1.15rem] font-semibold tracking-[-0.03em] text-white">{activePlanDay.name}</h3>
                  <p className="mt-1 text-[0.9rem] leading-[1.45] text-[#98a1ad]">{activePlanDay.focus}</p>
                  <div className="mt-4 space-y-2.5">
                    {activePlanDay.exercises.map((exercise, index) => (
                      <div key={exercise.id} className="flex items-baseline justify-between gap-3 rounded-[1rem] bg-[#0e1116] px-3 py-3">
                        <div className="min-w-0">
                          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#7b8491]">
                            {String.fromCharCode(65 + Math.min(index, 25))} series
                          </p>
                          <p className="mt-1 truncate text-[0.98rem] font-medium tracking-[-0.02em] text-white">
                            {exercise.name}
                          </p>
                        </div>
                        <p className="shrink-0 text-[0.82rem] font-medium tracking-[-0.01em] text-[#9ea7b4]">
                          {exercise.sets} × {exercise.reps}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div id="dashboard-weak-point-sheet" className="space-y-4 pb-1">
              <div className="rounded-[1.45rem] border border-white/7 bg-white/[0.03] px-4 py-4">
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.16em] text-[#7b8491]">Weak point work</p>
                <p className="mt-2 text-[1.8rem] font-semibold tracking-[-0.04em] text-white">
                  {weakDoneCount}
                  <span className="text-[1.05rem] text-[#7b8491]">/{weakTotalCount}</span>
                </p>
                <p className="mt-1 text-[0.88rem] leading-[1.45] text-[#98a1ad]">{weakPointSummary}</p>
              </div>

              {weakStatus.length > 0 ? (
                <div className="space-y-3">
                  {weakStatus.map((item) => {
                    const pct =
                      item.targetWeeklyHits <= 0
                        ? 0
                        : Math.min(100, (item.currentWeeklyHits / item.targetWeeklyHits) * 100);
                    return (
                      <div key={item.id} className="rounded-[1.35rem] border border-white/7 bg-white/[0.03] px-4 py-4">
                        <div className="flex items-baseline justify-between gap-3">
                          <div>
                            <p className="text-[1rem] font-medium capitalize tracking-[-0.02em] text-white">
                              {item.name}
                            </p>
                            <p className="mt-1 text-[0.82rem] text-[#98a1ad]">
                              {item.currentWeeklyHits} of {item.targetWeeklyHits} hits
                            </p>
                          </div>
                          <span
                            className={cn(
                              "rounded-full px-3 py-1 text-[0.75rem] font-semibold tracking-[-0.01em]",
                              item.complete
                                ? "bg-[rgba(51,209,127,0.15)] text-[#7bdbab]"
                                : "bg-white/[0.05] text-[#b4bdc9]"
                            )}
                          >
                            {Math.round(pct)}%
                          </span>
                        </div>
                        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                          <div
                            className="h-full rounded-full bg-[#33d17f] transition-[width] duration-500 ease-out"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-[1.35rem] border border-white/7 bg-white/[0.03] px-4 py-6 text-[0.92rem] leading-[1.45] text-[#98a1ad]">
                  No weak-point targets configured yet.
                </div>
              )}
            </div>
          )}
        </StackedBottomSheet>
      )}
    </>
  );
}
