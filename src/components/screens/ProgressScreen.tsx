"use client";

import { useMemo, useState } from "react";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import { GlassTextInput } from "@/components/glass/GlassInput";
import GlassStatCard from "@/components/glass/GlassStatCard";
import SwipeToDeleteRow from "@/components/glass/SwipeToDeleteRow";
import { BodyweightEntry, ProgressEntry } from "@/types/fitness";

interface ProgressScreenProps {
  bodyweightHistory: BodyweightEntry[];
  strengthHistory: ProgressEntry[];
  completedWeek: number;
  calfWeek: number;
  streak: number;
  weeklyCompletionPercent: number;
  onLogBodyweight: (weight: number) => void;
  onSaveStrength: (payload: Omit<ProgressEntry, "id">) => void;
  onRemoveBodyweight: (id: string) => void | Promise<void>;
  onRemoveStrength: (id: string) => void | Promise<void>;
}

export default function ProgressScreen({
  bodyweightHistory,
  strengthHistory,
  completedWeek,
  calfWeek,
  streak,
  weeklyCompletionPercent,
  onLogBodyweight,
  onSaveStrength,
  onRemoveBodyweight,
  onRemoveStrength,
}: ProgressScreenProps) {
  const [bw, setBw] = useState("");
  const [liftBw, setLiftBw] = useState("");
  const [liftName, setLiftName] = useState("");
  const [liftVal, setLiftVal] = useState("");

  const recentBw = useMemo(() => bodyweightHistory.slice(0, 8), [bodyweightHistory]);
  const recentLift = useMemo(() => strengthHistory.slice(0, 8), [strengthHistory]);

  function submitBw() {
    const w = Number(bw);
    if (!Number.isFinite(w) || w <= 0) return;
    onLogBodyweight(w);
    setBw("");
  }

  function submitLift() {
    const b = Number(liftBw);
    const v = Number(liftVal);
    if (!Number.isFinite(b) || !Number.isFinite(v) || !liftName.trim()) return;
    onSaveStrength({
      date: new Date().toISOString(),
      bodyweight: b,
      liftName: liftName.trim(),
      liftValue: v,
    });
    setLiftBw("");
    setLiftName("");
    setLiftVal("");
  }

  return (
    <div className="flex flex-col gap-3.5">
      <div>
        <div className="grid grid-cols-2 gap-2">
          <GlassStatCard label="Week %" value={`${weeklyCompletionPercent}%`} />
          <GlassStatCard label="Sessions" value={completedWeek} />
          <GlassStatCard label="Calf days" value={calfWeek} />
          <GlassStatCard label="Streak" value={`${streak}d`} />
        </div>
        <p className="text-muted mt-1.5 px-0.5 text-[0.72rem] leading-snug">
          Summary tiles update from your training log. Swipe left on history rows to delete an entry.
        </p>
      </div>

      <GlassCard>
        <p className="text-primary text-[0.95rem] font-semibold tracking-[-0.02em]">Log bodyweight</p>
        <p className="text-secondary mt-1 text-[0.82rem]">Saved locally on this device</p>
        <div className="mt-2.5 flex gap-2">
          <GlassTextInput
            inputMode="decimal"
            className="flex-1"
            placeholder="Weight (kg)"
            value={bw}
            onChange={(e) => setBw(e.target.value)}
          />
          <GlassButton type="button" variant="primary" className="mt-0 w-auto shrink-0 px-5" onClick={submitBw}>
            Add
          </GlassButton>
        </div>
      </GlassCard>

      <GlassCard>
        <p className="text-primary text-[0.95rem] font-semibold tracking-[-0.02em]">Log strength</p>
        <p className="text-secondary mt-1 text-[0.82rem]">Bodyweight + lift + weight (same entry)</p>
        <div className="mt-2.5 space-y-2">
          <GlassTextInput
            inputMode="decimal"
            placeholder="Bodyweight (kg)"
            value={liftBw}
            onChange={(e) => setLiftBw(e.target.value)}
          />
          <GlassTextInput placeholder="Lift name" value={liftName} onChange={(e) => setLiftName(e.target.value)} />
          <GlassTextInput
            inputMode="decimal"
            placeholder="Lift weight (kg)"
            value={liftVal}
            onChange={(e) => setLiftVal(e.target.value)}
          />
          <GlassButton type="button" variant="secondary" className="mt-0 w-full" onClick={submitLift}>
            Save entry
          </GlassButton>
        </div>
      </GlassCard>

      <GlassCard>
        <p className="text-primary text-[0.95rem] font-semibold tracking-[-0.02em]">Bodyweight history</p>
        <div className="mt-3 space-y-2">
          {recentBw.length === 0 && <p className="text-secondary text-[0.88rem]">No entries yet.</p>}
          {recentBw.map((e) => (
            <SwipeToDeleteRow key={e.id} onDelete={() => onRemoveBodyweight(e.id)}>
              <div className="flex items-center justify-between px-3.5 py-2.5 text-[0.9rem]">
                <span className="text-secondary">{new Date(e.date).toLocaleDateString()}</span>
                <span className="text-primary font-semibold tabular-nums">{e.weight} kg</span>
              </div>
            </SwipeToDeleteRow>
          ))}
        </div>
      </GlassCard>

      <GlassCard>
        <p className="text-primary text-[0.95rem] font-semibold tracking-[-0.02em]">Strength log</p>
        <div className="mt-3 space-y-2">
          {recentLift.length === 0 && <p className="text-secondary text-[0.88rem]">No entries yet.</p>}
          {recentLift.map((e) => (
            <SwipeToDeleteRow key={e.id} onDelete={() => onRemoveStrength(e.id)}>
              <div className="px-3.5 py-2.5">
                <div className="text-secondary flex items-center justify-between gap-2 text-[0.78rem]">
                  <span>{new Date(e.date).toLocaleDateString()}</span>
                  <span>BW {e.bodyweight} kg</span>
                </div>
                <p className="text-primary mt-1 text-[0.92rem] font-medium">
                  {e.liftName} — {e.liftValue} kg
                </p>
              </div>
            </SwipeToDeleteRow>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
