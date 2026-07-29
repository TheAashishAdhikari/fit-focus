import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/cn";
import { Theme } from "@/types/ui";

function ThemeGlyph({ theme, className }: { theme: Theme; className?: string }) {
  if (theme === "dark") {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <path
          d="M21 14.5A7.5 7.5 0 0 1 9.5 3a7.45 7.45 0 0 0 1.75 9.75A7.45 7.45 0 0 0 21 14.5Z"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function GlassHeader({
  title,
  subtitle,
  theme,
  themeReady,
  onBack,
  onToggleTheme,
  onSignOut,
}: {
  title: string;
  subtitle?: string;
  theme: Theme;
  themeReady?: boolean;
  onBack?: () => void;
  onToggleTheme: () => void;
  onSignOut?: () => void;
}) {
  return (
    <header className="sticky top-[max(0.45rem,env(safe-area-inset-top))] z-50 px-3">
      <div className="mx-auto flex max-w-md items-center justify-between gap-2.5 rounded-[1.35rem] border border-white/8 bg-[var(--apple-nav-glass)] px-3.5 py-2.5 shadow-[0_16px_42px_rgba(0,0,0,0.28)] backdrop-blur-[24px]">
        <div className="flex min-w-0 items-center gap-2.5">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              aria-label="Back"
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/8 bg-white/[0.04] text-white transition-[transform,opacity] active:scale-[0.98] active:opacity-85",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
              )}
            >
              <ArrowLeft className="h-[1.1rem] w-[1.1rem]" strokeWidth={2.2} />
            </button>
          )}
          <div className="min-w-0">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-[#7b8491]">GrOd</p>
            <h1 className="truncate text-[1.18rem] font-semibold leading-[1.1] tracking-[-0.04em] text-white">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-1 truncate text-[0.8rem] font-medium tracking-[-0.01em] text-[#9ca5b0]">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2" role="toolbar" aria-label="App actions">
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sign out"
              title="Sign out"
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border border-white/8 bg-white/[0.04] text-white transition-[transform,opacity] active:scale-[0.98] active:opacity-85",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]"
              )}
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-[1.15rem] w-[1.15rem]" aria-hidden>
                <path d="M9 5H6.75A1.75 1.75 0 0 0 5 6.75v10.5A1.75 1.75 0 0 0 6.75 19H9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
                <path d="M14 8l4 4-4 4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M18 12H9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
              </svg>
            </button>
          )}
          <button
            type="button"
            disabled={!themeReady}
            onClick={onToggleTheme}
            aria-label={themeReady ? (theme === "light" ? "Switch to dark mode" : "Switch to light mode") : "Theme loading"}
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full border border-white/8 bg-white/[0.04] text-white transition-transform active:scale-[0.98]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--ring)]",
              "disabled:opacity-50"
            )}
          >
            <ThemeGlyph theme={theme} className="h-[1.15rem] w-[1.15rem]" />
          </button>
        </div>
      </div>
    </header>
  );
}
