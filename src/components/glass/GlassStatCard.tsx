import { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Compact metric tile — sits inside dashboard grids */
export default function GlassStatCard({
  label,
  value,
  hint,
  className,
  children,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "glass-surface glass-inner-shine rounded-[1.2rem] border border-[color:var(--glass-border)] bg-[color:var(--surface)]/95 p-3.5",
        className
      )}
    >
      <p className="text-[0.68rem] font-medium uppercase tracking-[0.12em] text-muted">{label}</p>
      <div className="mt-1 flex items-baseline justify-between gap-2">
        <p className="text-[1.35rem] font-semibold tabular-nums tracking-tight text-primary">{value}</p>
        {children}
      </div>
      {hint && <p className="mt-1 text-[0.72rem] text-secondary">{hint}</p>}
    </div>
  );
}
