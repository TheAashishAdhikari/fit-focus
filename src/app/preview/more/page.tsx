"use client";

import { use, useState } from "react";
import GlassPageShell from "@/components/glass/GlassPageShell";
import GlassTabBar from "@/components/glass/GlassTabBar";
import MoreScreen, { type MoreView } from "@/components/screens/MoreScreen";

const VALID_VIEWS: Set<MoreView> = new Set([
  "menu",
  "profile",
  "notifications",
  "subscriptions",
  "support",
  "privacy",
  "terms",
  "social",
] as const);

export default function MorePreviewPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const viewParam = use(searchParams).view ?? "menu";
  const initialView = VALID_VIEWS.has(viewParam as MoreView) ? (viewParam as MoreView) : "menu";
  const [currentView, setCurrentView] = useState<MoreView>(initialView);

  return (
    <div className="dark">
      <GlassPageShell
        mainClassName="!px-0 !pt-0 !pb-[calc(6.7rem+env(safe-area-inset-bottom))]"
        header={null}
        bottomNav={currentView === "menu" ? <GlassTabBar activeTab="more" onChange={() => {}} /> : null}
      >
        <MoreScreen
          displayName="Aashish Adhikari"
          email="aashish.fitfocus@example.com"
          initialView={initialView}
          onViewChange={setCurrentView}
          onSignOut={() => {}}
        />
      </GlassPageShell>
    </div>
  );
}
