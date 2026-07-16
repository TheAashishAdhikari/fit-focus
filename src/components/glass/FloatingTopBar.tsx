"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { glassDecor, glassStyles, motionPresets } from "@/components/glass/glassSystem";

export default function FloatingTopBar({
  left,
  center,
  right,
  className,
}: {
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <motion.header
      className={cn(
        "sticky top-[max(0.75rem,env(safe-area-inset-top))] z-40 mx-auto w-full max-w-5xl px-4",
        className
      )}
      initial={motionPresets.fadeUp.initial}
      animate={motionPresets.fadeUp.animate}
      transition={motionPresets.springSoft}
    >
      <div
        className={cn(
          glassStyles.control,
          glassDecor.sheen,
          glassDecor.edge,
          "mx-auto grid min-h-[64px] w-full grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-2"
        )}
      >
        <div className="min-w-0">{left}</div>
        <div className="min-w-0 justify-self-center">{center}</div>
        <div className="min-w-0 justify-self-end">{right}</div>
      </div>
    </motion.header>
  );
}
