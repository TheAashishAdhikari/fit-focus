"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/** How far the row snaps open (round control visible for tap). */
const SNAP_OPEN_PX = 76;
/** Hard max drag left before rubber-band resistance. */
const MAX_DRAG_PX = 112;
/** Release past this distance → delete without tapping. */
const AUTO_DELETE_PX = 96;

/** iOS-like resistance past the max drag. */
function rubberBandLeft(raw: number): number {
  const limit = -MAX_DRAG_PX;
  if (raw >= limit) return raw;
  const overshoot = limit - raw;
  return limit + overshoot * 0.28;
}

type SwipeToDeleteRowProps = {
  children: ReactNode;
  onDelete: () => void | Promise<void>;
  className?: string;
  disabled?: boolean;
};

function TrashIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14zM10 11v6M14 11v6"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Swipe left: round delete fades in while dragging; snap uses smooth easing.
 * Full swipe past threshold → delete on release.
 */
export default function SwipeToDeleteRow({ children, onDelete, className, disabled }: SwipeToDeleteRowProps) {
  const [offset, setOffset] = useState(0);
  const [dragging, setDragging] = useState(false);
  const offsetRef = useRef(0);
  const liveOffsetRef = useRef(0);
  const drag = useRef<{ startX: number; base: number; pointerId: number | null }>({
    startX: 0,
    base: 0,
    pointerId: null,
  });

  useEffect(() => {
    offsetRef.current = offset;
  }, [offset]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    drag.current = { startX: e.clientX, base: offsetRef.current, pointerId: e.pointerId };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.current.startX;
    const raw = drag.current.base + dx;
    const next = raw > 0 ? raw * 0.22 : rubberBandLeft(Math.min(0, raw));
    liveOffsetRef.current = next;
    setOffset(next);
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (drag.current.pointerId !== e.pointerId) return;
    drag.current.pointerId = null;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }

    const o = liveOffsetRef.current;
    const dist = Math.abs(o);

    const finish = (target: number, onSettled?: () => void) => {
      liveOffsetRef.current = target;
      setDragging(false);
      requestAnimationFrame(() => {
        setOffset(target);
        if (onSettled) onSettled();
      });
    };

    if (dist >= AUTO_DELETE_PX) {
      finish(0, () => void Promise.resolve(onDelete()));
      return;
    }
    if (dist >= SNAP_OPEN_PX * 0.42) {
      finish(-SNAP_OPEN_PX);
      return;
    }
    finish(0);
  };

  async function handleDeleteTap() {
    setDragging(false);
    liveOffsetRef.current = 0;
    requestAnimationFrame(() => {
      setOffset(0);
    });
    await onDelete();
  }

  const o = offset;
  const revealT = o === 0 ? 0 : Math.min(1, (Math.abs(o) - 6) / Math.max(1, SNAP_OPEN_PX - 6));
  const showRoundControl = revealT > 0.15;

  return (
    <div className={cn("relative overflow-hidden rounded-[1.15rem]", className)}>
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden>
        <div
          className={cn(
            "absolute right-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center",
            dragging ? "duration-0" : "transition-opacity duration-200 ease-out"
          )}
          style={{
            opacity: showRoundControl ? revealT : 0,
          }}
        >
          <button
            type="button"
            tabIndex={showRoundControl ? 0 : -1}
            className={cn(
              "pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-red-500 text-white shadow-lg ring-1 ring-red-600/40 transition-transform duration-200 ease-out active:scale-95 dark:bg-red-600",
              !showRoundControl && "pointer-events-none"
            )}
            onClick={(e) => {
              e.stopPropagation();
              void handleDeleteTap();
            }}
          >
            <TrashIcon className="h-[18px] w-[18px]" />
            <span className="sr-only">Delete</span>
          </button>
        </div>
      </div>

      <div
        role="presentation"
        className={cn(
          "glass-surface glass-inner-shine relative z-[1] touch-pan-y select-none rounded-[1.15rem] border border-[color:var(--glass-border)] will-change-transform",
          dragging
            ? "duration-0"
            : "transition-[transform] duration-[280ms] [transition-timing-function:cubic-bezier(0.32,0.72,0,1)]"
        )}
        style={{ transform: `translate3d(${offset}px,0,0)` }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {children}
      </div>
    </div>
  );
}
