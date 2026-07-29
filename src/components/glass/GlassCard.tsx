import { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Padding = "none" | "sm" | "md" | "lg";

const paddings: Record<Padding, string> = {
  none: "",
  sm: "p-3.5",
  md: "p-5",
  lg: "p-6",
};

/** Layered depth: default card vs inset tray for nested content */
const layers = {
  default: "",
  inset:
    "border border-[color:var(--glass-border)] bg-[color:var(--surface)]/85 shadow-[inset_0_1px_0_var(--glass-highlight)]",
  raised: "glass-float",
};

/**
 * Card — glass surface with optional inner highlight.
 * Use `featured` for hero / immersive blocks (larger radius).
 */
export default function GlassCard({
  children,
  className,
  padding = "md",
  featured = false,
  layer = "default",
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  padding?: Padding;
  /** Larger radius + stronger blur feel */
  featured?: boolean;
  /** Nested translucent tray (tabs panel, lists) */
  layer?: keyof typeof layers;
}) {
  return (
    <div
      className={cn(
        /* relative + z-0 keeps child buttons above decorative layers */
        "text-primary relative z-0 glass-inner-shine",
        featured ? "glass-surface-strong rounded-[1.8rem]" : "glass-surface rounded-[1.45rem]",
        layer !== "default" && layers[layer],
        paddings[padding],
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
