"use client";

import { type ReactNode, useEffect, useId } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";

const SHEET_EASE = [0.22, 1, 0.36, 1] as const;

export default function StackedBottomSheet({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const titleId = useId();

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
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[170] flex flex-col justify-end transform-gpu" role="presentation">
          <motion.button
            type="button"
            className="absolute inset-0 bg-black/68"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: SHEET_EASE }}
            onClick={onClose}
            aria-label="Dismiss sheet"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="relative z-10 mx-auto flex max-h-[min(88dvh,920px)] w-full max-w-md transform-gpu flex-col rounded-t-[2rem] border border-[var(--gold-primary)]/10 bg-[rgba(24,21,16,0.98)] shadow-[0_-24px_64px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(var(--accent-bright-rgb),0.07)] backdrop-blur-[30px] will-change-transform"
            initial={{ y: 56, opacity: 0.72 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 42, opacity: 0 }}
            transition={{
              y: { type: "spring", stiffness: 320, damping: 34, mass: 0.9 },
              opacity: { duration: 0.2, ease: SHEET_EASE },
            }}
          >
            <div className="flex shrink-0 flex-col items-center px-4 pb-3 pt-2">
              <div className="mb-3 h-[5px] w-16 shrink-0 rounded-full bg-white/18" aria-hidden />
              <div className="flex w-full items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/8 bg-white/[0.05] text-[1.15rem] font-light leading-none text-white transition-transform active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus)]"
                  aria-label="Close"
                >
                  ×
                </button>
                <h2 id={titleId} className="min-w-0 flex-1 text-center text-[1rem] font-semibold tracking-[-0.03em] text-white">
                  {title}
                </h2>
                <div className="h-10 w-10 shrink-0" aria-hidden />
              </div>
            </div>
            <div className="glass-scroll glass-scroll-overlay min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-2">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
