"use client";

import { useMemo, useState } from "react";
import {
  Award,
  CalendarDays,
  Check,
  ChevronRight,
  Flame,
  Footprints,
  Scale,
} from "lucide-react";
import { cn } from "@/lib/cn";
import ExerciseTypeArtwork from "@/components/screens/workout/ExerciseTypeArtwork";
import type { BodyweightEntry, NutritionEntry, WorkoutDay, WorkoutLog } from "@/types/fitness";

interface HomeDashboardScreenProps {
  displayName: string;
  workoutPlan: WorkoutDay[];
  workoutLogs: WorkoutLog[];
  bodyweightHistory: BodyweightEntry[];
  nutritionEntries: NutritionEntry[];
  completedWeek: number;
  weeklyCompletionPercent: number;
  onStartWorkout: (dayId: string) => void;
  onOpenProgram: () => void;
  onOpenProgress: () => void;
  onOpenNutrition: () => void;
  onLogBodyweight: (weight: number) => void;
}

function shortName(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return "Athlete";
  return cleaned.split(/\s+/)[0];
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FF";
  return parts.slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function dayTitle(name: string): string {
  return name.replace(/^Day\s+\d+\s*-\s*/i, "");
}

function estimatedMinutes(day: WorkoutDay): number {
  const setCount = day.exercises.reduce((total, exercise) => total + exercise.sets, 0);
  return Math.max(35, Math.round(setCount * 1.55));
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function isSameLocalDay(value: string, target: Date): boolean {
  const date = new Date(value);
  return (
    date.getFullYear() === target.getFullYear() &&
    date.getMonth() === target.getMonth() &&
    date.getDate() === target.getDate()
  );
}

function TrainingHeroArt({ name, badge }: { name: string; badge: string }) {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden>
      <ExerciseTypeArtwork name={name} badge={badge} variant="hero" className="h-full w-full" />
      <div className="absolute inset-0 bg-[radial-gradient(88%_64%_at_82%_12%,rgba(var(--accent-rgb),0.18),transparent_54%),radial-gradient(72%_72%_at_18%_20%,rgba(255,255,255,0.03),transparent_52%)]" />
      <div className="absolute left-[7%] top-[10%] h-16 w-16 rounded-full border border-white/7 bg-white/[0.02]" />
      <div className="absolute right-[12%] top-[18%] h-[12rem] w-px bg-white/[0.06]" />
      <div className="absolute inset-0 opacity-35 [background-image:linear-gradient(rgba(255,255,255,0.024)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.024)_1px,transparent_1px)] [background-size:40px_40px]" />
      <div className="absolute inset-x-0 bottom-0 h-[66%] bg-[linear-gradient(180deg,transparent_0%,rgba(6,6,8,0.22)_28%,rgba(4,4,6,0.94)_100%)]" />
    </div>
  );
}

function ProgressNode({ complete, current, rest }: { complete?: boolean; current?: boolean; rest?: boolean }) {
  return (
    <div
      className={cn(
        "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-[0.72rem]",
        complete && "border-[var(--gold-primary)] bg-[var(--gold-primary)]/18 text-[var(--gold-bright)]",
        current && !complete && "border-white/14 bg-white/[0.09] text-white",
        !complete && !current && "border-white/7 bg-[#202228] text-white/24"
      )}
    >
      {complete ? <Check className="h-4 w-4" strokeWidth={2.4} /> : rest ? <span className="text-[0.78rem]">Z</span> : null}
    </div>
  );
}

export default function HomeDashboardScreen({
  displayName,
  workoutPlan,
  workoutLogs,
  bodyweightHistory,
  nutritionEntries,
  completedWeek,
  weeklyCompletionPercent,
  onStartWorkout,
  onOpenProgram,
  onOpenProgress,
  onOpenNutrition,
  onLogBodyweight,
}: HomeDashboardScreenProps) {
  const [weightOpen, setWeightOpen] = useState(false);
  const [weightDraft, setWeightDraft] = useState("");
  const now = useMemo(() => new Date(), []);
  const activeDay = workoutPlan[Math.min(completedWeek, Math.max(workoutPlan.length - 1, 0))] ?? workoutPlan[0];
  const activeDayIndex = activeDay ? Math.max(workoutPlan.findIndex((day) => day.id === activeDay.id), 0) : 0;
  const latestWeight = bodyweightHistory[0];
  const todayLog = workoutLogs.find((log) => isSameLocalDay(log.date, now));
  const todayNutrition = nutritionEntries.find((entry) => isSameLocalDay(entry.date, now));
  const loggedCalories = (todayNutrition?.mealsCompleted ?? 0) * 520;
  const activeMinutes = activeDay ? estimatedMinutes(activeDay) : 45;
  const activeSets = activeDay?.exercises.reduce((total, exercise) => total + exercise.sets, 0) ?? 0;
  const activeHeroName = activeDay?.exercises[0]?.name ?? (activeDay ? dayTitle(activeDay.name) : "Training Day");

  function submitWeight() {
    const value = Number(weightDraft);
    if (!Number.isFinite(value) || value <= 0) return;
    onLogBodyweight(value);
    setWeightDraft("");
    setWeightOpen(false);
  }

  return (
    <div className="min-h-full bg-[#070604] pb-4 text-[#f5f7fb]">
      <header className="flex items-center justify-between gap-4 px-4 pb-5 pt-[max(1.55rem,env(safe-area-inset-top))]">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-[3.9rem] w-[3.9rem] shrink-0 items-center justify-center rounded-full bg-[#f4f6fa] text-[1.06rem] font-semibold tracking-[-0.04em] text-[#090b0f]">
            {initials(displayName)}
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-[1.55rem] font-semibold leading-none tracking-[-0.045em] text-white">
              {shortName(displayName).toUpperCase()}
            </h1>
            <p className="mt-2 text-[0.95rem] font-semibold tracking-[-0.025em] text-[#787f8b]">{formatDate(now)}</p>
          </div>
        </div>
        <div className="flex h-[3.5rem] shrink-0 items-center overflow-hidden rounded-[0.8rem] bg-[#181a1f]">
          <span className="px-4 text-[1.13rem] font-semibold tracking-[-0.035em] text-white">225 XP</span>
          <span className="flex h-full w-12 items-center justify-center bg-white/[0.035] text-white">
            <Award className="h-6 w-6" fill="currentColor" strokeWidth={1.8} />
          </span>
        </div>
      </header>

      <main className="space-y-4 px-3.5">
        <section>
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <div>
              <p className="text-[1.55rem] font-semibold tracking-[-0.045em] text-white">GrOd Split</p>
              <p className="mt-1 text-[0.78rem] font-medium uppercase tracking-[0.16em] text-[#747d89]">Performance cycle</p>
            </div>
            <button
              type="button"
              onClick={onOpenProgram}
              className="inline-flex h-10 items-center gap-1 rounded-full px-3 text-[0.88rem] font-semibold text-white/62 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]"
            >
              Program <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {activeDay && (
            <article className="relative h-[24.25rem] overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#0d1117] shadow-[0_24px_64px_rgba(0,0,0,0.38)]">
              <TrainingHeroArt name={activeHeroName} badge={`D${activeDayIndex + 1}`} />
              <div className="absolute right-4 top-4 flex h-16 w-16 flex-col items-center justify-center rounded-full border border-dashed border-white/68 bg-black/24 text-center">
                <span className="text-[1rem] font-semibold leading-none text-[var(--gold-bright)]">{activeMinutes}</span>
                <span className="mt-1 text-[0.65rem] font-semibold text-white">min</span>
              </div>
              <div className="absolute bottom-4 left-4 right-4">
                <p className="text-[0.84rem] font-semibold text-[var(--gold-bright)]">{"///"} {completedWeek === 0 ? "Ready" : "In progress"}</p>
                <div className="mt-1.5 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="max-w-[9ch] text-[2.55rem] font-semibold leading-[0.94] tracking-[-0.065em] text-white">
                      {dayTitle(activeDay.name).split("+")[0].trim()}
                    </h2>
                    <p className="mt-2 line-clamp-1 text-[0.83rem] font-medium text-white/52">
                      {activeDay.focus.split(",").slice(0, 4).join(" · ")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onStartWorkout(activeDay.id)}
                    className="inline-flex h-12 shrink-0 items-center justify-center rounded-[0.9rem] bg-[var(--gold-primary)] px-4 text-[0.95rem] font-semibold tracking-[-0.025em] text-[var(--accent-contrast)] shadow-[0_10px_30px_rgba(var(--accent-rgb),0.28)] transition-transform active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--gold-bright)]"
                  >
                    {completedWeek > 0 ? "Resume" : "Start Day 1"}
                  </button>
                </div>
              </div>
            </article>
          )}
        </section>

        <button
          type="button"
          onClick={onOpenProgram}
          className="flex w-full items-center gap-3 rounded-[1.25rem] border border-[var(--gold-primary)]/8 bg-[#18150f] px-4 py-3.5 text-left transition-transform active:scale-[0.992] focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]"
        >
          <span className="text-[1.05rem] font-semibold text-white">
            W1 <span className="sr-only">{weeklyCompletionPercent}% complete</span>
          </span>
          <span className="relative flex min-w-0 flex-1 items-center justify-between">
            <span className="absolute left-3 right-3 top-1/2 h-1 -translate-y-1/2 rounded-full bg-white/[0.055]" />
            {Array.from({ length: 7 }, (_, index) => (
              <ProgressNode
                key={index}
                complete={index < completedWeek}
                current={index === Math.min(completedWeek, 6)}
                rest={index === 2 || index === 6}
              />
            ))}
          </span>
          <ChevronRight className="h-5 w-5 shrink-0 text-white/72" />
        </button>

        <section>
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <h2 className="text-[1.55rem] font-semibold tracking-[-0.045em] text-white">Workouts</h2>
            <button type="button" onClick={onOpenProgram} className="inline-flex items-center gap-1 text-[0.92rem] font-semibold text-white/48">
              Schedule <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>
          <button
            type="button"
            onClick={todayLog ? onOpenProgress : () => activeDay && onStartWorkout(activeDay.id)}
            className="flex w-full items-center gap-3.5 overflow-hidden rounded-[1.05rem] bg-[#17191d] p-2 pr-3.5 text-left transition-transform active:scale-[0.992]"
          >
            <span className="flex h-[4.35rem] w-[4.35rem] shrink-0 items-center justify-center rounded-[0.8rem] bg-white/[0.045]">
              <CalendarDays className="h-8 w-8 text-white/45" strokeWidth={1.7} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[1rem] font-medium tracking-[-0.02em] text-white">
                {todayLog ? todayLog.dayName : "Nothing on the schedule"}
              </span>
              <span className="mt-1 block text-[0.79rem] font-medium text-white/42">
                {todayLog ? "Workout saved for today" : "Choose a training day when you are ready."}
              </span>
            </span>
            <ChevronRight className="h-5 w-5 text-white/38" />
          </button>
        </section>

        <section>
          <div className="mb-2.5 flex items-center justify-between px-0.5">
            <h2 className="text-[1.55rem] font-semibold tracking-[-0.045em] text-white">Stats</h2>
            <button type="button" onClick={onOpenProgress} className="inline-flex items-center gap-1 text-[0.92rem] font-semibold text-white/48">
              See all <ChevronRight className="h-4.5 w-4.5" />
            </button>
          </div>

          <div className="rounded-[1.05rem] bg-[#17191d] p-4">
            {!weightOpen ? (
              <button type="button" onClick={() => setWeightOpen(true)} className="flex w-full items-center justify-between gap-4 text-left">
                <span>
                  <span className="flex items-center gap-2 text-[1.12rem] font-semibold text-white">
                    <Scale className="h-5 w-5 text-white/82" />
                    {latestWeight ? `${latestWeight.weight} kg` : "No weigh-in yet"}
                  </span>
                  <span className="mt-1.5 block text-[0.82rem] font-medium text-white/40">
                    {latestWeight ? formatDate(new Date(latestWeight.date)) : "Add your first bodyweight entry"}
                  </span>
                </span>
                <span className="inline-flex items-center gap-1 text-[0.9rem] font-medium text-white/82">
                  Weigh in <ChevronRight className="h-5 w-5" />
                </span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  inputMode="decimal"
                  min="1"
                  step="0.1"
                  value={weightDraft}
                  onChange={(event) => setWeightDraft(event.target.value)}
                  placeholder="Weight in kg"
                  className="h-12 min-w-0 flex-1 rounded-[0.9rem] border border-white/8 bg-[#0d0c09] px-4 text-[0.95rem] text-white outline-none placeholder:text-white/28 focus:border-[var(--gold-primary)]"
                  autoFocus
                />
                <button type="button" onClick={submitWeight} className="h-12 rounded-[0.9rem] bg-white px-4 text-[0.9rem] font-semibold text-[#0b0d10]">
                  Save
                </button>
              </div>
            )}
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <button type="button" onClick={onOpenNutrition} className="rounded-[1.05rem] bg-[#17191d] p-3.5 text-left transition-transform active:scale-[0.99]">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border-[7px] border-[#23262c] text-[#c256ff]">
                  <Flame className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-[0.82rem] font-semibold text-white">Calories</span>
                  <span className="mt-1 block text-[1rem] font-semibold text-white">{loggedCalories} / 2536</span>
                </span>
              </div>
            </button>
            <button type="button" onClick={onOpenProgress} className="rounded-[1.05rem] bg-[#17191d] p-3.5 text-left transition-transform active:scale-[0.99]">
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border-[7px] border-[#23262c] text-[#ffaf19]">
                  <Footprints className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-[0.82rem] font-semibold text-white">Steps</span>
                  <span className="mt-1 block text-[1rem] font-semibold text-white">0 / 10k</span>
                </span>
              </div>
            </button>
          </div>
        </section>

        <p className="px-1 pb-1 text-center text-[0.68rem] font-medium uppercase tracking-[0.16em] text-white/22">
          {activeSets} sets queued · GrOd training system
        </p>
      </main>
    </div>
  );
}
