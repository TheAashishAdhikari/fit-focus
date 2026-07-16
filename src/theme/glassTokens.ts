/**
 * Fit Focus — Liquid Glass design tokens (web)
 *
 * Visual direction: translucent layered surfaces, soft blur, thin borders,
 * specular inner highlights, restrained accents. Light + dark adaptive.
 *
 * Usage:
 * - Prefer CSS variables from globals.css (`var(--glass-*)`) in raw CSS.
 * - Use Tailwind arbitrary values or the exported strings for className composition.
 * - Radii: 18px (controls) → 28px (hero / sheets). See `radius` below.
 */

export const glassTokens = {
  /** Semantic theme tokens used by CSS variables */
  semantic: {
    background: "var(--background)",
    backgroundSecondary: "var(--background-secondary)",
    surface: "var(--surface)",
    surfaceElevated: "var(--surface-elevated)",
    glass: "var(--glass)",
    glassBorder: "var(--glass-border)",
    glassReflection: "var(--glass-reflection)",
    glassInnerShadow: "var(--glass-inner-shadow)",
    textPrimary: "var(--text-primary)",
    textSecondary: "var(--text-secondary)",
    textMuted: "var(--text-muted)",
    accent: "var(--accent)",
    accentSoft: "var(--accent-soft)",
    success: "var(--success)",
    warning: "var(--warning)",
    ring: "var(--ring)",
    shadow: "var(--shadow)",
    // Apple spec aliases (incremental adoption layer)
    appleBlack: "var(--apple-black)",
    appleLightBackground: "var(--apple-light-bg)",
    appleTextDark: "var(--apple-text-dark)",
    appleBlue: "var(--apple-blue)",
    appleLinkLight: "var(--apple-link-light)",
    appleLinkDark: "var(--apple-link-dark)",
    appleFocus: "var(--apple-focus)",
    appleCardShadow: "var(--apple-shadow-card)",
    appleNavGlass: "var(--apple-nav-glass)",
  },

  /** Apple typography alias tokens (for component-level migration) */
  appleTypography: {
    fontDisplay: "var(--apple-font-display)",
    fontText: "var(--apple-font-text)",
    tracking56: "var(--apple-tracking-56)",
    tracking17: "var(--apple-tracking-17)",
    tracking14: "var(--apple-tracking-14)",
    tracking12: "var(--apple-tracking-12)",
    lineHeightHero: "var(--apple-lh-hero)",
    lineHeightTight: "var(--apple-lh-tight)",
    lineHeightBody: "var(--apple-lh-body)",
  },

  /** Base corner radii — Apple-like continuous curves */
  radius: {
    sm: "1.125rem", // 18px — inputs, small chips
    md: "1.375rem", // 22px — cards, buttons
    lg: "1.75rem", // 28px — featured hero, sheets
    pill: "9999px",
  },

  /** Blur strengths — keep moderate for mobile GPU; avoid stacking many blurs */
  blur: {
    sm: "12px",
    md: "20px",
    lg: "28px",
    xl: "40px",
  },

  /** Shadow tiers — soft elevation, no harsh drops */
  shadow: {
    sm: "0 4px 16px rgba(15, 23, 42, 0.06)",
    md: "0 8px 32px rgba(15, 23, 42, 0.08)",
    lg: "0 16px 48px rgba(15, 23, 42, 0.1)",
    darkSm: "0 8px 32px rgba(0, 0, 0, 0.45)",
    darkMd: "0 12px 40px rgba(0, 0, 0, 0.55)",
  },

  /** Semantic spacing rhythm (px) — generous touch, one-hand mobile */
  space: {
    pageX: "1.25rem", // 20px horizontal page gutter
    section: "1rem", // 16px between stacked sections
    cardPad: "1.25rem", // 20px inside cards
    tapMin: "44px", // minimum tap target (Apple HIG)
  },

  /** Accent — use sparingly for completion / positive actions */
  accent: {
    mint: "rgb(52 211 153)", // emerald-400-ish
    mintDark: "rgb(16 185 129)",
  },
} as const;

export type GlassTokenKey = keyof typeof glassTokens;
