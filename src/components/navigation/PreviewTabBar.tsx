"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import GlassTabBar from "@/components/glass/GlassTabBar";
import type { PrimaryTab } from "@/types/ui";

const previewRoutes: Record<PrimaryTab, string> = {
  workout: "/preview/workout",
  nutrition: "/preview/nutrition",
  dashboard: "/preview/dashboard",
  more: "/preview/more",
};

export default function PreviewTabBar({ activeTab }: { activeTab: PrimaryTab }) {
  const router = useRouter();

  useEffect(() => {
    Object.values(previewRoutes).forEach((route) => router.prefetch(route));
  }, [router]);

  return (
    <GlassTabBar
      activeTab={activeTab}
      onChange={(nextTab) => {
        if (nextTab !== activeTab) {
          router.push(previewRoutes[nextTab]);
        }
      }}
    />
  );
}
