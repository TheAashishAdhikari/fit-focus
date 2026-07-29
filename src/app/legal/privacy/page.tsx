import Link from "next/link";
import LegalDocumentContent from "@/components/legal/LegalDocumentContent";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-dvh bg-[radial-gradient(90%_58%_at_50%_-8%,rgba(var(--accent-rgb),0.11),transparent_64%),linear-gradient(180deg,#090704_0%,#050403_100%)] px-5 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))] text-white">
      <div className="mx-auto flex min-h-[calc(100dvh-max(1.25rem,env(safe-area-inset-top))-2rem)] w-full max-w-md flex-col">
        <div className="flex items-center gap-3 pb-6">
          <Link
            href="/"
            className="inline-flex h-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] px-4 text-[0.92rem] font-medium tracking-[-0.02em] text-white transition-colors hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]"
          >
            Back
          </Link>
          <p className="text-[1.1rem] font-semibold tracking-[-0.035em] text-white">Privacy Policy</p>
        </div>

        <main className="space-y-6">
          <LegalDocumentContent kind="privacy" />
        </main>
      </div>
    </div>
  );
}
