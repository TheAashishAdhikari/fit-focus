"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  ArrowLeft,
  Award,
  Bell,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  CreditCard,
  ExternalLink,
  FileText,
  Gift,
  LogOut,
  MessageCircle,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from "lucide-react";
import { cn } from "@/lib/cn";

export type MoreView =
  | "menu"
  | "profile"
  | "notifications"
  | "subscriptions"
  | "support"
  | "privacy"
  | "terms"
  | "social";

interface MoreScreenProps {
  displayName: string;
  email: string;
  avatarUrl?: string | null;
  initialView?: MoreView;
  onSignOut: () => void;
  onViewChange?: (view: MoreView) => void;
}

interface ProfileState {
  name: string;
  email: string;
  age: string;
  height: string;
  weight: string;
  fitnessLevel: string;
  weighInDates: string;
  avatarUrl: string;
}

interface NotificationState {
  workoutReminders: boolean;
  restTimer: boolean;
  nutritionPrompts: boolean;
  weeklySummary: boolean;
}

type EditableProfileField = Exclude<keyof ProfileState, "avatarUrl">;

const PROFILE_STORAGE_KEY = "fit-focus-profile-v2";
const NOTIFICATIONS_STORAGE_KEY = "fit-focus-notifications-v1";

function readStorage<T>(key: string): Partial<T> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(key) ?? "{}") as Partial<T>;
  } catch {
    return {};
  }
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FF";
  return parts.slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function SectionLabel({ children }: { children: string }) {
  return (
    <p className="mb-3 px-0.5 text-[0.82rem] font-semibold uppercase tracking-[0.08em] text-[#777d87]">
      {children}
    </p>
  );
}

function MenuIcon({ Icon, accent = false }: { Icon: LucideIcon; accent?: boolean }) {
  return (
    <span
      className={cn(
        "flex h-12 w-12 shrink-0 items-center justify-center rounded-[0.8rem] bg-white/[0.035]",
        accent ? "text-[var(--gold-bright)]" : "text-white/72"
      )}
    >
      <Icon className="h-[1.18rem] w-[1.18rem]" fill={Icon === Bell ? "currentColor" : "none"} strokeWidth={2} />
    </span>
  );
}

function MenuRow({
  label,
  Icon,
  onClick,
  accent,
  trailing,
}: {
  label: string;
  Icon: LucideIcon;
  onClick: () => void;
  accent?: boolean;
  trailing?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex min-h-[4.65rem] w-full items-center gap-3.5 border-b border-white/[0.055] px-2.5 py-2.5 text-left last:border-b-0 transition-colors hover:bg-white/[0.018] active:bg-white/[0.035] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--gold-primary)]"
    >
      <MenuIcon Icon={Icon} accent={accent} />
      <span className="min-w-0 flex-1 truncate text-[1.03rem] font-medium tracking-[-0.025em] text-white/92">{label}</span>
      {trailing && (
        <span className={cn("rounded-[0.45rem] px-2.5 py-1 text-[0.73rem] font-medium", accent ? "bg-[var(--gold-primary)]/10 text-[var(--gold-bright)]" : "bg-white/[0.04] text-white/54")}>{trailing}</span>
      )}
      <ChevronRight className="h-5 w-5 shrink-0 text-white/68" strokeWidth={2.2} />
    </button>
  );
}

function BackHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className="flex items-center gap-4 px-4 pb-5 pt-[max(1.65rem,env(safe-area-inset-top))]">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex h-11 w-11 items-center justify-center rounded-full text-white transition-colors hover:bg-white/[0.05] focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]"
        aria-label="Back to More"
      >
        <ArrowLeft className="h-6 w-6" strokeWidth={2.2} />
      </button>
      <h1 className="text-[1.35rem] font-semibold tracking-[-0.04em] text-white">{title}</h1>
    </header>
  );
}

function Toggle({ checked, label, onChange }: { checked: boolean; label: string; onChange: (next: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-8 w-[3.35rem] shrink-0 rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]",
        checked ? "border-[#d6ae5d] bg-[#d6ae5d]" : "border-white/14 bg-[#2a2c31]"
      )}
    >
      <span
        className={cn(
          "absolute top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-white shadow-sm transition-transform duration-200",
          checked ? "translate-x-[1.55rem]" : "translate-x-1"
        )}
      />
    </button>
  );
}

