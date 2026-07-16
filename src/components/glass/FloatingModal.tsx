"use client";

import { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import { glassDecor, glassStyles, motionPresets } from "@/components/glass/glassSystem";

export default function FloatingModal({
  open,
  title,
  onClose,
  children,
  className,
}: {
  open: boolean;
  title?: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-[120] flex items-center justify-center px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          <button
            type="button"
            onClick={onClose}
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            aria-label="Dismiss modal"
          />
          <motion.div
            className={cn(
              glassStyles.panel,
              glassDecor.sheen,
              glassDecor.glow,
              "relative z-[1] w-full max-w-lg p-5",
              className
            )}
            initial={motionPresets.fadeUp.initial}
            animate={motionPresets.fadeUp.animate}
            exit={motionPresets.fadeUp.exit}
            transition={motionPresets.springSoft}
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              {title ? <h3 className="text-primary text-[1.05rem] font-semibold tracking-[-0.02em]">{title}</h3> : <div />}
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 transition-all duration-300 hover:bg-white/16"
                aria-label="Close"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
