import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Circular progress — SVG stroke only, GPU-friendly.
 * `value` is 0–100.
 */
export default function GlassProgressRing({
  value,
  size = 72,
  stroke = 6,
  className,
  label,
}: {
  value: number;
  size?: number;
  stroke?: number;
  className?: string;
  /** Center label, e.g. "5" */
  label?: string;
}) {
  const clamped = Math.min(100, Math.max(0, value));
  const [animatedValue, setAnimatedValue] = useState(0);
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const offset = c - (animatedValue / 100) * c;

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setAnimatedValue(clamped));
    return () => window.cancelAnimationFrame(id);
  }, [clamped]);

  return (
    <div className={cn("relative inline-flex items-center justify-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className="stroke-[color:var(--surface-elevated)]"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          className="stroke-[color:var(--success)] transition-[stroke-dashoffset] duration-500 ease-out"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      {label !== undefined && (
        <span className="text-primary absolute text-[0.95rem] font-semibold tabular-nums tracking-tight">
          {label}
        </span>
      )}
    </div>
  );
}
