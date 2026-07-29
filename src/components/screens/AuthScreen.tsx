"use client";

import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";

interface AuthScreenProps {
  onGoogleSignIn: () => Promise<{ error: Error | null } | { error?: Error | null }>;
  hasSupabaseEnv: boolean;
  configError?: string | null;
  onEnterLocalMode?: () => void;
  allowLocalMode?: boolean;
}

const pillBase =
  "flex min-h-[52px] w-full touch-manipulation items-center justify-center gap-2.5 rounded-full px-5 text-[0.92rem] font-semibold tracking-[-0.02em] transition-transform active:scale-[0.98] disabled:opacity-45";

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("h-5 w-5 shrink-0", className)} aria-hidden>
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="rounded-[0.45rem] border border-white/8 bg-black/22 px-1.5 py-0.5 font-mono text-[0.74rem] text-white/88">
      {children}
    </code>
  );
}

export default function AuthScreen({
  onGoogleSignIn,
  hasSupabaseEnv,
  configError,
  onEnterLocalMode,
  allowLocalMode = false,
}: AuthScreenProps) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const canSignIn = hasSupabaseEnv && agreedToTerms && !pending;
  const canEnterLocalMode = Boolean(onEnterLocalMode) && !pending;

  async function handleGoogleSignIn() {
    if (!canSignIn) return;
    setPending(true);
    setMessage(null);
    const result = await onGoogleSignIn();
    const error = "error" in result ? result.error : null;
    if (error) {
      setMessage(error.message);
      setPending(false);
      return;
    }
    setMessage("Redirecting to Google...");
  }

  const errorText = configError ?? message;
  const setupMode = !hasSupabaseEnv;
  const showLocalMode = Boolean(onEnterLocalMode) && (setupMode || allowLocalMode);

  return (
    <div className="flex min-h-dvh w-full flex-col bg-[radial-gradient(96%_58%_at_50%_-12%,rgba(var(--accent-rgb),0.14),transparent_62%),linear-gradient(180deg,#090704_0%,#050403_100%)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-1 flex-col px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
        <div className="flex min-h-0 flex-1 flex-col justify-between">
          <div className="pt-3">
            <div className="flex items-center gap-3 text-white/78">
              <div className="flex shrink-0 gap-1">
                <span className="h-5 w-2 rounded-full bg-[var(--gold-bright)]" />
                <span className="h-5 w-2 rounded-full bg-[var(--gold-primary)]" />
                <span className="h-5 w-2 rounded-full bg-[var(--gold-deep)]" />
              </div>
              <p className="text-[0.74rem] font-semibold uppercase tracking-[0.24em] text-white/62">GROD SYSTEM</p>
            </div>

            <div className="pt-10">
              <p className="text-[0.82rem] font-semibold uppercase tracking-[0.16em] text-[var(--gold-bright)]/82">
                Mobile training log
              </p>
              <h1 className="mt-3 text-[2.55rem] font-semibold leading-[0.92] tracking-[-0.06em] text-white">
                Fit Focus
              </h1>
              <p className="mt-4 max-w-[24rem] text-[1rem] leading-[1.55] tracking-[-0.015em] text-white/68">
                Structured workouts, bodyweight history, and nutrition tracking in one calmer training flow.
              </p>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {["Workout logging", "Nutrition timeline", "Progress history"].map((item) => (
                <span
                  key={item}
                  className="inline-flex min-h-[2.2rem] items-center rounded-full border border-white/8 bg-white/[0.035] px-3.5 text-[0.78rem] font-medium tracking-[-0.015em] text-white/74"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-10 rounded-[1.8rem] border border-white/8 bg-[rgba(18,15,11,0.94)] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.32)] backdrop-blur-xl">
            <div className="rounded-[1.35rem] bg-[#0f0d0a] p-4">
              <p className="text-[0.78rem] font-semibold uppercase tracking-[0.14em] text-white/44">
                {setupMode ? "Local access" : "Sign in"}
              </p>
              <p className="mt-2 text-[1.18rem] font-semibold leading-[1.15] tracking-[-0.035em] text-white">
                {setupMode ? "Use local mode now, add cloud sync later." : "Continue with Google to load your training data."}
              </p>
              <p className="mt-2 text-[0.88rem] leading-[1.5] tracking-[-0.012em] text-white/58">
                {setupMode
                  ? "Fit Focus can run in this browser right away. Add Supabase later to enable Google sign-in, multi-device sync, and hosted storage."
                  : "Google sign-in opens in the same browser and returns you to FitFocus after authentication."}
              </p>

              {setupMode && (
                <div className="mt-4 rounded-[1.15rem] border border-[var(--gold-primary)]/14 bg-[var(--gold-primary)]/8 p-3.5">
                  <p className="text-[0.8rem] font-semibold tracking-[-0.015em] text-[var(--gold-bright)]">
                    Needed for Google sign-in and cloud sync
                  </p>
                  <div className="mt-2 space-y-2 text-[0.82rem] leading-[1.45] tracking-[-0.012em] text-white/70">
                    <p>
                      Add <InlineCode>NEXT_PUBLIC_SUPABASE_URL</InlineCode> and{" "}
                      <InlineCode>NEXT_PUBLIC_SUPABASE_ANON_KEY</InlineCode> to <InlineCode>.env.local</InlineCode>.
                    </p>
                    <p>
                      Run <InlineCode>supabase/migrations/20260409_init_fit_focus.sql</InlineCode> in the Supabase SQL editor.
                    </p>
                  </div>
                </div>
              )}

              <div className="mt-4">
                {showLocalMode && setupMode ? (
                  <button
                    type="button"
                    onClick={onEnterLocalMode}
                    disabled={!canEnterLocalMode}
                    className={cn(
                      pillBase,
                      "relative isolate overflow-hidden bg-[var(--gold-primary)] text-[var(--accent-contrast)] shadow-[0_10px_30px_rgba(var(--accent-rgb),0.3)] ring-1 ring-white/10 disabled:cursor-not-allowed disabled:bg-[#4f2a31] disabled:text-white/55 disabled:shadow-none"
                    )}
                  >
                    <span
                      className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_130%_at_0%_0%,rgba(var(--accent-bright-rgb),0.28),transparent_58%),radial-gradient(120%_120%_at_100%_100%,rgba(255,255,255,0.14),transparent_62%)]"
                      aria-hidden
                    />
                    <span className="relative z-[1]">Use Local Mode</span>
                  </button>
                ) : (
                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => void handleGoogleSignIn()}
                      disabled={!canSignIn}
                      className={cn(
                        pillBase,
                        "relative isolate overflow-hidden bg-[var(--apple-blue)] text-[var(--accent-contrast)] shadow-[0_10px_30px_color-mix(in_srgb,var(--apple-blue)_30%,transparent)] ring-1 ring-[var(--apple-focus)]/65 disabled:cursor-not-allowed disabled:bg-[#4f2a31] disabled:text-white/55 disabled:shadow-none"
                      )}
                    >
                      <span
                        className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_130%_at_0%_0%,color-mix(in_srgb,var(--mesh-gold)_34%,transparent),transparent_58%),radial-gradient(120%_120%_at_100%_100%,color-mix(in_srgb,white_14%,transparent),transparent_62%)]"
                        aria-hidden
                      />
                      <GoogleIcon className="relative z-[1] text-white" />
                      <span className="relative z-[1]">{pending ? "Opening Google..." : "Continue with Google"}</span>
                    </button>

                    {showLocalMode && (
                      <button
                        type="button"
                        onClick={onEnterLocalMode}
                        disabled={!canEnterLocalMode}
                        className={cn(
                          pillBase,
                          "border border-white/10 bg-white/[0.045] text-white/88 disabled:cursor-not-allowed disabled:text-white/45"
                        )}
                      >
                        Use Local Preview
                      </button>
                    )}
                  </div>
                )}
              </div>

              {errorText && !setupMode && (
                <p className="mt-3 text-[0.8rem] leading-snug text-amber-200/95">{errorText}</p>
              )}
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-3 text-left text-[0.78rem] leading-snug text-white/82">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => setAgreedToTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border border-white/45 bg-white/10 accent-[var(--apple-blue)] focus:outline-none focus:ring-2 focus:ring-[var(--apple-focus)]/55"
              />
              <span>
                I agree to the{" "}
                <Link href="/legal/terms" className="font-semibold text-[var(--apple-link-dark)] underline-offset-2 hover:underline">
                  Terms
                </Link>{" "}
                and{" "}
                <Link href="/legal/privacy" className="font-semibold text-[var(--apple-link-dark)] underline-offset-2 hover:underline">
                  Privacy Policy
                </Link>
                .
              </span>
            </label>

            <p className="mt-3 px-1 text-[0.76rem] leading-[1.45] tracking-[-0.01em] text-white/46">
              {setupMode
                ? "Local mode stores your training data in this browser only. Cloud sync unlocks automatically after Supabase is configured."
                : agreedToTerms
                  ? "You can revoke access later from your Google account settings."
                  : "Review and accept the policies to enable sign-in."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
