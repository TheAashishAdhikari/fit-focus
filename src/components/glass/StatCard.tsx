"use client";

import { ReactNode } from "react";
import { cn } from "@/lib/cn";
import GlassPanel from "@/components/glass/GlassPanel";

export default function StatCard({
  label,
  value,
  trend,
  icon,
  className,
}: {
  label: string;
  value: ReactNode;
  trend?: string;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <GlassPanel variant="soft" className={cn("p-4", className)}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-muted text-[0.74rem] font-medium uppercase tracking-[0.1em]">{label}</p>
          <p className="text-primary mt-2 text-[1.4rem] font-semibold leading-none tracking-[-0.03em]">{value}</p>
          {trend ? <p className="text-secondary mt-2 text-[0.8rem]">{trend}</p> : null}
        </div>
        {icon ? (
          <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/10">
            {icon}
          </div>
        ) : null}
      </div>
    </GlassPanel>
  );
}
