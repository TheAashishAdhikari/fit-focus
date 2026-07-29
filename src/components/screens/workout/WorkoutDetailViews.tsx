"use client";

import { useMemo, useState } from "react";
import ExerciseTypeArtwork from "@/components/screens/workout/ExerciseTypeArtwork";
import { cn } from "@/lib/cn";
import type { Exercise, WorkoutDay } from "@/types/fitness";

function Arrow({ direction = "right", className }: { direction?: "left" | "right" | "up" | "down"; className?: string }) {
  const rotation = direction === "left" ? "rotate-180" : direction === "up" ? "-rotate-90" : direction === "down" ? "rotate-90" : "";
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn(rotation, className)} aria-hidden>
      <path d="m9 6 6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="m6.5 12.5 3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Bookmark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M7 4.5h10a1.5 1.5 0 0 1 1.5 1.5v14L12 16l-6.5 4V6A1.5 1.5 0 0 1 7 4.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function Calendar({ clock = false, className }: { clock?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M7 3.5v3M17 3.5v3M4.5 9h15M6 5.5h12a1.5 1.5 0 0 1 1.5 1.5v11A1.5 1.5 0 0 1 18 19.5H6A1.5 1.5 0 0 1 4.5 18V7A1.5 1.5 0 0 1 6 5.5Z" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
      {clock ? <path d="M14.5 13.5v2l1.5 1" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /> : <path d="M8 12h2M8 15h2" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />}
    </svg>
  );
}

function History({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <path d="M12 7v5l3 2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 12a8 8 0 1 0 2.3-5.7L4 8.7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DragHandle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      {[7, 12, 17].flatMap((y) => [8, 16].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.45" />))}
    </svg>
  );
}

function PageHeader({ title, onBack }: { title?: string; onBack: () => void }) {
  return (
    <div className="flex min-h-[5.5rem] items-center gap-4 px-5 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <button type="button" onClick={onBack} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white active:bg-white/[0.06]" aria-label="Back">
        <Arrow direction="left" className="h-6 w-6" />
      </button>
      {title && <h1 className="text-[1.7rem] font-semibold tracking-[-0.045em] text-white">{title}</h1>}
    </div>
  );
}

function DetailAction({ label, active, icon, onClick }: { label: string; active?: boolean; icon: "save" | "schedule" | "history" | "off"; onClick: () => void }) {
  const glyph = icon === "save" ? <Bookmark className="h-6 w-6" /> : icon === "schedule" ? <Calendar className="h-6 w-6" /> : icon === "history" ? <History className="h-6 w-6" /> : <Check className="h-6 w-6" />;
  return (
    <button type="button" onClick={onClick} className="flex min-w-0 flex-col items-center gap-2 text-center text-white transition-transform active:scale-95">
      <span className={cn("inline-flex h-12 w-12 items-center justify-center rounded-full border", active ? "border-[var(--gold-primary)]/60 bg-[var(--gold-primary)]/16 text-[var(--gold-bright)]" : "border-white/9 bg-white/[0.035] text-white")}>{glyph}</span>
      <span className="text-[0.74rem] font-medium tracking-[-0.02em] text-white/78">{label}</span>
    </button>
  );
}

function equipmentForDay(day: WorkoutDay): string[] {
  const text = day.exercises.map((exercise) => exercise.name.toLowerCase()).join(" ");
  const result: string[] = [];
  if (text.includes("dumbbell") || text.includes("raise")) result.push("Dumbbells");
  if (text.includes("cable") || text.includes("pulldown")) result.push("Cable stack");
  if (text.includes("smith")) result.push("Smith machine");
  if (text.includes("press") || text.includes("row") || text.includes("fly")) result.push("Bench");
  return result.length > 0 ? result.slice(0, 4) : ["Training mat"];
}

