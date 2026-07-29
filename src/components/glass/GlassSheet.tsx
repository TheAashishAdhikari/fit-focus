"use client";

import { ReactNode, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import GlassButton from "@/components/glass/GlassButton";

/**
 * Bottom-anchored sheet — mobile-first modal.
 * Renders via portal to avoid z-index / overflow clipping from parents.
 */
export default function GlassSheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[200] flex flex-col justify-end" aria-modal="true" role="dialog">
          <motion.button
            type="button"
            className="absolute inset-0 bg-black/62 backdrop-blur-sm"
            aria-label="Close"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
          <motion.div
            className="relative mx-auto w-full max-w-md transform-gpu rounded-t-[1.95rem] border border-[var(--gold-primary)]/10 bg-[rgba(24,21,16,0.98)] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-24px_64px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(var(--accent-bright-rgb),0.07)] backdrop-blur-[30px]"
            initial={{ y: 52, opacity: 0.75 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{
              y: { type: "spring", stiffness: 320, damping: 34, mass: 0.9 },
              opacity: { duration: 0.2 },
            }}
          >
            <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-[color:var(--text-muted)]/45" />
            <h2 className="text-primary text-lg font-semibold tracking-[-0.02em]">{title}</h2>
            <div className="glass-scroll glass-scroll-overlay mt-4 max-h-[min(70vh,520px)] overflow-y-auto">{children}</div>
            {footer ?? (
              <div className="mt-4">
                <GlassButton variant="secondary" className="w-full" onClick={onClose}>
                  Done
                </GlassButton>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
