"use client";

import { HTMLAttributes, ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { glassDecor, glassStyles, motionPresets } from "@/components/glass/glassSystem";

type Variant = "default" | "soft";

export default function GlassPanel({
  children,
  className,
  variant = "default",
  interactive = false,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  variant?: Variant;
  interactive?: boolean;
}) {
  return (
    <motion.div
      className={interactive ? "cursor-pointer" : undefined}
      initial={motionPresets.fadeUp.initial}
      animate={motionPresets.fadeUp.animate}
      transition={motionPresets.springSoft}
      whileHover={interactive ? motionPresets.hoverLift.whileHover : undefined}
      whileTap={interactive ? motionPresets.hoverLift.whileTap : undefined}
    >
      <div
        {...props}
      className={cn(
        variant === "default" ? glassStyles.panel : glassStyles.panelSoft,
        glassDecor.sheen,
        glassDecor.glow,
        glassDecor.edge,
        "transition-all duration-300",
        className
      )}
    >
      {children}
      </div>
    </motion.div>
  );
}
