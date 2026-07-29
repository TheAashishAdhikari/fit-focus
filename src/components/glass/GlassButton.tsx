import { ButtonHTMLAttributes, ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { glassDecor, glassStyles, motionPresets } from "@/components/glass/glassSystem";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "inline-flex min-h-[46px] min-w-[46px] touch-manipulation select-none items-center justify-center gap-2 rounded-full px-5 text-[0.92rem] font-semibold tracking-[-0.01em] transition-all duration-300 disabled:pointer-events-none disabled:opacity-45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white/45";

const variants: Record<Variant, string> = {
  primary:
    cn(
      "group relative isolate overflow-hidden text-[var(--accent-contrast)] ring-1 ring-[var(--apple-focus)]/55",
      glassStyles.control,
      glassDecor.sheen,
      glassDecor.glow,
      "bg-[var(--apple-blue)]"
    ),
  secondary:
    cn(glassStyles.controlSubtle, glassDecor.sheen, "text-primary"),
  ghost: "rounded-full border border-white/10 bg-white/6 text-secondary hover:bg-white/12",
};

export default function GlassButton({
  variant = "primary",
  className,
  children,
  type = "button",
  ...props
}: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onDrag" | "onDragStart" | "onDragEnd"> & {
  variant?: Variant;
  children: ReactNode;
}) {
  return (
    <motion.div
      whileHover={motionPresets.hoverLift.whileHover}
      whileTap={motionPresets.hoverLift.whileTap}
      transition={motionPresets.spring}
      className="inline-flex"
    >
      <button type={type} className={cn(base, variants[variant], className)} {...props}>
        <span className="relative z-[1] inline-flex items-center gap-2">{children}</span>
      </button>
    </motion.div>
  );
}
