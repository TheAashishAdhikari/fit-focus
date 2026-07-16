"use client";

import { useState } from "react";
import GlassBadge from "@/components/glass/GlassBadge";
import GlassCard from "@/components/glass/GlassCard";
import { Exercise, WorkoutDay } from "@/types/fitness";

interface PlanScreenProps {
  workoutPlan: WorkoutDay[];
}

export default function PlanScreen({ workoutPlan }: PlanScreenProps) {
  const [expandedDayId, setExpandedDayId] = useState<string | null>(workoutPlan[0]?.id ?? null);

  return (
    <div className="flex flex-col gap-3.5">
      {workoutPlan.map((day) => {
        const isExpanded = expandedDayId === day.id;
        const focusAreas = day.focus.split(",").map((s) => s.trim()).filter(Boolean);
        return (
          <GlassCard key={day.id} padding="none" className="overflow-hidden">
            <button
              type="button"
              className="flex min-h-[52px] w-full touch-manipulation items-start justify-between gap-3 p-5 text-left transition active:bg-[color:var(--surface)]"
              onClick={() => setExpandedDayId((prev) => (prev === day.id ? null : day.id))}
              aria-expanded={isExpanded}
              aria-controls={`plan-${day.id}`}
            >
              <div className="min-w-0">
                <p className="text-primary text-[1.02rem] font-semibold tracking-[-0.02em]">{day.name}</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {focusAreas.slice(0, 4).map((area) => (
                    <GlassBadge key={area} variant="accent">
                      {area}
                    </GlassBadge>
                  ))}
                  {focusAreas.length > 4 && <GlassBadge variant="neutral">+{focusAreas.length - 4}</GlassBadge>}
                </div>
              </div>
              <span className="text-muted mt-1 text-lg font-light">
                {isExpanded ? "−" : "+"}
              </span>
            </button>

            {isExpanded && (
              <div id={`plan-${day.id}`} className="space-y-2 border-t border-[color:var(--glass-border)] px-5 pb-5 pt-4">
                {day.exercises.map((exercise: Exercise) => (
                  <div
                    key={exercise.id}
                    className="glass-surface glass-inner-shine flex items-start justify-between gap-3 rounded-[1.15rem] border border-[color:var(--glass-border)] px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-primary font-medium tracking-[-0.01em]">{exercise.name}</p>
                      <p className="text-secondary mt-0.5 text-[0.88rem]">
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
    </div>
  );
}
