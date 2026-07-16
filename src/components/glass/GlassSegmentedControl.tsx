"use client";

import { cn } from "@/lib/cn";

export default function GlassSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "glass-surface glass-inner-shine flex max-w-full gap-1 overflow-x-auto rounded-[1.2rem] p-1.5 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        className
      )}
      role="tablist"
      aria-label="Segmented control"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "group relative isolate min-h-[44px] shrink-0 touch-manipulation overflow-hidden rounded-[1rem] px-3.5 py-2 text-[0.78rem] font-semibold transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] active:scale-[0.97]",
              active
                ? "glass-surface text-primary shadow-[var(--shadow)] ring-1 ring-[var(--apple-focus)]/70"
                : "text-secondary hover:bg-[color:var(--surface)]"
            )}
          >
            {active && (
              <span
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_120%_at_0%_0%,color-mix(in_srgb,var(--gold-primary)_24%,transparent),transparent_58%),radial-gradient(110%_120%_at_100%_100%,color-mix(in_srgb,var(--gold-bright)_10%,transparent),transparent_64%)]"
                aria-hidden
              />
            )}
            <span className="relative z-[1]">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}
