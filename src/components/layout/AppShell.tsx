"use client";

import { ReactNode } from "react";
import { Theme } from "@/types/ui";

interface AppShellProps {
  title: string;
  subtitle: string;
  theme: Theme;
  onToggleTheme: () => void;
  children: ReactNode;
  bottomNav: ReactNode;
}

export default function AppShell({ title, subtitle, theme, onToggleTheme, children, bottomNav }: AppShellProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-[#f2f2f7] text-zinc-900 dark:bg-black dark:text-zinc-100">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-[#f2f2f7]/85 px-5 pb-3 pt-safe backdrop-blur-xl dark:border-white/10 dark:bg-black/80">
        <div className="flex items-center justify-between pt-2.5">
          <div>
            <h1 className="text-[1.6rem] font-semibold tracking-[-0.02em]">{title}</h1>
            <p className="mt-0.5 text-[0.8rem] text-zinc-500 dark:text-zinc-400">{subtitle}</p>
          </div>
          <button
            className="min-h-11 rounded-full border border-black/10 bg-white/80 px-4 text-xs font-medium text-zinc-700 shadow-sm transition active:scale-[0.98] dark:border-white/15 dark:bg-zinc-900 dark:text-zinc-200"
            onClick={onToggleTheme}
            aria-label="Toggle light and dark mode"
          >
            {theme === "light" ? "Dark" : "Light"}
          </button>
        </div>
      </header>

      <main className="flex-1 space-y-4 overflow-y-auto px-5 pb-28 pt-5">{children}</main>
      {bottomNav}
    </div>
  );
}
