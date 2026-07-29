import { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * App shell — single scroll context, restrained dark background, safe areas.
 * Bottom nav is rendered in a high z-index slot so it never sits under content.
 */
export default function GlassPageShell({
  header,
  children,
  bottomNav,
  mainClassName,
}: {
  header: ReactNode;
  children: ReactNode;
  bottomNav: ReactNode;
  /** e.g. remove padding for full-bleed auth */
  mainClassName?: string;
}) {
  return (
    <div className="text-primary relative isolate min-h-dvh w-full overflow-x-hidden bg-[var(--background)]">
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(92%_54%_at_50%_-8%,rgba(var(--accent-rgb),0.12),transparent_64%),linear-gradient(180deg,#090704_0%,#050403_100%)]"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0 z-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.02),transparent_18%,transparent_82%,rgba(0,0,0,0.28))]"
        aria-hidden
      />

      <div className="relative z-10 mx-auto flex min-h-dvh min-h-0 w-full max-w-[29.125rem] flex-col isolate pt-2 sm:shadow-[0_0_0_1px_rgba(255,255,255,0.02),0_28px_72px_rgba(0,0,0,0.28)]">
        {header}
        <main
          className={cn(
            "app-view glass-scroll glass-scroll-page min-h-0 flex-1 overflow-y-auto px-3.5 pb-[calc(7.8rem+env(safe-area-inset-bottom))] pt-4",
            mainClassName
          )}
        >
          {children}
        </main>
      </div>

      {/* Full-width mobile tab bar, constrained to the app viewport. */}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[100] flex justify-center">
        <div className="pointer-events-auto w-full max-w-[29.125rem]">{bottomNav}</div>
      </div>
    </div>
  );
}
