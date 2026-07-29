"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import GlassPanel from "@/components/glass/GlassPanel";
import { motionPresets } from "@/components/glass/glassSystem";

export default function InfoCard({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <GlassPanel className={cn("p-4", className)} interactive>
      <div className="flex items-start gap-3">
        {icon ? (
          <motion.div
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[16px] border border-white/15 bg-white/10"
            whileHover={{ scale: 1.03 }}
            transition={motionPresets.spring}
          >
            {icon}
          </motion.div>
        ) : null}
        <div className="min-w-0 flex-1">
          <h3 className="text-primary text-[1.02rem] font-semibold tracking-[-0.02em]">{title}</h3>
          <p className="text-secondary mt-1.5 text-[0.9rem] leading-relaxed">{description}</p>
        </div>
      </div>
      {action ? <div className="mt-3.5">{action}</div> : null}
    </GlassPanel>
  );
}
