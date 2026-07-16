# Fit Focus Context

## Project
- Stack: Next.js 16 + React 19 + TypeScript + Tailwind.
- App type: fitness tracker with Supabase auth/data.
- Main app shell: glass-style mobile-first UI.

## Current Auth Direction
- Auth is Google-only OAuth.
- Removed email/password sign-in and sign-up UI paths.
- Auth screen uses centered "Fit Focus" branding on a plain dark background.

## Dashboard UI Direction
- Quick stats use standalone glass circles (no outer pill container).
- Training Days and Weak Point open in a stacked bottom sheet.
- Toggle rows are refined to "liquid glass" style with smooth motion and clearer active state.
- Bottom sheet and backdrop use synchronized easing/timing for smoother animation.

## Training Days Sheet (latest)
- Compact layout with reduced spacing and smaller typography.
- Removed "Pick a day" and "Day overview" labels.
- Exercise list is denser, with smaller text and no row dividers.
- Day unlock guidance remains as a short footnote.

## Weak Point Sheet (latest)
- Same compact treatment as training sheet.
- Removed extra section heading noise.
- Smaller text and tighter spacing.
- No row dividers between weak-point items.

## Notes
- `public/auth-hero.png` is currently unused.
- Build is passing after recent UI/auth changes.
