import { ReactNode } from "react";

export default function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <section
      className={`rounded-[22px] bg-white/95 p-5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] ring-1 ring-black/5 dark:bg-zinc-900/95 dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)] dark:ring-white/10 ${className}`}
    >
      {children}
    </section>
  );
}
