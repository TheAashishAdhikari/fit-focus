import { ReactNode } from "react";
import { cn } from "@/lib/cn";

export default function SectionHeader({
  title,
  subtitle,
  action,
  className,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-3 flex items-end justify-between gap-3", className)}>
      <div>
        <h2 className="text-primary text-[1.2rem] font-semibold tracking-[-0.025em]">{title}</h2>
        {subtitle ? <p className="text-secondary mt-1 text-[0.86rem]">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
