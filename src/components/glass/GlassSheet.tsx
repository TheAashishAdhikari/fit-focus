"use client";

import { ReactNode, useEffect } from "react";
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

  if (typeof document === "undefined" || !open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex flex-col justify-end opacity-100"
      aria-modal="true"
      role="dialog"
    >
      <button
        type="button"
        className="absolute inset-0 bg-black/35 backdrop-blur-sm dark:bg-black/55"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="relative mx-auto w-full max-w-md rounded-t-[1.95rem] border border-[color:var(--glass-border)] glass-surface-strong glass-inner-shine px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
        <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-[color:var(--text-muted)]/45" />
        <h2 className="text-primary text-lg font-semibold tracking-[-0.02em]">{title}</h2>
        <div className="mt-4 max-h-[min(70vh,520px)] overflow-y-auto glass-scroll">{children}</div>
        {footer ?? (
          <div className="mt-4">
            <GlassButton variant="secondary" className="w-full" onClick={onClose}>
              Done
            </GlassButton>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
