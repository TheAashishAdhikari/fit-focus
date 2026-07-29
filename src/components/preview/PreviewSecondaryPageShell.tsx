"use client";

import { useState } from "react";
import GlassHeader from "@/components/glass/GlassHeader";
import GlassPageShell from "@/components/glass/GlassPageShell";
import PreviewTabBar from "@/components/navigation/PreviewTabBar";
import type { Theme } from "@/types/ui";

export default function PreviewSecondaryPageShell({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  const [theme, setTheme] = useState<Theme>("dark");

  return (
    <div className={theme === "dark" ? "dark" : undefined}>
      <GlassPageShell
        mainClassName="!pb-[calc(6.7rem+env(safe-area-inset-bottom))]"
        header={
          <GlassHeader
            title={title}
            theme={theme}
            themeReady
            onToggleTheme={() => setTheme((current) => (current === "dark" ? "light" : "dark"))}
          />
        }
        bottomNav={<PreviewTabBar activeTab="dashboard" />}
      >
        {children}
      </GlassPageShell>
    </div>
  );
}
