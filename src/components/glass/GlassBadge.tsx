import { ReactNode } from "react";
import { cn } from "@/lib/cn";

type GlassBadgeVariant = "neutral" | "accent" | "success";

const variants: Record<GlassBadgeVariant, string> = {
  neutral:
    "bg-[color:var(--surface-elevated)] text-secondary ring-1 ring-[color:var(--glass-border)]",
  accent:
    "bg-[color:var(--accent-soft)] text-[color:var(--accent)] ring-1 ring-[color:var(--ring)]",
  success:
    "bg-[color:var(--success-soft)] text-[color:var(--success)] ring-1 ring-[color:var(--success-soft)]",
};

export default function GlassBadge({
  children,
  variant = "neutral",
  className,
}: {
  children: ReactNode;
  variant?: GlassBadgeVariant;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex max-w-full items-center rounded-full px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.08em]",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
