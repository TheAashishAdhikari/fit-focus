"use client";

import { useDeferredValue, useState } from "react";
import { Check, ChevronRight, Search, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import GlassBadge from "@/components/glass/GlassBadge";
import GlassCard from "@/components/glass/GlassCard";
import { Exercise, WorkoutDay } from "@/types/fitness";

interface PlanScreenProps {
  workoutPlan: WorkoutDay[];
}

interface ProgramTemplate {
  id: string;
  name: string;
  cadence: string;
  summary: string;
  status: "active" | "preview";
  prompt: string;
  focus: string[];
  days: WorkoutDay[];
}

interface ExerciseHit extends Exercise {
  dayId: string;
  dayName: string;
}

const PUSH_PULL_LEGS_TEMPLATE: WorkoutDay[] = [
  {
    id: "ppl-day-1",
    name: "Day 1 - Push",
    focus: "upper chest, side delts, triceps",
    exercises: [
      { id: "ppl-d1-e1", name: "Incline Barbell Press", sets: 4, reps: "6-8", targetArea: ["upper chest"] },
      { id: "ppl-d1-e2", name: "Machine Chest Press", sets: 3, reps: "8-10", targetArea: ["chest"] },
      { id: "ppl-d1-e3", name: "Cable Lateral Raise", sets: 4, reps: "12-15", targetArea: ["side delts"] },
      { id: "ppl-d1-e4", name: "Cable Fly", sets: 3, reps: "12-15", targetArea: ["upper chest"] },
      { id: "ppl-d1-e5", name: "Cable Overhead Extension", sets: 3, reps: "10-12", targetArea: ["triceps"] },
    ],
  },
  {
    id: "ppl-day-2",
    name: "Day 2 - Pull",
    focus: "lats, rhomboids, biceps",
    exercises: [
      { id: "ppl-d2-e1", name: "Weighted Pull-Up", sets: 4, reps: "6-8", targetArea: ["lats"] },
      { id: "ppl-d2-e2", name: "Chest-Supported Row", sets: 4, reps: "8-10", targetArea: ["rhomboids"] },
      { id: "ppl-d2-e3", name: "Neutral Lat Pulldown", sets: 3, reps: "10-12", targetArea: ["lats"] },
      { id: "ppl-d2-e4", name: "Face Pull", sets: 3, reps: "12-15", targetArea: ["rear delts"] },
      { id: "ppl-d2-e5", name: "EZ-Bar Curl", sets: 3, reps: "10-12", targetArea: ["biceps"] },
    ],
  },
  {
    id: "ppl-day-3",
    name: "Day 3 - Legs",
    focus: "quads, hamstrings, calves, core",
    exercises: [
      { id: "ppl-d3-e1", name: "Hack Squat", sets: 4, reps: "8-10", targetArea: ["quads"] },
      { id: "ppl-d3-e2", name: "Romanian Deadlift", sets: 3, reps: "8-10", targetArea: ["hamstrings"] },
      { id: "ppl-d3-e3", name: "Walking Lunge", sets: 3, reps: "12 each side", targetArea: ["legs"] },
      { id: "ppl-d3-e4", name: "Seated Calf Raise", sets: 4, reps: "12-15", targetArea: ["calves"] },
      { id: "ppl-d3-e5", name: "Cable Crunch", sets: 3, reps: "12-15", targetArea: ["core"] },
    ],
  },
];

const BRO_SPLIT_TEMPLATE: WorkoutDay[] = [
  {
    id: "bro-day-1",
    name: "Day 1 - Chest",
    focus: "upper chest, mid chest, triceps",
    exercises: [
      { id: "bro-d1-e1", name: "Incline Dumbbell Press", sets: 4, reps: "8-10", targetArea: ["upper chest"] },
      { id: "bro-d1-e2", name: "Machine Press", sets: 3, reps: "10-12", targetArea: ["chest"] },
      { id: "bro-d1-e3", name: "Pec Deck", sets: 3, reps: "12-15", targetArea: ["inner chest"] },
      { id: "bro-d1-e4", name: "Cable Pressdown", sets: 3, reps: "12-15", targetArea: ["triceps"] },
    ],
  },
  {
    id: "bro-day-2",
    name: "Day 2 - Back",
    focus: "lower lats, upper back, rear delts",
    exercises: [
      { id: "bro-d2-e1", name: "Straight Arm Pulldown", sets: 3, reps: "12-15", targetArea: ["lower lats"] },
      { id: "bro-d2-e2", name: "Chest-Supported Row", sets: 4, reps: "8-10", targetArea: ["upper back"] },
      { id: "bro-d2-e3", name: "Single-Arm Pulldown", sets: 3, reps: "10-12", targetArea: ["lats"] },
      { id: "bro-d2-e4", name: "Reverse Pec Deck", sets: 3, reps: "12-15", targetArea: ["rear delts"] },
    ],
  },
  {
    id: "bro-day-3",
    name: "Day 3 - Shoulders",
    focus: "side delts, rear delts, traps",
    exercises: [
      { id: "bro-d3-e1", name: "Dumbbell Lateral Raise", sets: 4, reps: "12-15", targetArea: ["side delts"] },
      { id: "bro-d3-e2", name: "Cable Y-Raise", sets: 3, reps: "12-15", targetArea: ["rear delts"] },
      { id: "bro-d3-e3", name: "Machine Shoulder Press", sets: 3, reps: "8-10", targetArea: ["shoulders"] },
      { id: "bro-d3-e4", name: "Dumbbell Shrug", sets: 3, reps: "10-12", targetArea: ["traps"] },
    ],
  },
  {
    id: "bro-day-4",
    name: "Day 4 - Arms",
    focus: "biceps, triceps, forearms",
    exercises: [
      { id: "bro-d4-e1", name: "EZ-Bar Curl", sets: 4, reps: "8-10", targetArea: ["biceps"] },
      { id: "bro-d4-e2", name: "Incline Dumbbell Curl", sets: 3, reps: "10-12", targetArea: ["biceps"] },
      { id: "bro-d4-e3", name: "Skull Crusher", sets: 3, reps: "10-12", targetArea: ["triceps"] },
      { id: "bro-d4-e4", name: "Rope Pressdown", sets: 3, reps: "12-15", targetArea: ["triceps"] },
    ],
  },
  {
    id: "bro-day-5",
    name: "Day 5 - Legs",
    focus: "quads, hamstrings, glutes, calves",
    exercises: [
      { id: "bro-d5-e1", name: "Smith Squat", sets: 4, reps: "8-10", targetArea: ["quads"] },
      { id: "bro-d5-e2", name: "Leg Press", sets: 3, reps: "10-12", targetArea: ["legs"] },
      { id: "bro-d5-e3", name: "Lying Leg Curl", sets: 3, reps: "10-12", targetArea: ["hamstrings"] },
      { id: "bro-d5-e4", name: "Standing Calf Raise", sets: 4, reps: "12-15", targetArea: ["calves"] },
    ],
  },
];

const UPPER_LOWER_TEMPLATE: WorkoutDay[] = [
  {
    id: "ul-day-1",
    name: "Day 1 - Upper A",
    focus: "upper chest, lats, side delts",
    exercises: [
      { id: "ul-d1-e1", name: "Incline Dumbbell Press", sets: 4, reps: "8-10", targetArea: ["upper chest"] },
      { id: "ul-d1-e2", name: "Close-Grip Lat Pulldown", sets: 4, reps: "8-12", targetArea: ["lats"] },
      { id: "ul-d1-e3", name: "Machine Row", sets: 3, reps: "10-12", targetArea: ["upper back"] },
      { id: "ul-d1-e4", name: "Cable Lateral Raise", sets: 3, reps: "12-15", targetArea: ["side delts"] },
    ],
  },
  {
    id: "ul-day-2",
    name: "Day 2 - Lower A",
    focus: "quads, calves, core",
    exercises: [
      { id: "ul-d2-e1", name: "Hack Squat", sets: 4, reps: "8-10", targetArea: ["quads"] },
      { id: "ul-d2-e2", name: "Leg Extension", sets: 3, reps: "12-15", targetArea: ["quads"] },
      { id: "ul-d2-e3", name: "Standing Calf Raise", sets: 4, reps: "12-15", targetArea: ["calves"] },
      { id: "ul-d2-e4", name: "Hanging Knee Raise", sets: 3, reps: "12-15", targetArea: ["core"] },
    ],
  },
  {
    id: "ul-day-3",
    name: "Day 3 - Upper B",
    focus: "mid chest, rhomboids, arms",
    exercises: [
      { id: "ul-d3-e1", name: "Machine Chest Press", sets: 4, reps: "8-10", targetArea: ["chest"] },
      { id: "ul-d3-e2", name: "Chest-Supported Row", sets: 4, reps: "8-10", targetArea: ["rhomboids"] },
      { id: "ul-d3-e3", name: "Reverse Pec Deck", sets: 3, reps: "12-15", targetArea: ["rear delts"] },
      { id: "ul-d3-e4", name: "Cable Curl", sets: 3, reps: "12-15", targetArea: ["biceps"] },
    ],
  },
  {
    id: "ul-day-4",
    name: "Day 4 - Lower B",
    focus: "hamstrings, glutes, calves",
    exercises: [
      { id: "ul-d4-e1", name: "Romanian Deadlift", sets: 4, reps: "8-10", targetArea: ["hamstrings"] },
      { id: "ul-d4-e2", name: "Bulgarian Split Squat", sets: 3, reps: "10 each side", targetArea: ["glutes"] },
      { id: "ul-d4-e3", name: "Seated Leg Curl", sets: 3, reps: "12-15", targetArea: ["hamstrings"] },
      { id: "ul-d4-e4", name: "Seated Calf Raise", sets: 4, reps: "12-15", targetArea: ["calves"] },
    ],
  },
];

function estimatedMinutes(day: WorkoutDay): number {
  const setCount = day.exercises.reduce((total, exercise) => total + exercise.sets, 0);
  return Math.max(35, Math.round(setCount * 1.55));
}

function compactTitle(name: string): string {
  return name.replace(/^Day\s+\d+\s*-\s*/i, "");
}

function titleCase(value: string): string {
  return value.replace(/\b\w/g, (character) => character.toUpperCase());
}

function buildProgramLibrary(workoutPlan: WorkoutDay[]): ProgramTemplate[] {
  const grodFocus = Array.from(
    new Set(
      workoutPlan
        .flatMap((day) => day.focus.split(","))
        .map((area) => area.trim())
        .filter(Boolean)
    )
  );

  return [
    {
      id: "grod-split",
      name: "GrOd Split",
      cadence: `${workoutPlan.length || 5}-day performance cycle`,
      summary: "Your current tracked split with back detail, upper chest, calves, and core baked into the week.",
      status: "active",
      prompt: "Show me the best back day options in this split",
      focus: grodFocus.slice(0, 4),
      days: workoutPlan,
    },
    {
      id: "push-pull-legs",
      name: "Push Pull Legs",
      cadence: "6-day rotation",
      summary: "Classic volume split when you want repeat exposure for chest, back, and legs across the week.",
      status: "preview",
      prompt: "Build me a pull day with lats, rhomboids, and biceps",
      focus: ["upper chest", "lats", "calves", "side delts"],
      days: PUSH_PULL_LEGS_TEMPLATE,
    },
    {
      id: "bro-split",
      name: "Bro Split",
      cadence: "5-day body-part week",
      summary: "Dedicated sessions for each muscle group with room for extra pump work and weak-point accessories.",
      status: "preview",
      prompt: "I want a chest day with upper chest and triceps",
      focus: ["upper chest", "lower lats", "side delts", "arms"],
      days: BRO_SPLIT_TEMPLATE,
    },
    {
      id: "upper-lower",
      name: "Upper Lower",
      cadence: "4-day repeatable block",
      summary: "Balanced strength and hypertrophy structure if you want fewer gym days without losing frequency.",
      status: "preview",
      prompt: "Show me a lower day with calves and hamstrings",
      focus: ["upper chest", "rhomboids", "hamstrings", "calves"],
      days: UPPER_LOWER_TEMPLATE,
    },
  ];
}

function flattenExercises(days: WorkoutDay[]): ExerciseHit[] {
  return days.flatMap((day) =>
    day.exercises.map((exercise) => ({
      ...exercise,
      dayId: day.id,
      dayName: day.name,
    }))
  );
}

function matchesExerciseQuery(exercise: ExerciseHit, query: string): boolean {
  if (!query) return true;
  const haystack = [
    exercise.name,
    exercise.dayName,
    exercise.reps,
    exercise.targetArea.join(" "),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(query);
}

export default function PlanScreen({ workoutPlan }: PlanScreenProps) {
  const programLibrary = buildProgramLibrary(workoutPlan);
  const [selectedProgramId, setSelectedProgramId] = useState(programLibrary[0]?.id ?? "grod-split");
  const [expandedDayId, setExpandedDayId] = useState<string | null>(workoutPlan[0]?.id ?? null);
  const [searchDraft, setSearchDraft] = useState("");
  const deferredSearchDraft = useDeferredValue(searchDraft);
  const selectedProgram = programLibrary.find((program) => program.id === selectedProgramId) ?? programLibrary[0];

  if (!selectedProgram) {
    return (
      <GlassCard className="text-secondary">
        Program previews are unavailable right now.
      </GlassCard>
    );
  }

  const visibleExpandedDayId = selectedProgram.days.some((day) => day.id === expandedDayId)
    ? expandedDayId
    : selectedProgram.days[0]?.id ?? null;
  const normalizedQuery = deferredSearchDraft.trim().toLowerCase();
  const exerciseHits = flattenExercises(selectedProgram.days);
  const matchingExercises = exerciseHits.filter((exercise) => matchesExerciseQuery(exercise, normalizedQuery));
  const visibleExercises = normalizedQuery ? matchingExercises : exerciseHits.slice(0, 6);
  const quickPrompts = [
    selectedProgram.focus[0],
    selectedProgram.focus[1],
    selectedProgram.days[0] ? compactTitle(selectedProgram.days[0].name) : undefined,
  ].filter(Boolean) as string[];

  function selectProgram(program: ProgramTemplate) {
    setSelectedProgramId(program.id);
    setExpandedDayId(program.days[0]?.id ?? null);
    setSearchDraft("");
  }

  return (
    <div className="flex flex-col gap-3.5">
      <GlassCard featured className="overflow-hidden bg-[linear-gradient(180deg,rgba(17,13,11,0.98),rgba(10,8,6,0.98))]">
        <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_100%_0%,rgba(var(--accent-rgb),0.18),transparent_58%),radial-gradient(60%_50%_at_0%_100%,rgba(255,255,255,0.04),transparent_62%)]" aria-hidden />
        <div className="relative">
          <p className="text-[0.72rem] font-semibold uppercase tracking-[0.18em] text-[var(--gold-bright)]">
            Program hub
          </p>
          <h2 className="mt-2.5 text-[1.55rem] font-semibold tracking-[-0.045em] text-white">
            Browse program types, then search the exact exercises you want.
          </h2>
          <p className="mt-1.5 max-w-[34rem] text-[0.94rem] leading-6 text-white/62">
            Keep the active GrOd split for tracking, or preview alternatives like Push Pull Legs and Bro Split before you commit.
          </p>

          <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
            <label className="flex h-12 min-w-0 flex-1 items-center gap-3 rounded-[1rem] border border-white/10 bg-black/24 px-4 text-white/72">
              <Search className="h-4.5 w-4.5 shrink-0 text-white/42" strokeWidth={2.2} />
              <input
                type="search"
                value={searchDraft}
                onChange={(event) => setSearchDraft(event.target.value)}
                placeholder="Search exercises or ask for a focus area"
                aria-label="Search exercises"
                className="min-w-0 flex-1 bg-transparent text-[0.95rem] text-white outline-none placeholder:text-white/28"
              />
            </label>
            <button
              type="button"
              onClick={() => setSearchDraft(selectedProgram.prompt)}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-[1rem] bg-[var(--gold-primary)] px-4 text-[0.92rem] font-semibold text-[var(--accent-contrast)] transition-transform active:scale-[0.985]"
            >
              <Sparkles className="h-4.5 w-4.5" strokeWidth={2.2} />
              Ask for exercises
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setSearchDraft(prompt)}
                className="rounded-full border border-white/10 bg-white/[0.045] px-3 py-1.5 text-[0.77rem] font-medium text-white/72 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]"
              >
                {titleCase(prompt)}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      <section className="space-y-2.5">
        <div className="flex items-end justify-between gap-3 px-1">
          <div>
            <h2 className="text-[1.2rem] font-semibold tracking-[-0.035em] text-white">Program types</h2>
            <p className="mt-1 text-[0.82rem] text-white/42">Choose a split to preview its structure and exercise mix.</p>
          </div>
          <span className="text-[0.78rem] font-medium uppercase tracking-[0.14em] text-white/28">
            {programLibrary.length} options
          </span>
        </div>

        {programLibrary.map((program) => {
          const selected = program.id === selectedProgram.id;

          return (
            <button
              key={program.id}
              type="button"
              onClick={() => selectProgram(program)}
              aria-pressed={selected}
              className={cn(
                "w-full rounded-[1.45rem] text-left transition-transform active:scale-[0.992]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
              )}
            >
              <GlassCard
                className={cn(
                  "overflow-hidden",
                  selected ? "border-[var(--gold-primary)]/28 bg-[rgba(39,18,23,0.96)]" : "bg-[rgba(18,14,12,0.96)]"
                )}
              >
                <div className="absolute inset-0 bg-[radial-gradient(82%_68%_at_100%_0%,rgba(var(--accent-rgb),0.12),transparent_56%)]" aria-hidden />
                <div className="relative flex items-start justify-between gap-3.5">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[1.08rem] font-semibold tracking-[-0.03em] text-white">{program.name}</h3>
                      <GlassBadge variant={program.status === "active" ? "accent" : "neutral"}>
                        {program.status === "active" ? "Current plan" : "Preview"}
                      </GlassBadge>
                    </div>
                    <p className="mt-1 text-[0.82rem] font-medium uppercase tracking-[0.16em] text-white/34">
                      {program.cadence}
                    </p>
                    <p className="mt-2.5 text-[0.92rem] leading-6 text-white/62">{program.summary}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {program.focus.slice(0, 4).map((focusArea) => (
                        <GlassBadge key={`${program.id}-${focusArea}`} variant="neutral">
                          {focusArea}
                        </GlassBadge>
                      ))}
                    </div>
                  </div>

                  <span
                    className={cn(
                      "mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border",
                      selected
                        ? "border-[var(--gold-primary)]/38 bg-[var(--gold-primary)]/16 text-[var(--gold-bright)]"
                        : "border-white/10 bg-white/[0.04] text-white/45"
                    )}
                    aria-hidden
                  >
                    {selected ? <Check className="h-5 w-5" strokeWidth={2.4} /> : <ChevronRight className="h-5 w-5" strokeWidth={2.2} />}
                  </span>
                </div>
              </GlassCard>
            </button>
          );
        })}
      </section>

      {selectedProgram.status === "preview" && (
        <GlassCard className="bg-[rgba(26,14,18,0.96)]">
          <p className="text-[0.76rem] font-semibold uppercase tracking-[0.16em] text-[var(--gold-bright)]">
            Preview mode
          </p>
          <p className="mt-2 text-[0.92rem] leading-6 text-white/64">
            Tracking still stays on your current GrOd split. Use this template to compare day structure and exercise choices before changing your real program later.
          </p>
        </GlassCard>
      )}

      <section className="space-y-2.5">
        <div className="flex items-end justify-between gap-3 px-1">
          <div>
            <h2 className="text-[1.2rem] font-semibold tracking-[-0.035em] text-white">{selectedProgram.name} week</h2>
            <p className="mt-1 text-[0.82rem] text-white/42">
              {selectedProgram.days.length} training days with a {selectedProgram.cadence.toLowerCase()} flow.
            </p>
          </div>
          <span className="text-[0.82rem] font-medium text-white/34">
            {selectedProgram.days.reduce((total, day) => total + estimatedMinutes(day), 0)} min total
          </span>
        </div>

        {selectedProgram.days.map((day) => {
          const isExpanded = visibleExpandedDayId === day.id;
          const focusAreas = day.focus.split(",").map((area) => area.trim()).filter(Boolean);

          return (
            <GlassCard key={day.id} padding="none" className="overflow-hidden bg-[rgba(16,12,10,0.96)]">
              <button
                type="button"
                className="flex min-h-[52px] w-full touch-manipulation items-start justify-between gap-3.5 p-4 text-left transition active:bg-white/[0.02]"
                onClick={() => setExpandedDayId((prev) => (prev === day.id ? null : day.id))}
                aria-expanded={isExpanded}
                aria-controls={`plan-${day.id}`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[1.02rem] font-semibold tracking-[-0.02em] text-white">{day.name}</p>
                    <GlassBadge variant="neutral">{estimatedMinutes(day)} min</GlassBadge>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {focusAreas.slice(0, 4).map((area) => (
                      <GlassBadge key={area} variant="accent">
                        {area}
                      </GlassBadge>
                    ))}
                    {focusAreas.length > 4 && <GlassBadge variant="neutral">+{focusAreas.length - 4}</GlassBadge>}
                  </div>
                </div>
                <span className="text-[1.15rem] font-light text-white/46">{isExpanded ? "−" : "+"}</span>
              </button>

              {isExpanded && (
                <div id={`plan-${day.id}`} className="space-y-2 border-t border-[color:var(--glass-border)] px-4 pb-4 pt-3.5">
                  {day.exercises.map((exercise) => (
                    <div
                      key={exercise.id}
                      className="glass-surface glass-inner-shine flex items-start justify-between gap-3 rounded-[1.15rem] border border-[color:var(--glass-border)] bg-[rgba(20,16,13,0.94)] px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="font-medium tracking-[-0.01em] text-white">{exercise.name}</p>
                        <p className="mt-0.5 text-[0.88rem] text-white/52">
                          {exercise.sets} sets × {exercise.reps}
                        </p>
                      </div>
                      <GlassBadge variant="neutral">{exercise.targetArea[0] ?? "—"}</GlassBadge>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          );
        })}
      </section>

      <section className="space-y-2.5">
        <div className="flex items-end justify-between gap-3 px-1">
          <div>
            <h2 className="text-[1.2rem] font-semibold tracking-[-0.035em] text-white">Exercise finder</h2>
            <p className="mt-1 text-[0.82rem] text-white/42">
              {normalizedQuery
                ? `${matchingExercises.length} matches for “${deferredSearchDraft.trim()}”`
                : `Start with the most useful movements inside ${selectedProgram.name}.`}
            </p>
          </div>
          {normalizedQuery && (
            <button
              type="button"
              onClick={() => setSearchDraft("")}
              className="text-[0.82rem] font-medium text-white/52 transition-colors hover:text-white"
            >
              Clear
            </button>
          )}
        </div>

        {visibleExercises.length > 0 ? (
          <div className="space-y-2">
            {visibleExercises.map((exercise) => (
              <GlassCard key={`${exercise.dayId}-${exercise.id}`} className="bg-[rgba(17,13,11,0.96)]">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-[1rem] font-semibold tracking-[-0.02em] text-white">{exercise.name}</p>
                    <p className="mt-1 text-[0.83rem] font-medium uppercase tracking-[0.15em] text-white/30">
                      {compactTitle(exercise.dayName)}
                    </p>
                    <p className="mt-3 text-[0.88rem] text-white/58">
                      {exercise.sets} sets × {exercise.reps}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <GlassBadge variant="accent">{exercise.targetArea[0] ?? "Lift"}</GlassBadge>
                    <span className="text-[0.76rem] font-medium text-white/30">In split</span>
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <GlassCard className="bg-[rgba(16,12,10,0.96)]">
            <p className="text-[0.95rem] font-medium text-white">No exercise matches yet.</p>
            <p className="mt-2 text-[0.88rem] leading-6 text-white/56">
              Try a body part like “lats”, a day like “push”, or a movement like “row”.
            </p>
          </GlassCard>
        )}
      </section>
    </div>
  );
}
