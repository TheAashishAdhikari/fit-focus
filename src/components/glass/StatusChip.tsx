import { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Tone = "neutral" | "success" | "warning" | "info";

const tones: Record<Tone, string> = {
  neutral: "text-white/85 bg-white/10 border-white/15",
  success: "text-emerald-100 bg-emerald-400/16 border-emerald-300/30",
  warning: "text-amber-100 bg-amber-400/16 border-amber-300/30",
  info: "text-sky-100 bg-sky-400/16 border-sky-300/30",
};

export default function StatusChip({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[0.72rem] font-medium tracking-[0.04em] backdrop-blur-xl",
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
