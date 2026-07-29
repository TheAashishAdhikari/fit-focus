export const glassStyles = {
  panel:
    "relative overflow-hidden rounded-[36px] border border-white/16 bg-white/10 supports-[backdrop-filter]:bg-white/10 backdrop-blur-[34px] shadow-[0_26px_74px_rgba(0,0,0,0.22)]",
  panelSoft:
    "relative overflow-hidden rounded-[32px] border border-white/14 bg-white/8 supports-[backdrop-filter]:bg-white/8 backdrop-blur-2xl shadow-[0_20px_54px_rgba(0,0,0,0.18)]",
  control:
    "relative isolate overflow-hidden rounded-full border border-white/16 bg-white/12 supports-[backdrop-filter]:bg-white/12 backdrop-blur-2xl shadow-[0_14px_34px_rgba(0,0,0,0.2)]",
  controlSubtle:
    "relative isolate overflow-hidden rounded-full border border-white/13 bg-white/8 supports-[backdrop-filter]:bg-white/8 backdrop-blur-xl shadow-[0_10px_26px_rgba(0,0,0,0.16)]",
  inset:
    "rounded-[24px] border border-white/10 bg-black/10 supports-[backdrop-filter]:bg-black/10 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]",
  ringFocus:
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
} as const;

export const glassDecor = {
  sheen:
    "before:pointer-events-none before:absolute before:inset-0 before:rounded-[inherit] before:bg-[linear-gradient(132deg,rgba(255,255,255,0.3),rgba(255,255,255,0.08)_36%,transparent_62%)] before:opacity-85",
  glow:
    "after:pointer-events-none after:absolute after:inset-[1px] after:rounded-[inherit] after:bg-[radial-gradient(120%_130%_at_85%_105%,rgba(255,255,255,0.18),transparent_62%)]",
  edge:
    "shadow-[inset_0_1px_0_rgba(255,255,255,0.34)]",
} as const;

export const motionPresets = {
  spring: {
    type: "spring" as const,
    stiffness: 300,
    damping: 30,
    mass: 0.88,
  },
  springSoft: {
    type: "spring" as const,
    stiffness: 220,
    damping: 28,
    mass: 0.94,
  },
  fadeUp: {
    initial: { opacity: 0, y: 10, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: 6, filter: "blur(2px)" },
  },
  hoverLift: {
    whileHover: { y: -2, scale: 1.006 },
    whileTap: { y: 0, scale: 0.985 },
  },
} as const;
