"use client";

import type { ReactElement } from "react";
import { LayoutGroup, motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { PrimaryTab } from "@/types/ui";

const tabs: {
  id: PrimaryTab;
  label: string;
  Icon: (props: { className?: string }) => ReactElement;
}[] = [
  {
    id: "workout",
    label: "Workout",
    Icon: ({ className }) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <path d="M4 9v6M7 7v10M17 7v10M20 9v6M7 12h10" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "nutrition",
    label: "Nutrition",
    Icon: ({ className }) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <path d="M7 3v7M4.5 3v5.5A2.5 2.5 0 0 0 7 11v10M9.5 3v5.5A2.5 2.5 0 0 1 7 11M16 3v18M16 3c2.8 1.4 4 3.7 4 7v2h-4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    id: "dashboard",
    label: "Dashboard",
    Icon: ({ className }) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <rect x="4" y="4" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.75" />
        <rect x="13" y="4" width="7" height="11" rx="1.2" stroke="currentColor" strokeWidth="1.75" />
        <rect x="4" y="13" width="7" height="7" rx="1.2" stroke="currentColor" strokeWidth="1.75" />
        <rect x="13" y="17" width="7" height="3" rx="1.2" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    ),
  },
  {
    id: "more",
    label: "More",
    Icon: ({ className }) => (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden>
        <circle cx="12" cy="12" r="8" fill="currentColor" opacity="0.16" />
        <circle cx="8.3" cy="12" r="1.1" fill="currentColor" />
        <circle cx="12" cy="12" r="1.1" fill="currentColor" />
        <circle cx="15.7" cy="12" r="1.1" fill="currentColor" />
      </svg>
    ),
  },
];

export default function GlassTabBar({ activeTab, onChange }: { activeTab: PrimaryTab; onChange: (t: PrimaryTab) => void }) {
  return (
    <nav
      className="premium-tabbar border-t border-[var(--gold-primary)]/10 bg-[rgba(13,11,8,0.96)] px-3 pb-[max(0.65rem,env(safe-area-inset-bottom))] pt-2.5 shadow-[0_-18px_46px_rgba(0,0,0,0.38),inset_0_1px_0_rgba(255,255,255,0.025)] backdrop-blur-[28px]"
      aria-label="Main navigation"
    >
      <LayoutGroup id="bottom-nav">
        <div className="flex items-end justify-between gap-1">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const Icon = tab.Icon;
            return (
              <motion.button
                key={tab.id}
                type="button"
                onClick={() => onChange(tab.id)}
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 340, damping: 30, mass: 0.85 }}
                className={cn(
                  "group relative isolate flex min-h-[61px] min-w-0 flex-1 touch-manipulation flex-col items-center justify-center gap-1 overflow-hidden rounded-[1rem] px-1 py-1.5 text-[0.66rem] font-semibold tracking-[-0.01em] transition-all duration-300 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)]",
                  active ? "text-[var(--gold-bright)]" : "text-[#7f8895]"
                )}
              >
                {active && (
                  <>
                    <motion.span
                      layoutId="active-tab-pill"
                      className="absolute inset-x-1.5 inset-y-0 rounded-[1rem] border border-[var(--gold-primary)]/10 bg-[linear-gradient(180deg,rgba(var(--accent-rgb),0.14),rgba(var(--accent-rgb),0.035))] shadow-[inset_0_1px_0_rgba(var(--accent-bright-rgb),0.1),0_8px_22px_rgba(0,0,0,0.16)]"
                      transition={{ type: "spring", stiffness: 380, damping: 34, mass: 0.82 }}
                    />
                  </>
                )}
                <Icon
                  className={cn(
                    "relative z-[1] h-[22px] w-[22px] shrink-0 transition-transform duration-300",
                    active ? "scale-105 text-[var(--gold-bright)]" : "text-current"
                  )}
                />
                <span className="relative z-[1] truncate">{tab.label}</span>
                {active && <span className="relative z-[1] h-1 w-1 rounded-full bg-[var(--gold-primary)] shadow-[0_0_10px_rgba(var(--accent-rgb),0.72)]" aria-hidden />}
              </motion.button>
            );
          })}
        </div>
      </LayoutGroup>
    </nav>
  );
}