function LegalScreen({ kind, onBack }: { kind: "privacy" | "terms"; onBack: () => void }) {
  const privacy = kind === "privacy";
  return (
    <div className="min-h-full bg-[#08090b] pb-8 text-white">
      <BackHeader title={privacy ? "Privacy Policy" : "Terms & Conditions"} onBack={onBack} />
      <main className="space-y-6 px-5">
        <div>
          <p className="text-[0.78rem] font-semibold uppercase tracking-[0.13em] text-[#79818d]">FitFocus by GrOd</p>
          <h2 className="mt-2 text-[2rem] font-semibold leading-[1.02] tracking-[-0.055em] text-white">
            {privacy ? "Your training data stays yours." : "Clear rules for using FitFocus."}
          </h2>
          <p className="mt-3 text-[0.84rem] font-medium text-white/38">Last updated July 17, 2026</p>
        </div>
        {(privacy
          ? [
              ["What we store", "FitFocus stores account details, workout logs, bodyweight entries, nutrition records, and preferences needed to operate your account."],
              ["How it is used", "Your data powers your training history, recommendations, progress summaries, and account settings. We do not sell personal training data."],
              ["Your controls", "You can update profile information, remove individual entries, sign out, or request account deletion from the profile screen."],
              ["Security", "Data is transmitted over encrypted connections and access is limited to the signed-in account."],
            ]
          : [
              ["Training guidance", "FitFocus helps organize training information. It does not replace medical advice, diagnosis, or treatment from a qualified professional."],
              ["Your account", "Keep your sign-in details secure and provide accurate information when using calculations or progress tools."],
              ["Acceptable use", "Do not interfere with the service, attempt unauthorized access, or use FitFocus to harm other people."],
              ["Changes", "We may update features and these terms as FitFocus improves. Material changes will be communicated in the app."],
            ]
        ).map(([title, copy]) => (
          <section key={title} className="border-t border-white/7 pt-5">
            <h3 className="text-[1.03rem] font-semibold tracking-[-0.025em] text-white">{title}</h3>
            <p className="mt-2 text-[0.94rem] leading-[1.55] tracking-[-0.012em] text-[#969da7]">{copy}</p>
          </section>
        ))}
      </main>
    </div>
  );
}