export function WorkoutDetailPage({
  day,
  dayIndex,
  minutes,
  saved,
  scheduled,
  markedOff,
  locked,
  onBack,
  onSave,
  onSchedule,
  onHistory,
  onMarkOff,
  onStart,
}: {
  day: WorkoutDay;
  dayIndex: number;
  minutes: number;
  saved: boolean;
  scheduled: boolean;
  markedOff: boolean;
  locked: boolean;
  onBack: () => void;
  onSave: () => void;
  onSchedule: () => void;
  onHistory: () => void;
  onMarkOff: () => void;
  onStart: () => void;
}) {
  const totalSets = day.exercises.reduce((sum, exercise) => sum + exercise.sets, 0);
  const focus = day.focus.split(",").map((item) => item.trim()).filter(Boolean).slice(0, 4);
  const equipment = equipmentForDay(day);

  return (
    <div className="fixed inset-0 z-[140] bg-[#050608] text-white">
      <div className="mx-auto flex h-full w-full max-w-md flex-col overflow-hidden bg-[#050608]">
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-5">
          <PageHeader onBack={onBack} />
          <div className="px-4">
            <div className="relative h-[31rem] overflow-hidden rounded-[2rem] border border-white/9">
              <ExerciseTypeArtwork name={day.exercises[0]?.name ?? day.name} badge={`D${dayIndex + 1}`} variant="large" />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.03)_28%,rgba(0,0,0,0.84)_100%)]" />
              <div className="absolute bottom-7 left-6 right-6">
                <p className="text-[0.9rem] font-semibold text-[var(--gold-bright)]">{totalSets >= 24 ? "High volume" : "Focused build"}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {focus.map((item) => <span key={item} className="rounded-full bg-black/38 px-3 py-1.5 text-[0.76rem] font-medium capitalize text-white/82">{item}</span>)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 px-1 py-7">
              <DetailAction label={saved ? "Saved" : "Save"} active={saved} icon="save" onClick={onSave} />
              <DetailAction label={scheduled ? "Scheduled" : "Schedule"} active={scheduled} icon="schedule" onClick={onSchedule} />
              <DetailAction label="History" icon="history" onClick={onHistory} />
              <DetailAction label={markedOff ? "Marked off" : "Mark off"} active={markedOff} icon="off" onClick={onMarkOff} />
            </div>

            <section className="border-t border-white/8 pt-7">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-[1.55rem] font-semibold tracking-[-0.045em]">Workout overview</h2>
                <span className="rounded-full bg-white/[0.045] px-3 py-1.5 text-[0.72rem] font-semibold uppercase tracking-[0.14em] text-white/48">GrOd plan</span>
              </div>
              <div className="mt-6 grid grid-cols-3 divide-x divide-white/9">
                {[[day.exercises.length, "Exercises"], [totalSets, "Sets"], [minutes, "Minutes"]].map(([value, label]) => (
                  <div key={label} className="text-center">
                    <p className="text-[1.8rem] font-semibold tracking-[-0.05em]">{value}</p>
                    <p className="mt-2 text-[0.78rem] text-white/45">{label}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mt-8">
              {day.exercises.map((exercise, index) => {
                const letter = String.fromCharCode(65 + Math.min(index, 25));
                return (
                  <div key={exercise.id} className="border-t border-white/8 py-5 first:border-t-0">
                    <p className="mb-3 text-[0.74rem] font-semibold uppercase tracking-[0.17em] text-white/50">{letter} series</p>
                    <div className="flex items-center gap-4">
                      <div className="h-[6rem] w-[6rem] shrink-0"><ExerciseTypeArtwork name={exercise.name} badge={letter} /></div>
                      <div className="min-w-0 flex-1">
                        <h3 className="line-clamp-2 text-[1.12rem] font-semibold leading-[1.14] tracking-[-0.035em]">{exercise.name}</h3>
                        <p className="mt-2 text-[0.9rem] font-medium text-white/78">Reps: <span className="ml-1 text-white">{Array.from({ length: Math.min(exercise.sets, 4) }, () => exercise.reps).join("  ")}</span></p>
                        <p className="mt-1 text-[0.8rem] capitalize text-white/40">{exercise.targetArea.join(" + ")}</p>
                      </div>
                      <span className="text-xl text-white/58">...</span>
                    </div>
                  </div>
                );
              })}
            </section>

            <section className="border-t border-white/8 py-7">
              <h2 className="text-[1.35rem] font-semibold tracking-[-0.04em]">Equipment list ({equipment.length})</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {equipment.map((item) => <span key={item} className="rounded-full border border-white/9 bg-white/[0.035] px-4 py-2 text-[0.82rem] font-medium text-white/72">{item}</span>)}
              </div>
            </section>
          </div>
        </div>

        <div className="shrink-0 border-t border-white/8 bg-[#15171b] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          <button type="button" onClick={onStart} disabled={locked || markedOff} className="inline-flex min-h-[4.25rem] w-full items-center justify-center rounded-[1.15rem] bg-[#f4f6f8] text-[1.1rem] font-semibold tracking-[-0.035em] text-[#080a0d] transition-transform active:scale-[0.99] disabled:opacity-35">
            {locked ? "Workout locked" : markedOff ? "Rest day selected" : "Start workout"}
          </button>
        </div>
      </div>
    </div>
  );
}

export function SwapExercisePage({
  current,
  recommendations,
  selectedId,
  onSelect,
  onBack,
  onConfirm,
}: {
  current: Exercise;
  recommendations: Exercise[];
  selectedId: string | null;
  onSelect: (exerciseId: string) => void;
  onBack: () => void;
  onConfirm: () => void;
}) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return normalized ? recommendations.filter((exercise) => exercise.name.toLowerCase().includes(normalized) || exercise.targetArea.some((area) => area.includes(normalized))) : recommendations;
  }, [query, recommendations]);

  return (
    <div className="fixed inset-0 z-[145] bg-[#050608] text-white">
      <div className="mx-auto flex h-full w-full max-w-md flex-col overflow-hidden">
        <PageHeader title="Swap exercise" onBack={onBack} />
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8">
          <div className="mx-auto mt-5 h-[18rem] max-w-[18rem]"><ExerciseTypeArtwork name={current.name} badge="Current" variant="large" /></div>
          <h2 className="mt-5 text-center text-[1.35rem] font-semibold tracking-[-0.04em]">{current.name}</h2>
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {current.targetArea.slice(0, 3).map((area) => <span key={area} className="rounded-full bg-white/[0.08] px-3 py-1.5 text-[0.76rem] font-medium capitalize text-white/76">{area}</span>)}
          </div>

          <label className="mt-7 flex min-h-[3.8rem] items-center gap-3 rounded-[1.05rem] bg-[#1a1c20] px-4">
            <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 shrink-0 text-white/46" aria-hidden><circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" /><path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search FitFocus exercises" className="min-w-0 flex-1 bg-transparent text-[1rem] tracking-[-0.02em] text-white outline-none placeholder:text-white/35" />
          </label>

          <h3 className="mt-7 text-[1.3rem] font-semibold tracking-[-0.04em]">Recommended swaps</h3>
          <div className="mt-3">
            {filtered.length > 0 ? filtered.map((exercise, index) => {
              const selected = selectedId === exercise.id;
              return (
                <button key={exercise.id} type="button" onClick={() => onSelect(exercise.id)} className={cn("flex w-full items-center gap-4 border-b border-white/8 py-4 text-left transition-colors", selected && "bg-[var(--gold-primary)]/10")}> 
                  <div className="h-[6rem] w-[6rem] shrink-0"><ExerciseTypeArtwork name={exercise.name} badge={`S${index + 1}`} /></div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[1.08rem] font-semibold leading-[1.16] tracking-[-0.03em]">{exercise.name}</p>
                    <p className="mt-2 text-[0.78rem] capitalize text-white/48">{exercise.targetArea.slice(0, 3).join(" + ")}</p>
                  </div>
                  <span className={cn("inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border", selected ? "border-[var(--gold-primary)] bg-[var(--gold-primary)]/20 text-[var(--gold-bright)]" : "border-white/12 bg-white/[0.04] text-white/52")}>{selected ? <Check className="h-5 w-5" /> : <span className="text-lg">+</span>}</span>
                </button>
              );
            }) : <p className="py-12 text-center text-[0.95rem] text-white/42">No matching exercises found.</p>}
          </div>
        </div>
        <div className="shrink-0 border-t border-white/8 bg-[#15171b] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          <button type="button" onClick={onConfirm} disabled={!selectedId} className="inline-flex min-h-[4.2rem] w-full items-center justify-center rounded-[1.15rem] bg-[#f4f6f8] text-[1.08rem] font-semibold tracking-[-0.035em] text-[#080a0d] active:scale-[0.99] disabled:opacity-35">Swap exercise</button>
        </div>
      </div>
    </div>
  );
}

export function RearrangeExercisesPage({ exercises, onBack, onMove, onDropMove, onSave }: { exercises: Exercise[]; onBack: () => void; onMove: (index: number, direction: -1 | 1) => void; onDropMove: (from: number, to: number) => void; onSave: () => void }) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  return (
    <div className="fixed inset-0 z-[145] bg-[#050608] text-white">
      <div className="mx-auto flex h-full w-full max-w-md flex-col overflow-hidden">
        <PageHeader title="Rearrange exercises" onBack={onBack} />
        <p className="px-5 pb-4 text-[0.9rem] leading-[1.45] text-white/48">Drag a row or use the arrow controls. Changes apply to this workout session.</p>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-8">
          {exercises.map((exercise, index) => {
            const letter = String.fromCharCode(65 + Math.min(index, 25));
            return (
              <div
                key={exercise.id}
                draggable
                onDragStart={() => setDraggedIndex(index)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={() => {
                  if (draggedIndex !== null && draggedIndex !== index) onDropMove(draggedIndex, index);
                  setDraggedIndex(null);
                }}
                className={cn("flex items-center gap-3 border-b border-white/8 py-4", draggedIndex === index && "opacity-45")}
              >
                <div className="h-[6rem] w-[6rem] shrink-0"><ExerciseTypeArtwork name={exercise.name} badge={letter} /></div>
                <div className="min-w-0 flex-1">
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.17em] text-white/42">{letter} series</p>
                  <p className="mt-1 line-clamp-2 text-[1.02rem] font-semibold leading-[1.16] tracking-[-0.03em]">{exercise.name}</p>
                  <p className="mt-2 text-[0.8rem] text-white/48">{exercise.sets} sets x {exercise.reps}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <div className="flex flex-col gap-1">
                    <button type="button" onClick={() => onMove(index, -1)} disabled={index === 0} className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.05] text-white/66 disabled:opacity-20" aria-label={`Move ${exercise.name} up`}><Arrow direction="up" className="h-4 w-4" /></button>
                    <button type="button" onClick={() => onMove(index, 1)} disabled={index === exercises.length - 1} className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.05] text-white/66 disabled:opacity-20" aria-label={`Move ${exercise.name} down`}><Arrow direction="down" className="h-4 w-4" /></button>
                  </div>
                  <DragHandle className="h-7 w-7 text-white/42" />
                </div>
              </div>
            );
          })}
        </div>
        <div className="shrink-0 border-t border-white/8 bg-[#15171b] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          <button type="button" onClick={onSave} className="inline-flex min-h-[4.2rem] w-full items-center justify-center rounded-[1.15rem] bg-[#f4f6f8] text-[1.08rem] font-semibold tracking-[-0.035em] text-[#080a0d] active:scale-[0.99]">Save order</button>
        </div>
      </div>
    </div>
  );
}
