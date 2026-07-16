"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";

interface AuthScreenProps {
  onGoogleSignIn: () => Promise<{ error: Error | null } | { error?: Error | null }>;
  configError?: string | null;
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

export default function AuthScreen({ onGoogleSignIn, configError }: AuthScreenProps) {
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  async function handleGoogleSignIn() {
    if (!agreedToTerms) {
      setMessage("Please agree to the Terms and Privacy Policy.");
      return;
    }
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

  return (
    <div className="flex min-h-dvh w-full flex-col bg-zinc-950">
      <div className="flex min-h-dvh flex-1 flex-col px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))]">
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="flex flex-1 flex-col items-center justify-center px-2 text-center">
            <h1 className="text-[clamp(2.25rem,9vw,3.75rem)] font-bold uppercase leading-none tracking-[0.18em] text-white">
              Fit Focus
            </h1>
            <p className="mx-auto mt-5 max-w-[20rem] text-base font-normal leading-relaxed text-white/75 sm:text-[1.05rem]">
              Be calm and focused with every rep.
            </p>
          </div>

          <div className="flex w-full max-w-md shrink-0 flex-col gap-3 self-center">
            <button
              type="button"
              onClick={() => void handleGoogleSignIn()}
              disabled={pending}
              className={cn(
                pillBase,
                "relative isolate overflow-hidden glass-surface-strong glass-inner-shine bg-[var(--apple-blue)] text-[#181105] shadow-[0_10px_30px_color-mix(in_srgb,var(--apple-blue)_30%,transparent)] ring-1 ring-[var(--apple-focus)]/65"
              )}
            >
              <span
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_130%_at_0%_0%,color-mix(in_srgb,var(--mesh-gold)_34%,transparent),transparent_58%),radial-gradient(120%_120%_at_100%_100%,color-mix(in_srgb,white_14%,transparent),transparent_62%)]"
                aria-hidden
              />
              <GoogleIcon className="relative z-[1] text-white" />
              <span className="relative z-[1]">Continue with Google</span>
            </button>

            {errorText && (
              <p className="text-center text-[0.8rem] leading-snug text-amber-200/95">{errorText}</p>
            )}
          </div>

          <label className="mx-auto mt-8 flex max-w-md cursor-pointer items-start gap-3 text-left text-[0.78rem] leading-snug text-white/82">
            <input
              type="checkbox"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border border-white/45 bg-white/10 accent-[var(--apple-blue)] focus:outline-none focus:ring-2 focus:ring-[var(--apple-focus)]/55"
            />
            <span>
              I&apos;ve read and agreed with{" "}
              <a href="#" className="font-semibold text-[var(--apple-link-dark)] underline-offset-2 hover:underline">
                Terms
              </a>{" "}
              and{" "}
              <a href="#" className="font-semibold text-[var(--apple-link-dark)] underline-offset-2 hover:underline">
                Privacy Policy
              </a>
              .
            </span>
          </label>
        </div>
      </div>
    </div>
  );
}
