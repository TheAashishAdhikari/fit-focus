"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import GlassPanel from "@/components/glass/GlassPanel";
import { motionPresets } from "@/components/glass/glassSystem";

export default function MediaCard({
  title,
  subtitle,
  media,
  footer,
  className,
}: {
  title: string;
  subtitle?: string;
  media: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <GlassPanel className={cn("p-3", className)} interactive>
      <motion.div
        className="overflow-hidden rounded-[24px] border border-white/10 bg-black/10"
        whileHover={{ scale: 1.01 }}
        transition={motionPresets.spring}
      >
        {media}
      </motion.div>
      <div className="px-1 pb-1 pt-3">
        <h3 className="text-primary text-[1rem] font-semibold tracking-[-0.02em]">{title}</h3>
        {subtitle ? <p className="text-secondary mt-1 text-[0.86rem]">{subtitle}</p> : null}
        {footer ? <div className="mt-3">{footer}</div> : null}
      </div>
    </GlassPanel>
  );
}