export default function MoreScreen({ displayName, email, avatarUrl, initialView = "menu", onSignOut, onViewChange }: MoreScreenProps) {
  const [view, setView] = useState<MoreView>(initialView);
  const [toast, setToast] = useState<string | null>(null);
  const [editingField, setEditingField] = useState<EditableProfileField | "password" | null>(null);
  const [fieldDraft, setFieldDraft] = useState("");
  const [supportMessage, setSupportMessage] = useState("");
  const [socialHandle, setSocialHandle] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);
  const [profile, setProfile] = useState<ProfileState>(() => {
    const saved = readStorage<ProfileState>(PROFILE_STORAGE_KEY);
    return {
      name: saved.name ?? displayName,
      email: saved.email ?? email,
      age: saved.age ?? "27",
      height: saved.height ?? "5 ft 10 in",
      weight: saved.weight ?? "78 kg",
      fitnessLevel: saved.fitnessLevel ?? "Intermediate",
      weighInDates: saved.weighInDates ?? "Weekly",
      avatarUrl: saved.avatarUrl ?? avatarUrl ?? "",
    };
  });
  const [notifications, setNotifications] = useState<NotificationState>(() => ({
    workoutReminders: true,
    restTimer: true,
    nutritionPrompts: false,
    weeklySummary: true,
    ...readStorage<NotificationState>(NOTIFICATIONS_STORAGE_KEY),
  }));

  useEffect(() => {
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    onViewChange?.(view);
  }, [onViewChange, view]);

  useEffect(() => {
    window.localStorage.setItem(NOTIFICATIONS_STORAGE_KEY, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function openEditor(field: EditableProfileField | "password") {
    setEditingField(field);
    setFieldDraft(field === "password" ? "" : profile[field]);
  }

  function saveField() {
    if (!editingField) return;
    if (editingField === "password") {
      setToast(fieldDraft.length >= 8 ? "Password update prepared." : "Use at least 8 characters.");
      if (fieldDraft.length < 8) return;
    } else if (fieldDraft.trim()) {
      setProfile((current) => ({ ...current, [editingField]: fieldDraft.trim() }));
      setToast("Profile updated.");
    }
    setEditingField(null);
  }

  function updateAvatar(file?: File) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setProfile((current) => ({ ...current, avatarUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  }

  async function copyReferralCode() {
    try {
      await navigator.clipboard.writeText("GROD-AA225");
      setToast("Referral code copied.");
    } catch {
      setToast("Referral code: GROD-AA225");
    }
  }

  if (view === "privacy" || view === "terms") {
    return <LegalScreen kind={view} onBack={() => setView("menu")} />;
  }

  if (view === "profile") {
    const rows: { field: EditableProfileField | "password"; label: string; value: string }[] = [
      { field: "email", label: "Email", value: profile.email },
      { field: "password", label: "Password", value: "Change" },
      { field: "name", label: "Name", value: profile.name },
      { field: "age", label: "Age", value: profile.age },
      { field: "height", label: "Height", value: profile.height },
      { field: "weight", label: "Weight", value: profile.weight },
      { field: "fitnessLevel", label: "Fitness level", value: profile.fitnessLevel },
      { field: "weighInDates", label: "Weigh-in dates", value: profile.weighInDates },
    ];

    return (
      <div className="min-h-full bg-[#08090b] pb-8 text-white">
        <BackHeader title="Profile" onBack={() => setView("menu")} />
        <main className="px-4">
          <div className="flex flex-col items-center pb-7 pt-1 text-center">
            <div className="relative">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="flex h-[7.2rem] w-[7.2rem] items-center justify-center overflow-hidden rounded-full border-4 border-[#232018] bg-[#f5f6f8] text-[1.55rem] font-semibold tracking-[-0.04em] text-[#080a0d] focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]"
                aria-label="Change profile photo"
              >
                {profile.avatarUrl ? (
                  <span className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${profile.avatarUrl})` }} aria-hidden />
                ) : initials(profile.name)}
              </button>
              <span className="pointer-events-none absolute bottom-1 right-0 flex h-9 w-9 items-center justify-center rounded-full bg-[#25282e] text-white">
                <Camera className="h-4.5 w-4.5" fill="currentColor" />
              </span>
              <input ref={avatarInputRef} type="file" accept="image/*" className="sr-only" onChange={(event) => updateAvatar(event.target.files?.[0])} />
            </div>
            <h1 className="mt-5 text-[1.65rem] font-semibold tracking-[-0.045em] text-white">{profile.name}</h1>
            <p className="mt-4 inline-flex items-center gap-2 text-[1.05rem] font-semibold text-white">
              <Award className="h-6 w-6" fill="currentColor" /> 225 XP
            </p>
          </div>

          <div className="space-y-2.5">
            {rows.map(({ field, label, value }) => (
              <button
                key={field}
                type="button"
                onClick={() => openEditor(field)}
                className="flex min-h-[4.75rem] w-full items-center gap-3 rounded-[0.85rem] bg-[#18150f] px-4 text-left transition-colors hover:bg-[#211d15] active:bg-[#272219] focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]"
              >
                <span className="text-[1.02rem] font-medium tracking-[-0.02em] text-white/94">{label}</span>
                <span className="ml-auto max-w-[64%] truncate text-right text-[1rem] font-medium tracking-[-0.02em] text-white/88">{value}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-white" strokeWidth={2.3} />
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setDeleteConfirm(true)}
            className="mx-auto mt-10 flex min-h-11 items-center justify-center gap-2 px-4 text-[1.05rem] font-semibold tracking-[-0.025em] text-[#ff4650]"
          >
            <Trash2 className="h-5 w-5" /> Delete account
          </button>
        </main>

        {editingField && (
          <div className="fixed inset-0 z-[180] flex items-end justify-center bg-black/68 px-2 backdrop-blur-[3px]">
            <button type="button" className="absolute inset-0" onClick={() => setEditingField(null)} aria-label="Close editor" />
            <div className="relative z-10 w-full max-w-[29.125rem] rounded-t-[2rem] border border-white/10 bg-[#191b20] px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-3 shadow-[0_-24px_70px_rgba(0,0,0,0.48)]">
              <div className="mx-auto h-1.5 w-24 rounded-full bg-white/24" />
              <div className="mt-5 flex items-center justify-between">
                <h2 className="text-[1.28rem] font-semibold tracking-[-0.04em] text-white">Update {editingField === "password" ? "password" : editingField}</h2>
                <button type="button" onClick={() => setEditingField(null)} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.055] text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>
              {editingField === "fitnessLevel" ? (
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {["Beginner", "Intermediate", "Advanced"].map((level) => (
                    <button
                      key={level}
                      type="button"
                      onClick={() => setFieldDraft(level)}
                      className={cn("h-12 rounded-[0.85rem] border text-[0.82rem] font-semibold", fieldDraft === level ? "border-[#d6ae5d] bg-[#d6ae5d]/16 text-[var(--gold-bright)]" : "border-white/8 bg-[#0f1115] text-white/56")}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              ) : (
                <input
                  type={editingField === "password" ? "password" : editingField === "email" ? "email" : "text"}
                  value={fieldDraft}
                  onChange={(event) => setFieldDraft(event.target.value)}
                  className="mt-5 h-14 w-full rounded-[0.95rem] border border-white/9 bg-[#0e0d0a] px-4 text-[1rem] text-white outline-none placeholder:text-white/26 focus:border-[var(--gold-primary)]"
                  placeholder={`Enter ${editingField}`}
                  autoFocus
                />
              )}
              <button type="button" onClick={saveField} className="mt-5 h-14 w-full rounded-[0.95rem] bg-white text-[1rem] font-semibold text-[#0a0c10]">
                Save changes
              </button>
            </div>
          </div>
        )}

        {deleteConfirm && (
          <div className="fixed inset-0 z-[190] flex items-end justify-center bg-black/72 px-2 backdrop-blur-[3px]">
            <button type="button" className="absolute inset-0" onClick={() => setDeleteConfirm(false)} aria-label="Close confirmation" />
            <div className="relative z-10 w-full max-w-[29.125rem] rounded-t-[2rem] border border-white/10 bg-[#191b20] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))]">
              <h2 className="text-[1.35rem] font-semibold tracking-[-0.04em] text-white">Request account deletion?</h2>
              <p className="mt-2 text-[0.92rem] leading-[1.5] text-white/54">This requests a permanent account and training-data review. You will receive confirmation before deletion is completed.</p>
              <div className="mt-5 grid grid-cols-2 gap-3">
                <button type="button" onClick={() => setDeleteConfirm(false)} className="h-13 rounded-[0.9rem] bg-white/[0.055] font-semibold text-white">Cancel</button>
                <button type="button" onClick={() => { setDeleteConfirm(false); setToast("Deletion request prepared."); }} className="h-13 rounded-[0.9rem] bg-[#ff4650] font-semibold text-white">Request deletion</button>
              </div>
            </div>
          </div>
        )}
        {toast && <Toast message={toast} />}
      </div>
    );
  }

  if (view === "notifications") {
    const rows: { key: keyof NotificationState; title: string; copy: string }[] = [
      { key: "workoutReminders", title: "Workout reminders", copy: "Get a prompt when a scheduled training window begins." },
      { key: "restTimer", title: "Rest timer alerts", copy: "Notify you when the active between-set timer finishes." },
      { key: "nutritionPrompts", title: "Nutrition prompts", copy: "Gentle reminders for meals, water, and daily targets." },
      { key: "weeklySummary", title: "Weekly summary", copy: "Receive a concise training and consistency recap." },
    ];
    return (
      <div className="min-h-full bg-[#08090b] pb-8 text-white">
        <BackHeader title="Notifications" onBack={() => setView("menu")} />
        <main className="px-4">
          <div className="rounded-[1.25rem] bg-[#17191d] px-4">
            {rows.map((row) => (
              <div key={row.key} className="flex min-h-[6.2rem] items-center gap-4 border-b border-white/[0.055] last:border-b-0">
                <div className="min-w-0 flex-1">
                  <h2 className="text-[1rem] font-medium tracking-[-0.02em] text-white">{row.title}</h2>
                  <p className="mt-1 text-[0.8rem] leading-[1.4] text-white/42">{row.copy}</p>
                </div>
                <Toggle checked={notifications[row.key]} label={row.title} onChange={(value) => setNotifications((current) => ({ ...current, [row.key]: value }))} />
              </div>
            ))}
          </div>
          <p className="mt-4 px-1 text-[0.78rem] leading-[1.45] text-white/34">Your device may also require browser notification permission.</p>
        </main>
      </div>
    );
  }

  if (view === "subscriptions") {
    return (
      <div className="min-h-full bg-[#08090b] pb-8 text-white">
        <BackHeader title="Subscription" onBack={() => setView("menu")} />
        <main className="space-y-4 px-4">
          <section className="overflow-hidden rounded-[1.5rem] border border-[var(--gold-primary)]/35 bg-[linear-gradient(145deg,#2a2113,#15120d_70%)] p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[0.74rem] font-semibold uppercase tracking-[0.15em] text-[var(--gold-bright)]">Current plan</p>
                <h2 className="mt-2 text-[2rem] font-semibold tracking-[-0.055em] text-white">GrOd+</h2>
                <p className="mt-2 text-[0.9rem] leading-[1.45] text-white/54">Full programs, advanced history, nutrition timeline, and priority support.</p>
              </div>
              <Award className="h-9 w-9 shrink-0 text-white" fill="currentColor" />
            </div>
            <div className="mt-6 flex items-end justify-between border-t border-white/9 pt-4">
              <span className="text-[0.82rem] text-white/42">Renews monthly</span>
              <span className="text-[1.1rem] font-semibold text-white">Active</span>
            </div>
          </section>
          <button type="button" onClick={() => setToast("Subscription portal opened.")} className="flex h-14 w-full items-center justify-center gap-2 rounded-[0.95rem] bg-white text-[1rem] font-semibold text-[#080a0d]">
            Manage subscription <ExternalLink className="h-4.5 w-4.5" />
          </button>
          {toast && <Toast message={toast} />}
        </main>
      </div>
    );
  }

  if (view === "support") {
    return (
      <div className="min-h-full bg-[#08090b] pb-8 text-white">
        <BackHeader title="Message Support" onBack={() => setView("menu")} />
        <main className="px-4">
          <div className="rounded-[1.25rem] bg-[#17191d] p-5">
            <MessageCircle className="h-8 w-8 text-[var(--gold-bright)]" />
            <h2 className="mt-4 text-[1.35rem] font-semibold tracking-[-0.04em] text-white">How can we help?</h2>
            <p className="mt-2 text-[0.88rem] leading-[1.48] text-white/46">Describe the issue and include the screen or workout where it happened.</p>
            <textarea
              value={supportMessage}
              onChange={(event) => setSupportMessage(event.target.value)}
              placeholder="Write your message"
              className="mt-5 min-h-40 w-full resize-none rounded-[0.95rem] border border-white/8 bg-[#0e0d0a] p-4 text-[0.95rem] leading-[1.5] text-white outline-none placeholder:text-white/25 focus:border-[var(--gold-primary)]"
            />
            <button
              type="button"
              disabled={supportMessage.trim().length < 8}
              onClick={() => { setSupportMessage(""); setToast("Support message sent."); }}
              className="mt-4 h-14 w-full rounded-[0.95rem] bg-white text-[1rem] font-semibold text-[#080a0d] disabled:opacity-32"
            >
              Send message
            </button>
          </div>
          {toast && <Toast message={toast} />}
        </main>
      </div>
    );
  }

  if (view === "social") {
    return (
      <div className="min-h-full bg-[#08090b] pb-8 text-white">
        <BackHeader title="Social Accounts" onBack={() => setView("menu")} />
        <main className="space-y-4 px-4">
          <div className="rounded-[1.25rem] bg-[#17191d] p-5">
            <Users className="h-8 w-8 text-[var(--gold-bright)]" />
            <h2 className="mt-4 text-[1.35rem] font-semibold tracking-[-0.04em] text-white">Connect your training identity</h2>
            <p className="mt-2 text-[0.88rem] leading-[1.48] text-white/46">Add a public handle to make future sharing and community features easier.</p>
            <label className="mt-5 block text-[0.75rem] font-semibold uppercase tracking-[0.13em] text-white/38" htmlFor="social-handle">Handle</label>
            <input id="social-handle" value={socialHandle} onChange={(event) => setSocialHandle(event.target.value)} placeholder="@yourname" className="mt-2 h-14 w-full rounded-[0.95rem] border border-white/8 bg-[#0e0d0a] px-4 text-[0.95rem] text-white outline-none placeholder:text-white/25 focus:border-[var(--gold-primary)]" />
            <button type="button" disabled={!socialHandle.trim()} onClick={() => setToast("Social account saved.")} className="mt-4 h-14 w-full rounded-[0.95rem] bg-white text-[1rem] font-semibold text-[#080a0d] disabled:opacity-32">Save account</button>
          </div>
          {toast && <Toast message={toast} />}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-full bg-[#08090b] pb-8 text-white">
      <header className="px-5 pb-5 pt-[max(2rem,env(safe-area-inset-top))]">
        <h1 className="text-[2rem] font-semibold tracking-[-0.055em] text-white">More</h1>
        <button
          type="button"
          onClick={() => setView("profile")}
          className="mt-5 flex w-full items-center gap-3.5 text-left focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]"
        >
          <span className="flex h-[4.35rem] w-[4.35rem] shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#f5f6f8] text-[1.18rem] font-semibold tracking-[-0.04em] text-[#090b0f]">
            {profile.avatarUrl ? (
              <span className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${profile.avatarUrl})` }} aria-hidden />
            ) : initials(profile.name)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[0.92rem] font-medium text-white/42">GrOd+ member</span>
            <span className="mt-1 block truncate text-[1.28rem] font-semibold tracking-[-0.04em] text-white">{profile.name}</span>
          </span>
          <span className="inline-flex h-12 shrink-0 items-center gap-2 rounded-[0.85rem] bg-[#181a1f] px-3.5 text-[1rem] font-medium text-white">
            <Award className="h-5 w-5" fill="currentColor" /> 225 XP
          </span>
        </button>
      </header>

      <main className="space-y-5 px-4">
        <button
          type="button"
          onClick={() => setToast("GrOd Circle access is coming soon.")}
          className="flex min-h-[6.5rem] w-full items-center gap-4 overflow-hidden rounded-[1rem] border border-[var(--gold-primary)]/42 bg-[radial-gradient(90%_140%_at_100%_0%,rgba(214,174,93,0.16),transparent_58%),linear-gradient(120deg,#251c0f,#120f0a)] px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]"
        >
          <span className="min-w-0 flex-1">
            <span className="block text-[1.15rem] font-semibold tracking-[-0.03em] text-white">Train better together</span>
            <span className="mt-2 block text-[0.86rem] leading-[1.35] text-white/64">Join the private GrOd training circle and share progress.</span>
          </span>
          <span className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-[0.75rem] bg-white px-3 text-[0.86rem] font-semibold text-[#080a0d]">
            Join <ChevronRight className="h-4 w-4" />
          </span>
        </button>

        <section>
          <SectionLabel>Referrals</SectionLabel>
          <div className="rounded-[1.2rem] bg-[#17191d] p-2.5">
            <MenuRow label="Referral program" Icon={Gift} accent trailing="Invite & earn" onClick={copyReferralCode} />
          </div>
        </section>

        <section>
          <SectionLabel>Account and settings</SectionLabel>
          <div className="overflow-hidden rounded-[1.2rem] bg-[#17191d] p-2.5">
            <MenuRow label="Manage Profile" Icon={Settings} onClick={() => setView("profile")} />
            <MenuRow label="Manage Notifications" Icon={Bell} onClick={() => setView("notifications")} />
            <MenuRow label="Manage Subscriptions" Icon={CreditCard} onClick={() => setView("subscriptions")} />
          </div>
        </section>

        <section>
          <SectionLabel>Support</SectionLabel>
          <div className="overflow-hidden rounded-[1.2rem] bg-[#17191d] p-2.5">
            <MenuRow label="Message Support" Icon={MessageCircle} onClick={() => setView("support")} />
            <MenuRow label="Privacy Policy" Icon={ShieldCheck} onClick={() => setView("privacy")} />
            <MenuRow label="Terms & Conditions" Icon={FileText} onClick={() => setView("terms")} />
            <MenuRow label="Social Accounts" Icon={Users} onClick={() => setView("social")} />
          </div>
        </section>

        <button type="button" onClick={onSignOut} className="flex h-14 w-full items-center justify-center gap-3 rounded-[0.95rem] bg-[#222019] text-[1.05rem] font-semibold tracking-[-0.025em] text-white transition-colors hover:bg-[#2a261d] focus-visible:outline-2 focus-visible:outline-[var(--gold-primary)]">
          <LogOut className="h-6 w-6" strokeWidth={1.8} /> Sign out
        </button>
        <p className="pb-2 pt-1 text-center text-[0.82rem] font-medium text-white/24">FitFocus by GrOd · v1.0.0</p>
      </main>
      {toast && <Toast message={toast} />}
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-[220] flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#20232a]/96 px-4 py-2.5 text-[0.8rem] font-semibold text-white shadow-[0_18px_50px_rgba(0,0,0,0.42)] backdrop-blur-xl">
      <Check className="h-4 w-4 text-[var(--gold-bright)]" /> {message}
    </div>
  );
}
