"use client";

import { ReactNode } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { glassDecor, glassStyles, motionPresets } from "@/components/glass/glassSystem";

export interface FloatingSidebarItem<T extends string> {
  id: T;
  icon: ReactNode;
  label: string;
}

export default function FloatingSidebar<T extends string>({
  items,
  value,
  onChange,
  className,
}: {
  items: FloatingSidebarItem<T>[];
  value: T;
  onChange: (id: T) => void;
  className?: string;
}) {
  return (
    <motion.aside
      className={cn("fixed left-4 top-1/2 z-30 -translate-y-1/2", className)}
      initial={motionPresets.fadeUp.initial}
      animate={motionPresets.fadeUp.animate}
      transition={motionPresets.springSoft}
    >
      <nav
        className={cn(
          glassStyles.panelSoft,
          glassDecor.sheen,
          glassDecor.edge,
          "flex flex-col gap-2 rounded-[32px] p-2"
        )}
        aria-label="Sidebar navigation"
      >
        {items.map((item) => {
          const active = value === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              onClick={() => onChange(item.id)}
              className={cn(
                "group inline-flex h-12 w-12 items-center justify-center rounded-full border text-white/90 transition-all duration-300",
                active
                  ? "border-white/25 bg-white/18 shadow-[0_10px_26px_rgba(0,0,0,0.25)]"
                  : "border-white/10 bg-white/6 hover:bg-white/12"
              )}
              whileHover={{ y: -2, scale: 1.04 }}
              whileTap={{ scale: 0.96 }}
              transition={motionPresets.spring}
              aria-label={item.label}
              title={item.label}
            >
              <span className="h-5 w-5">{item.icon}</span>
            </motion.button>
          );
        })}
      </nav>
    </motion.aside>
  );
}
