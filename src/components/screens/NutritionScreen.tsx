"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Barcode,
  CalendarDays,
  ChefHat,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Flame,
  Grid2x2Plus,
  NotebookPen,
  Plus,
  Search,
  Settings,
  Star,
  X,
} from "lucide-react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { NutritionEntry } from "@/types/fitness";

type NutritionSettingsTab = "macros" | "timeline";
type SearchMode = "search" | "scan" | "favorites" | "quick" | "recipes";
type MacroPresetId = "custom" | "fat-loss" | "maintenance" | "bulking";
export type NutritionPreviewState =
  | "home"
  | "settings-macros"
  | "settings-timeline"
  | "calendar"
  | "search"
  | "scan"
  | "favorites"
  | "quick"
  | "recipes";

interface MacroTarget {
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
}

interface MacroPreset extends MacroTarget {
  id: MacroPresetId;
  label: string;
  description: string;
}

interface FoodItem extends MacroTarget {
  id: string;
  name: string;
  detail: string;
  category: "quick" | "favorite" | "recipe" | "database";
}

interface MealLog extends FoodItem {
  slotHour: number;
  createdAt: string;
}

interface NutritionDayState {
  presetId: MacroPresetId;
  customTarget: MacroTarget;
  hideEmptySlots: boolean;
  startHour: number;
  endHour: number;
  notes: string;
  meals: MealLog[];
}

interface NutritionPersistedState {
  days: Record<string, NutritionDayState>;
}

const PERSISTENCE_KEY = "fit-focus-nutrition-v3";

const MACRO_PRESETS: MacroPreset[] = [
  {
    id: "custom",
    label: "Custom",
    calories: 2536,
    protein: 82,
    fat: 123,
    carbs: 276,
    description: "Set a target that matches your own training week and appetite.",
  },
  {
    id: "fat-loss",
    label: "Fat loss",
    calories: 1836,
    protein: 136,
    fat: 63,
    carbs: 170,
    description: "Tighter calories for leaning out, while still covering recovery and training output.",
  },
  {
    id: "maintenance",
    label: "Maintenance",
    calories: 2136,
    protein: 118,
    fat: 82,
    carbs: 234,
    description: "A steady baseline for holding weight and keeping gym performance consistent.",
  },
  {
    id: "bulking",
    label: "Bulking",
    calories: 2536,
    protein: 82,
    fat: 123,
    carbs: 276,
    description: "A higher-energy setup built for growth blocks, bigger sessions, and repeated volume.",
  },
];

const FOOD_DATABASE: FoodItem[] = [
  {
    id: "food-greek-yogurt",
    name: "Greek yogurt bowl",
    detail: "1 bowl · dairy",
    calories: 220,
    protein: 20,
    fat: 7,
    carbs: 19,
    category: "favorite",
  },
  {
    id: "food-protein-oats",
    name: "Protein oats",
    detail: "1 serving · breakfast",
    calories: 410,
    protein: 29,
    fat: 11,
    carbs: 48,
    category: "quick",
  },
  {
    id: "food-egg-wrap",
    name: "Egg white wrap",
    detail: "1 wrap · quick meal",
    calories: 330,
    protein: 28,
    fat: 9,
    carbs: 33,
    category: "quick",
  },
  {
    id: "food-chicken-rice",
    name: "Chicken and rice",
    detail: "1 bowl · lunch",
    calories: 560,
    protein: 42,
    fat: 14,
    carbs: 62,
    category: "database",
  },
  {
    id: "food-salmon-potato",
    name: "Salmon and potato",
    detail: "1 plate · dinner",
    calories: 610,
    protein: 39,
    fat: 23,
    carbs: 58,
    category: "database",
  },
  {
    id: "food-steak-burrito",
    name: "Steak burrito bowl",
    detail: "1 bowl · takeout",
    calories: 700,
    protein: 36,
    fat: 24,
    carbs: 78,
    category: "database",
  },
  {
    id: "food-berries-shake",
    name: "Berry whey shake",
    detail: "1 bottle · post workout",
    calories: 280,
    protein: 32,
    fat: 4,
    carbs: 24,
    category: "favorite",
  },
  {
    id: "food-turkey-sandwich",
    name: "Turkey sandwich",
    detail: "1 sandwich · snack",
    calories: 370,
    protein: 26,
    fat: 10,
    carbs: 40,
    category: "database",
  },
  {
    id: "food-rice-cakes",
    name: "Rice cakes and honey",
    detail: "2 cakes · pre workout",
    calories: 190,
    protein: 4,
    fat: 2,
    carbs: 39,
    category: "quick",
  },
  {
    id: "food-avocado-toast",
    name: "Avocado toast",
    detail: "2 slices · breakfast",
    calories: 340,
    protein: 10,
    fat: 16,
    carbs: 38,
    category: "database",
  },
];

const TOOLBAR_MODES: Array<{ id: SearchMode; label: string; icon: typeof Search }> = [
  { id: "search", label: "Search", icon: Search },
  { id: "scan", label: "Scan", icon: Barcode },
  { id: "favorites", label: "Favorites", icon: Star },
  { id: "quick", label: "Quick add", icon: NotebookPen },
  { id: "recipes", label: "Recipes", icon: ChefHat },
];

function cloneDate(value: Date) {
  return new Date(value.getTime());
}

function createTodayReference() {
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return today;
}

function buildNutritionStorageKey(scope: string) {
  return `${PERSISTENCE_KEY}:${scope}`;
}

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FF";
  return parts.slice(0, 2).map((part) => part[0]).join("").toUpperCase();
}

function startOfDay(date: Date) {
  const next = cloneDate(date);
  next.setHours(0, 0, 0, 0);
  return next;
}

function addDays(date: Date, amount: number) {
  const next = cloneDate(date);
  next.setDate(next.getDate() + amount);
  return next;
}

function startOfWeek(date: Date) {
  const next = startOfDay(date);
  const day = next.getDay();
  const mondayOffset = day === 0 ? -6 : 1 - day;
  return addDays(next, mondayOffset);
}

function monthStart(date: Date) {
  const next = startOfDay(date);
  next.setDate(1);
  return next;
}

function formatDayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function formatHeaderDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatShortMonth(date: Date) {
  return new Intl.DateTimeFormat("en-US", { month: "long" }).format(date);
}

function formatWeekdayLong(date: Date) {
  return new Intl.DateTimeFormat("en-US", { weekday: "short" }).format(date);
}

function formatHourLabel(hour: number) {
  const suffix = hour >= 12 ? "PM" : "AM";
  const normalized = hour % 12 === 0 ? 12 : hour % 12;
  return `${normalized} ${suffix}`;
}

function defaultDayState(): NutritionDayState {
  const preset = MACRO_PRESETS.find((item) => item.id === "bulking") ?? MACRO_PRESETS[0];
  return {
    presetId: "bulking",
    customTarget: {
      calories: preset.calories,
      protein: preset.protein,
      fat: preset.fat,
      carbs: preset.carbs,
    },
    hideEmptySlots: false,
    startHour: 0,
    endHour: 23,
    notes: "",
    meals: [],
  };
}

function readPersistedState(storageKey: string): NutritionPersistedState {
  if (typeof window === "undefined") return { days: {} };
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return { days: {} };
    const parsed = JSON.parse(raw) as NutritionPersistedState;
    return parsed?.days ? parsed : { days: {} };
  } catch {
    return { days: {} };
  }
}

function getTargetForDay(state: NutritionDayState) {
  if (state.presetId === "custom") return state.customTarget;
  return MACRO_PRESETS.find((preset) => preset.id === state.presetId) ?? MACRO_PRESETS[0];
}

function macroPercent(value: number, total: number) {
  if (total <= 0) return 0;
  return Math.round((value / total) * 100);
}

function makeMealLog(food: FoodItem, slotHour: number): MealLog {
  return {
    ...food,
    slotHour,
    createdAt: new Date().toISOString(),
  };
}

function buildMonthGrid(date: Date) {
  const firstDay = monthStart(date);
  const gridStart = startOfWeek(firstDay);
  return Array.from({ length: 35 }, (_, index) => addDays(gridStart, index));
}

function useNutritionPortal() {
  return typeof document !== "undefined" ? document.body : null;
}

function NutritionOverlay({
  open,
  children,
  onClose,
  panelClassName,
}: {
  open: boolean;
  children: ReactNode;
  onClose: () => void;
  panelClassName?: string;
}) {
  const portalTarget = useNutritionPortal();

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!portalTarget) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[120] flex items-end justify-center">
          <motion.button
            type="button"
            aria-label="Dismiss nutrition overlay"
            onClick={onClose}
            className="absolute inset-0 bg-black/70"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
          />
          <motion.div
            className={cn(
              "relative z-10 flex max-h-[88dvh] w-full max-w-[29.125rem] transform-gpu flex-col rounded-t-[2.15rem] border border-[var(--gold-primary)]/10 bg-[rgba(24,21,16,0.985)] shadow-[0_-24px_64px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(var(--accent-bright-rgb),0.07)] backdrop-blur-[30px]",
              panelClassName
            )}
            initial={{ y: 58, opacity: 0.72 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 44, opacity: 0 }}
            transition={{
              y: { type: "spring", stiffness: 320, damping: 34, mass: 0.9 },
              opacity: { duration: 0.2 },
            }}
          >
            <div className="pt-2">
              <div className="mx-auto h-[6px] w-24 rounded-full bg-white/18" aria-hidden />
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    portalTarget
  );
}

function FullScreenOverlay({
  open,
  children,
}: {
  open: boolean;
  children: ReactNode;
}) {
  const portalTarget = useNutritionPortal();

  useEffect(() => {
    if (!open || typeof document === "undefined") return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  if (!portalTarget) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[125] flex justify-center bg-[#080704]"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="flex h-full w-full max-w-[29.125rem] flex-col">{children}</div>
        </motion.div>
      )}
    </AnimatePresence>,
    portalTarget
  );
}

function NutritionHeaderAction({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof Settings;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/7 bg-white/[0.03] text-white/74 transition-transform active:scale-[0.98]"
      aria-label={label}
    >
      <Icon className="h-[1.35rem] w-[1.35rem]" strokeWidth={1.85} />
    </button>
  );
}

function NutritionMetric({
  icon,
  label,
  actual,
  target,
  accentClassName,
  barClassName,
}: {
  icon: ReactNode;
  label: string;
  actual: number;
  target: number;
  accentClassName?: string;
  barClassName?: string;
}) {
  const progress = target <= 0 ? 0 : Math.min(100, (actual / target) * 100);

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-[0.72rem] font-semibold tracking-[-0.02em]">
        <span className={cn("shrink-0 text-[var(--gold-primary)]", accentClassName)}>{icon}</span>
        <span className="tabular-nums text-white/88">{actual}</span>
        <span className="text-white/28">/</span>
        <span className="tabular-nums text-white/52">{target}</span>
        <span className={cn("shrink-0 text-[1rem] leading-none", accentClassName)}>{label}</span>
      </div>
      <div className="mt-3 h-[5px] overflow-hidden rounded-full bg-white/[0.07]">
        <div className={cn("h-full rounded-full bg-white/78", barClassName)} style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

function NutritionWeekDayButton({
  date,
  selected,
  onSelect,
}: {
  date: Date;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={formatHeaderDate(date)}
      className={cn(
        "relative flex min-w-0 flex-col items-center justify-center rounded-[1.15rem] px-1.5 py-3.5 text-center transition-transform active:scale-[0.98]",
        selected ? "bg-[rgba(var(--accent-rgb),0.12)]" : "bg-[#100d0c]"
      )}
    >
      <span className="text-[0.67rem] font-semibold uppercase tracking-[0.18em] text-white/50">
        {formatWeekdayLong(date)}
      </span>
      <span className="mt-2 text-[1.28rem] font-semibold tracking-[-0.045em] text-white/88">{date.getDate()}</span>
      {selected && (
        <>
          <span className="absolute inset-0 rounded-[1.15rem] border-[2px] border-[var(--gold-primary)] shadow-[inset_0_0_0_1px_rgba(var(--accent-bright-rgb),0.14),0_10px_20px_rgba(var(--accent-rgb),0.16)]" />
          <span className="absolute -bottom-1.5 h-3.5 w-3.5 rounded-full border-[2px] border-[#080704] bg-[var(--gold-bright)]" />
        </>
      )}
    </button>
  );
}

function NutritionToolButton({
  active,
  icon: Icon,
  label,
  onClick,
}: {
  active: boolean;
  icon: typeof Search;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-12 w-12 items-center justify-center rounded-full border transition-transform active:scale-[0.98]",
        active ? "border-white/10 bg-[#0c0d11] text-white" : "border-transparent bg-transparent text-white/38"
      )}
      aria-label={label}
      title={label}
    >
      <Icon className="h-[1.35rem] w-[1.35rem]" strokeWidth={1.95} />
    </button>
  );
}

function PrimaryActionButton({
  label,
  variant,
  onClick,
}: {
  label: string;
  variant: "primary" | "secondary";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex min-h-[4rem] items-center justify-center rounded-[1.2rem] px-5 text-[1rem] font-semibold tracking-[-0.03em] transition-transform active:scale-[0.985]",
        variant === "primary"
          ? "bg-[var(--gold-primary)] text-[var(--accent-contrast)] shadow-[0_12px_30px_rgba(var(--accent-rgb),0.22)]"
          : "border border-[var(--gold-primary)]/70 bg-[#0e0d0a] text-[var(--gold-bright)]"
      )}
    >
      {label}
    </button>
  );
}

function ToggleSwitch({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={cn(
        "relative inline-flex h-[3.2rem] w-[6.3rem] items-center rounded-full border px-[0.3rem] transition-colors",
        checked ? "border-[var(--gold-bright)]/70 bg-[var(--gold-primary)]" : "border-white/18 bg-[#14120e]"
      )}
    >
      <span
        className={cn(
          "h-[2.4rem] w-[2.4rem] rounded-full bg-white transition-transform",
          checked ? "translate-x-[2.65rem]" : "translate-x-0"
        )}
      />
    </button>
  );
}

function DualRange({
  start,
  end,
  onStartChange,
  onEndChange,
}: {
  start: number;
  end: number;
  onStartChange: (next: number) => void;
  onEndChange: (next: number) => void;
}) {
  return (
    <div className="rounded-[1.65rem] bg-transparent px-2 pt-2">
      <div className="relative h-10">
        <div className="absolute left-4 right-4 top-1/2 h-3 -translate-y-1/2 rounded-full bg-[#0f1218]" />
        <div
          className="absolute top-1/2 h-3 -translate-y-1/2 rounded-full bg-[var(--gold-primary)] shadow-[0_0_18px_rgba(var(--accent-rgb),0.24)]"
          style={{
            left: `calc(${(start / 23) * 100}% + 0.75rem)`,
            right: `calc(${100 - (end / 23) * 100}% + 0.75rem)`,
          }}
        />
        <input
          type="range"
          min={0}
          max={23}
          value={start}
          onChange={(event) => {
            const next = Number(event.target.value);
            onStartChange(next);
          }}
          className="absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-3 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:mt-[-12px] [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-[0.9rem] [&::-webkit-slider-thumb]:border-[4px] [&::-webkit-slider-thumb]:border-[var(--gold-primary)] [&::-webkit-slider-thumb]:bg-[var(--gold-deep)]"
        />
        <input
          type="range"
          min={0}
          max={23}
          value={end}
          onChange={(event) => {
            const next = Number(event.target.value);
            onEndChange(next);
          }}
          className="absolute inset-0 w-full appearance-none bg-transparent [&::-webkit-slider-runnable-track]:h-3 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-transparent [&::-webkit-slider-thumb]:relative [&::-webkit-slider-thumb]:mt-[-12px] [&::-webkit-slider-thumb]:h-9 [&::-webkit-slider-thumb]:w-9 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-[0.9rem] [&::-webkit-slider-thumb]:border-[4px] [&::-webkit-slider-thumb]:border-[var(--gold-primary)] [&::-webkit-slider-thumb]:bg-[var(--gold-deep)]"
        />
      </div>
      <div className="mt-5 grid grid-cols-12 gap-2 text-center text-[0.74rem] font-medium tracking-[-0.01em] text-white/86">
        {[0, 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22].map((hour) => (
          <div key={`slider-label-${hour}`}>
            <p>{hour % 12 === 0 ? 12 : hour % 12}</p>
            <p className="mt-1 text-white/72">{hour >= 12 ? "PM" : "AM"}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function MonthSection({
  monthDate,
  selectedDate,
  historyDateKeys,
  onSelectDate,
}: {
  monthDate: Date;
  selectedDate: Date;
  historyDateKeys: Set<string>;
  onSelectDate: (date: Date) => void;
}) {
  const days = buildMonthGrid(monthDate);
  const monthValue = monthDate.getMonth();

  return (
    <section className="space-y-5">
      <div className="flex justify-center">
        <div className="rounded-full bg-white/[0.15] px-8 py-3 text-[1rem] font-semibold tracking-[-0.03em] text-white/92">
          {formatShortMonth(monthDate)}
        </div>
      </div>
      <div className="grid grid-cols-7 bg-[#261214] px-4 py-5 text-center text-[0.82rem] font-semibold tracking-[-0.01em] text-[var(--gold-bright)]">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
          <div key={`${monthValue}-${day}`}>{day}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-7 px-4">
        {days.map((day) => {
          const inMonth = day.getMonth() === monthValue;
          const selected = formatDayKey(day) === formatDayKey(selectedDate);
          const hasHistory = historyDateKeys.has(formatDayKey(day));

          return (
            <button
              key={`${monthValue}-${formatDayKey(day)}`}
              type="button"
              onClick={() => onSelectDate(day)}
              className="flex flex-col items-center gap-2 text-center"
            >
              <div
                className={cn(
                  "relative flex h-[4.65rem] w-[4.65rem] items-center justify-center rounded-[1.4rem] border text-[1.35rem] font-semibold tracking-[-0.03em]",
                  selected
                    ? "border-[var(--gold-bright)] bg-[var(--gold-primary)] text-[var(--accent-contrast)] shadow-[0_10px_24px_rgba(var(--accent-rgb),0.22)]"
                    : inMonth
                      ? "border-white/14 bg-white/[0.03] text-white/88"
                      : "border-transparent bg-transparent text-white/34"
                )}
              >
                {!selected && inMonth && <span className="absolute inset-[7px] rounded-[1rem] border border-white/12" />}
                <span className="relative z-[1]">{day.getDate()}</span>
              </div>
              {hasHistory && !selected ? <span className="h-1.5 w-1.5 rounded-full bg-white/42" /> : <span className="h-1.5 w-1.5" />}
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default function NutritionScreen({
  entries,
  onSave,
  onRemoveEntry,
  previewState = "home",
  displayName = "FitFocus Athlete",
  storageScope = "global",
}: {
  entries: NutritionEntry[];
  onSave: (payload: Omit<NutritionEntry, "id">) => void | Promise<void>;
  onRemoveEntry: (id: string) => void | Promise<void>;
  previewState?: NutritionPreviewState;
  displayName?: string;
  storageScope?: string;
}) {
  void onRemoveEntry;

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const todayReference = useMemo(() => createTodayReference(), []);
  const storageKey = useMemo(() => buildNutritionStorageKey(storageScope), [storageScope]);
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(todayReference));
  const [persisted, setPersisted] = useState<NutritionPersistedState>(() => readPersistedState(storageKey));
  const [toast, setToast] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(
    previewState === "settings-macros" || previewState === "settings-timeline"
  );
  const [settingsTab, setSettingsTab] = useState<NutritionSettingsTab>(
    previewState === "settings-timeline" ? "timeline" : "macros"
  );
  const [calendarOpen, setCalendarOpen] = useState(previewState === "calendar");
  const [searchOpen, setSearchOpen] = useState(
    previewState === "search" ||
      previewState === "scan" ||
      previewState === "favorites" ||
      previewState === "quick" ||
      previewState === "recipes"
  );
  const [searchMode, setSearchMode] = useState<SearchMode>(
    previewState === "scan" ||
      previewState === "favorites" ||
      previewState === "quick" ||
      previewState === "recipes"
      ? previewState
      : "search"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [pendingSlotHour, setPendingSlotHour] = useState<number | null>(todayReference.getHours());
  const [draftPresetId, setDraftPresetId] = useState<MacroPresetId>("bulking");
  const [draftTimeline, setDraftTimeline] = useState({ hideEmptySlots: false, start: 0, end: 23 });

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(storageKey, JSON.stringify(persisted));
  }, [persisted, storageKey]);

  useEffect(() => {
    setPersisted(readPersistedState(storageKey));
  }, [storageKey]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!searchOpen || searchMode !== "search") return;
    const timer = window.setTimeout(() => searchInputRef.current?.focus(), 120);
    return () => window.clearTimeout(timer);
  }, [searchMode, searchOpen]);

  const selectedDayKey = useMemo(() => formatDayKey(selectedDate), [selectedDate]);
  const activeDay = persisted.days[selectedDayKey] ?? defaultDayState();
  const target = getTargetForDay(activeDay);
  const weekDays = useMemo(() => {
    const weekStart = startOfWeek(selectedDate);
    return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
  }, [selectedDate]);
  const historyDateKeys = useMemo(() => new Set(entries.map((entry) => entry.date.slice(0, 10))), [entries]);
  const totals = useMemo(
    () =>
      activeDay.meals.reduce(
        (acc, meal) => ({
          calories: acc.calories + meal.calories,
          protein: acc.protein + meal.protein,
          fat: acc.fat + meal.fat,
          carbs: acc.carbs + meal.carbs,
        }),
        { calories: 0, protein: 0, fat: 0, carbs: 0 }
      ),
    [activeDay.meals]
  );

  const visibleHours = useMemo(() => {
    const baseHours = Array.from({ length: activeDay.endHour - activeDay.startHour + 1 }, (_, index) => activeDay.startHour + index);
    if (!activeDay.hideEmptySlots) return baseHours;
    const populated = new Set(activeDay.meals.map((meal) => meal.slotHour));
    return baseHours.filter((hour) => populated.has(hour));
  }, [activeDay.endHour, activeDay.hideEmptySlots, activeDay.meals, activeDay.startHour]);

  const mealsByHour = useMemo(() => {
    const map = new Map<number, MealLog[]>();
    activeDay.meals.forEach((meal) => {
      const existing = map.get(meal.slotHour) ?? [];
      existing.push(meal);
      map.set(meal.slotHour, existing);
    });
    return map;
  }, [activeDay.meals]);

  const searchResults = useMemo(() => {
    const normalized = searchQuery.trim().toLowerCase();
    const base =
      searchMode === "favorites"
        ? FOOD_DATABASE.filter((item) => item.category === "favorite")
        : searchMode === "quick"
          ? FOOD_DATABASE.filter((item) => item.category === "quick" || item.category === "favorite")
          : searchMode === "recipes"
            ? FOOD_DATABASE.filter((item) => item.category === "recipe" || item.category === "database")
            : FOOD_DATABASE;

    if (searchMode === "scan") return [];
    if (!normalized && searchMode === "search") return [];
    if (!normalized) return base;
    return base.filter(
      (item) => item.name.toLowerCase().includes(normalized) || item.detail.toLowerCase().includes(normalized)
    );
  }, [searchMode, searchQuery]);

  function nutritionEntryDateFor(date: Date) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0, 0).toISOString();
  }

  function buildNutritionSummary(day: NutritionDayState, date: Date): Omit<NutritionEntry, "id"> {
    const totals = day.meals.reduce(
      (acc, meal) => ({
        calories: acc.calories + meal.calories,
        protein: acc.protein + meal.protein,
        fat: acc.fat + meal.fat,
        carbs: acc.carbs + meal.carbs,
      }),
      { calories: 0, protein: 0, fat: 0, carbs: 0 }
    );
    const nextTarget = getTargetForDay(day);
    return {
      date: nutritionEntryDateFor(date),
      bodyweight: undefined,
      proteinTarget: nextTarget.protein,
      proteinActual: totals.protein,
      mealsCompleted: day.meals.length,
      waterLiters: 0,
    };
  }

  function updateDay(updater: (day: NutritionDayState) => NutritionDayState, options?: { syncSummary?: boolean }) {
    const existing = persisted.days[selectedDayKey] ?? defaultDayState();
    const nextDay = updater(existing);
    setPersisted((current) => ({
      days: {
        ...current.days,
        [selectedDayKey]: nextDay,
      },
    }));
    if (options?.syncSummary) {
      void onSave(buildNutritionSummary(nextDay, selectedDate));
    }
  }

  function openSettings(tab: NutritionSettingsTab) {
    setDraftPresetId(activeDay.presetId);
    setDraftTimeline({
      hideEmptySlots: activeDay.hideEmptySlots,
      start: activeDay.startHour,
      end: activeDay.endHour,
    });
    setSettingsTab(tab);
    setSettingsOpen(true);
  }

  function applyMacroPreset() {
    updateDay((current) => ({ ...current, presetId: draftPresetId }), { syncSummary: true });
    setSettingsOpen(false);
    setToast("Macro target updated.");
  }

  function applyTimelineSettings() {
    updateDay((current) => ({
      ...current,
      hideEmptySlots: draftTimeline.hideEmptySlots,
      startHour: draftTimeline.start,
      endHour: draftTimeline.end,
    }));
    setSettingsOpen(false);
    setToast("Timeline settings applied.");
  }

  function addFoodToSlot(food: FoodItem) {
    const targetHour = pendingSlotHour ?? activeDay.startHour;
    updateDay((current) => ({
      ...current,
      meals: [...current.meals, makeMealLog(food, targetHour)].sort((a, b) => a.slotHour - b.slotHour),
    }), { syncSummary: true });
    setSearchOpen(false);
    setSearchQuery("");
    setToast(`${food.name} added to ${formatHourLabel(targetHour)}.`);
  }

  function removeMeal(createdAt: string) {
    updateDay((current) => ({
      ...current,
      meals: current.meals.filter((meal) => meal.createdAt !== createdAt),
    }), { syncSummary: true });
    setToast("Meal removed.");
  }

  function openSearch(mode: SearchMode, slotHour?: number) {
    setSearchMode(mode);
    setPendingSlotHour(slotHour ?? selectedDate.getHours());
    setSearchQuery("");
    setSearchOpen(true);
  }

  return (
    <>
      <div className="relative flex min-h-full flex-col bg-[#080704] text-white">
        {toast && (
          <div className="premium-toast fixed left-1/2 top-[max(4.8rem,env(safe-area-inset-top))] z-[140] -translate-x-1/2 rounded-full border border-[var(--gold-primary)]/12 bg-[#19160f]/96 px-4 py-2 text-[0.82rem] font-semibold tracking-[-0.01em] text-white shadow-[0_20px_48px_rgba(0,0,0,0.32)] backdrop-blur-xl">
            {toast}
          </div>
        )}

        <section className="border-b border-white/6 bg-[#171510] px-4 pb-5 pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <div className="flex h-[4.8rem] w-[4.8rem] items-center justify-center rounded-full bg-[#e7e7e7] text-[1.65rem] font-semibold tracking-[-0.04em] text-[#0d0f13]">
                {initials(displayName)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-[2rem] font-semibold tracking-[-0.06em] text-white">Nutrition</p>
                <p className="mt-1 text-[1rem] font-semibold tracking-[-0.03em] text-white/36">{formatHeaderDate(selectedDate)}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <NutritionHeaderAction icon={Settings} label="Nutrition settings" onClick={() => openSettings("macros")} />
              <NutritionHeaderAction icon={CalendarDays} label="Open calendar" onClick={() => setCalendarOpen(true)} />
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-b-[2.4rem] border-b border-white/6 bg-[#16140f] shadow-[0_18px_48px_rgba(0,0,0,0.28)]">
          <div className="grid grid-cols-7 gap-1.5 px-3 pb-1 pt-3">
            {weekDays.map((date) => (
              <NutritionWeekDayButton
                key={formatDayKey(date)}
                date={date}
                selected={formatDayKey(date) === selectedDayKey}
                onSelect={() => setSelectedDate(date)}
              />
            ))}
          </div>

          <div className="px-4 pb-3.5 pt-3.5">
            <button
              type="button"
              onClick={() => openSettings("macros")}
              className="grid w-full grid-cols-[repeat(4,minmax(0,1fr))_1.4rem] items-center gap-3 rounded-[1.55rem] border border-[var(--gold-primary)]/10 bg-[#1c1913] px-3.5 py-3.5 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.03)] transition-transform active:scale-[0.995]"
            >
              <NutritionMetric
                icon={<Flame className="h-[1rem] w-[1rem]" strokeWidth={2} />}
                label=""
                actual={totals.calories}
                target={target.calories}
                accentClassName="text-[var(--gold-primary)]"
                barClassName="bg-white/72"
              />
              <NutritionMetric
                icon={<span className="text-[#b958ff]">P</span>}
                label=""
                actual={totals.protein}
                target={target.protein}
                accentClassName="text-[#b958ff]"
                barClassName="bg-white/58"
              />
              <NutritionMetric
                icon={<span className="text-[#d6ff00]">F</span>}
                label=""
                actual={totals.fat}
                target={target.fat}
                accentClassName="text-[#d6ff00]"
                barClassName="bg-white/54"
              />
              <NutritionMetric
                icon={<span className="text-[#ffb61b]">C</span>}
                label=""
                actual={totals.carbs}
                target={target.carbs}
                accentClassName="text-[#ffb61b]"
                barClassName="bg-white/5"
              />
              <div className="flex h-full items-center justify-end border-l border-white/8 pl-3 text-white/64">
                <ChevronRight className="h-5 w-5" />
              </div>
            </button>
          </div>
        </section>

        <section className="relative flex-1 px-4 pb-[calc(12.5rem+env(safe-area-inset-bottom))] pt-4">
          <div
            className="pointer-events-none absolute bottom-[16rem] left-[4.35rem] top-0 w-px bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.18),rgba(255,255,255,0.05))]"
            style={{ backgroundImage: "repeating-linear-gradient(to bottom, rgba(255,255,255,0.1) 0 10px, transparent 10px 18px)" }}
            aria-hidden
          />

          <div className="space-y-4">
            {(visibleHours.length > 0 ? visibleHours : [activeDay.startHour]).map((hour) => {
              const slotMeals = mealsByHour.get(hour) ?? [];
              return (
                <div key={`slot-${hour}`} className="relative">
                  <div className="flex items-start gap-3.5">
                    <div className="inline-flex min-h-[4.2rem] min-w-[6.7rem] items-center justify-center rounded-[1.35rem] bg-white/[0.12] px-4 text-[1.1rem] font-semibold tracking-[-0.04em] text-white/92">
                      {formatHourLabel(hour)}
                    </div>
                    <button
                      type="button"
                      onClick={() => openSearch("search", hour)}
                      className="inline-flex h-[4.2rem] w-[4.2rem] items-center justify-center rounded-full bg-white/[0.12] text-white/90 transition-transform active:scale-[0.98]"
                      aria-label={`Add meal at ${formatHourLabel(hour)}`}
                    >
                      <Plus className="h-8 w-8" strokeWidth={1.6} />
                    </button>
                  </div>

                  {slotMeals.length > 0 && (
                    <div className="ml-[8.35rem] mt-3 space-y-3">
                      {slotMeals.map((meal) => (
                        <div key={meal.createdAt} className="rounded-[1.2rem] border border-[var(--gold-primary)]/10 bg-[#19160f] px-3.5 py-3.5 shadow-[0_16px_32px_rgba(0,0,0,0.2)]">
                          <div className="flex items-start justify-between gap-3.5">
                            <div className="min-w-0">
                              <p className="truncate text-[1rem] font-semibold tracking-[-0.03em] text-white">{meal.name}</p>
                              <p className="mt-1 text-[0.82rem] font-medium text-white/46">{meal.detail}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeMeal(meal.createdAt)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/8 bg-white/[0.03] text-white/68 transition-transform active:scale-[0.97]"
                              aria-label={`Remove ${meal.name}`}
                            >
                              <X className="h-4 w-4" strokeWidth={2} />
                            </button>
                          </div>
                          <div className="mt-4 flex flex-wrap items-center gap-2 text-[0.8rem] font-semibold tracking-[-0.02em]">
                            <span className="rounded-full bg-[var(--gold-primary)]/14 px-3 py-1.5 text-[var(--gold-bright)]">{meal.calories} cals</span>
                            <span className="rounded-full bg-white/[0.05] px-3 py-1.5 text-white/76">P {meal.protein}</span>
                            <span className="rounded-full bg-white/[0.05] px-3 py-1.5 text-white/76">F {meal.fat}</span>
                            <span className="rounded-full bg-white/[0.05] px-3 py-1.5 text-white/76">C {meal.carbs}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-6">
              <p className="text-[2rem] font-semibold tracking-[-0.06em] text-white">Notes</p>
              <textarea
                value={activeDay.notes}
                onChange={(event) => updateDay((current) => ({ ...current, notes: event.target.value }))}
                placeholder="Write some notes about your diet today."
                className="mt-2 min-h-[6.5rem] w-full resize-none border-none bg-transparent p-0 text-[1.05rem] font-medium leading-[1.45] tracking-[-0.02em] text-white/82 placeholder:text-white/36 focus:outline-none"
              />
            </div>
          </div>
        </section>

        <button
          type="button"
          onClick={() => openSearch("quick", selectedDate.getHours())}
          className="touch-pan-y fixed bottom-[calc(11.5rem+env(safe-area-inset-bottom))] right-[max(1.25rem,calc((100vw-29.125rem)/2+1.25rem))] z-[105] inline-flex h-[4.15rem] w-[4.15rem] items-center justify-center rounded-full bg-[var(--gold-primary)] text-[var(--accent-contrast)] shadow-[0_18px_40px_rgba(var(--accent-rgb),0.28)] transition-transform active:scale-[0.98]"
          aria-label="Quick add meal"
        >
          <Plus className="h-8 w-8" strokeWidth={1.8} />
        </button>

        <div className="pointer-events-none fixed inset-x-0 bottom-[calc(6.45rem+env(safe-area-inset-bottom))] z-[101] flex justify-center px-4">
          <div className="pointer-events-auto touch-pan-y w-full max-w-md">
            <button
              type="button"
              onClick={() => openSearch("search", selectedDate.getHours())}
              className="touch-pan-y flex w-full items-center gap-3 rounded-[1.2rem] border border-[var(--gold-primary)]/10 bg-[#19160f] px-4 py-3.5 text-left shadow-[0_16px_32px_rgba(0,0,0,0.22)]"
            >
              <Search className="h-6 w-6 shrink-0 text-white/42" strokeWidth={2} />
              <span className="flex-1 text-[1rem] font-medium tracking-[-0.02em] text-white/36">Search food database</span>
              <Grid2x2Plus className="h-6 w-6 shrink-0 text-white" strokeWidth={1.9} />
            </button>
          </div>
        </div>
      </div>

      <NutritionOverlay open={settingsOpen} onClose={() => setSettingsOpen(false)}>
        <div className="glass-scroll glass-scroll-overlay min-h-0 flex-1 overflow-y-auto px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4">
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSettingsTab("macros")}
              className={cn(
                "flex items-center justify-center gap-3 rounded-[1.35rem] border px-4 py-5 text-[0.98rem] font-semibold tracking-[-0.02em]",
                settingsTab === "macros"
                  ? "border-[var(--gold-primary)] bg-[var(--gold-primary)]/[0.08] text-[var(--gold-bright)]"
                  : "border-transparent bg-white/[0.04] text-white/68"
              )}
            >
              <Flame className="h-5 w-5 text-white/92" strokeWidth={2} />
              Adjust Macros
            </button>
            <button
              type="button"
              onClick={() => setSettingsTab("timeline")}
              className={cn(
                "flex items-center justify-center gap-3 rounded-[1.35rem] border px-4 py-5 text-[0.98rem] font-semibold tracking-[-0.02em]",
                settingsTab === "timeline"
                  ? "border-[var(--gold-primary)] bg-[var(--gold-primary)]/[0.08] text-[var(--gold-bright)]"
                  : "border-transparent bg-white/[0.04] text-white/68"
              )}
            >
              <Clock3 className="h-5 w-5 text-white/92" strokeWidth={2} />
              Timeline Settings
            </button>
          </div>

          {settingsTab === "macros" ? (
            <div className="space-y-5 pb-2 pt-5">
              <MacroPresetCard
                preset={MACRO_PRESETS[0]}
                selected={draftPresetId === "custom"}
                expanded={draftPresetId === "custom"}
                onSelect={() => setDraftPresetId("custom")}
                target={activeDay.customTarget}
              />

              <div className="space-y-4">
                <p className="text-[2rem] font-semibold tracking-[-0.06em] text-white">Recommended</p>
                {MACRO_PRESETS.slice(1).map((preset) => (
                  <MacroPresetCard
                    key={preset.id}
                    preset={preset}
                    selected={draftPresetId === preset.id}
                    expanded={draftPresetId === preset.id}
                    onSelect={() => setDraftPresetId(preset.id)}
                  />
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <PrimaryActionButton label="Cancel" variant="secondary" onClick={() => setSettingsOpen(false)} />
                <PrimaryActionButton label="Apply" variant="primary" onClick={applyMacroPreset} />
              </div>
            </div>
          ) : (
            <div className="space-y-5 pb-2 pt-5">
              <p className="text-[1.2rem] leading-[1.45] tracking-[-0.03em] text-white/58">
                Select the default hours to display on your timeline.
              </p>

              <div className="flex items-center justify-between gap-3.5 rounded-[1.2rem] border border-white/8 bg-white/[0.03] px-4 py-4">
                <div>
                  <p className="text-[1rem] font-semibold tracking-[-0.03em] text-white">Hide All Empty Timeslots</p>
                  <p className="mt-1 text-[0.88rem] text-white/42">Only keep hours that already have meals logged.</p>
                </div>
                <ToggleSwitch
                  checked={draftTimeline.hideEmptySlots}
                  label="Hide empty timeline slots"
                  onToggle={() =>
                    setDraftTimeline((current) => ({ ...current, hideEmptySlots: !current.hideEmptySlots }))
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-[1.2rem] border border-white/8 bg-white/[0.03] px-4 py-4">
                  <p className="text-[0.9rem] font-semibold text-white/42">Starts at:</p>
                  <p className="mt-3 text-[1.9rem] font-semibold tracking-[-0.05em] text-white">{formatHourLabel(draftTimeline.start)}</p>
                </div>
                <div className="rounded-[1.2rem] border border-white/8 bg-white/[0.03] px-4 py-4">
                  <p className="text-[0.9rem] font-semibold text-white/42">Ends at:</p>
                  <p className="mt-3 text-[1.9rem] font-semibold tracking-[-0.05em] text-white">{formatHourLabel(draftTimeline.end)}</p>
                </div>
              </div>

              <DualRange
                start={draftTimeline.start}
                end={draftTimeline.end}
                onStartChange={(next) =>
                  setDraftTimeline((current) => ({ ...current, start: Math.min(next, current.end - 1) }))
                }
                onEndChange={(next) =>
                  setDraftTimeline((current) => ({ ...current, end: Math.max(next, current.start + 1) }))
                }
              />

              <div className="grid grid-cols-2 gap-3 pt-2">
                <PrimaryActionButton label="Cancel" variant="secondary" onClick={() => setSettingsOpen(false)} />
                <PrimaryActionButton label="Apply" variant="primary" onClick={applyTimelineSettings} />
              </div>
            </div>
          )}
        </div>
      </NutritionOverlay>

      <FullScreenOverlay open={calendarOpen}>
        <div className="glass-scroll glass-scroll-overlay flex-1 overflow-y-auto px-4 pb-[calc(9.5rem+env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
          <button
            type="button"
            onClick={() => setCalendarOpen(false)}
            className="inline-flex h-12 w-12 items-center justify-center rounded-full text-white transition-transform active:scale-[0.98]"
            aria-label="Back from calendar"
          >
            <ChevronLeft className="h-7 w-7" strokeWidth={2.4} />
          </button>

          <div className="mt-7 space-y-8">
            <MonthSection
              monthDate={selectedDate}
              selectedDate={selectedDate}
              historyDateKeys={historyDateKeys}
              onSelectDate={(date) => {
                setSelectedDate(date);
                setCalendarOpen(false);
              }}
            />
            <MonthSection
              monthDate={addDays(monthStart(selectedDate), 35)}
              selectedDate={selectedDate}
              historyDateKeys={historyDateKeys}
              onSelectDate={(date) => {
                setSelectedDate(date);
                setCalendarOpen(false);
              }}
            />
          </div>
        </div>

        <div className="border-t border-white/8 bg-[#2d2d32]/96 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 shadow-[0_-14px_32px_rgba(0,0,0,0.28)] backdrop-blur-xl">
          <div className="flex items-center gap-3 overflow-x-auto whitespace-nowrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => setCalendarOpen(false)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--gold-primary)] text-[var(--accent-contrast)]"
              aria-label="Close calendar quick bar"
            >
              <X className="h-4 w-4" strokeWidth={2.2} />
            </button>
            <span className="text-[1rem] font-semibold tracking-[-0.03em] text-white">Go to</span>
            <span className="h-10 w-px bg-white/14" aria-hidden />
            {[
              { label: "Today", delta: 0 },
              { label: "Tomorrow", delta: 1 },
              { label: "Yesterday", delta: -1 },
              { label: "Next week", delta: 7 },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  const nextDate = addDays(todayReference, item.delta);
                  setSelectedDate(startOfDay(nextDate));
                  setCalendarOpen(false);
                }}
                className="inline-flex min-h-[3.25rem] shrink-0 items-center justify-center rounded-[1rem] border border-white/18 px-6 text-[1rem] font-semibold tracking-[-0.03em] text-white"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </FullScreenOverlay>

      <FullScreenOverlay open={searchOpen}>
        <div className="glass-scroll glass-scroll-overlay flex-1 overflow-y-auto px-4 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))]">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSearchOpen(false)}
              className="inline-flex h-12 w-12 items-center justify-center rounded-full text-white transition-transform active:scale-[0.98]"
              aria-label="Back from food search"
            >
              <ChevronLeft className="h-7 w-7" strokeWidth={2.4} />
            </button>
            <div className="flex flex-1 items-center justify-between rounded-full bg-[#1c1d22] px-2 py-2">
              {TOOLBAR_MODES.map(({ id, icon, label }) => (
                <NutritionToolButton
                  key={id}
                  active={searchMode === id}
                  icon={icon}
                  label={label}
                  onClick={() => setSearchMode(id)}
                />
              ))}
            </div>
          </div>

          <div className="mt-8 flex items-start justify-between gap-3.5">
            <div>
              <p className="text-[2.35rem] font-semibold tracking-[-0.07em] text-white">
                {searchMode === "favorites"
                  ? "Favorites"
                  : searchMode === "quick"
                    ? "Quick add"
                    : searchMode === "recipes"
                      ? "Recipes"
                      : searchMode === "scan"
                        ? "Scan food"
                        : "All Foods"}
              </p>
            </div>
            <div className="rounded-full bg-white/[0.08] px-5 py-3 text-[0.95rem] font-medium tracking-[-0.02em] text-white/86">
              {formatShortMonth(selectedDate)} {selectedDate.getDate()} | {formatHourLabel(pendingSlotHour ?? selectedDate.getHours())}
            </div>
          </div>

          {searchMode !== "scan" && (
            <label className="mt-6 flex items-center gap-3 rounded-[1.15rem] bg-white/[0.09] px-3.5 py-3.5">
              <Search className="h-7 w-7 shrink-0 text-white/38" strokeWidth={2} />
              <input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search"
                className="w-full border-none bg-transparent text-[1rem] font-medium tracking-[-0.02em] text-white placeholder:text-white/34 focus:outline-none"
              />
            </label>
          )}

          {searchMode === "scan" ? (
            <div className="mt-10 rounded-[1.35rem] border border-dashed border-white/12 bg-white/[0.03] px-5 py-12 text-center">
              <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#101114] text-white/54">
                <Barcode className="h-9 w-9" strokeWidth={1.8} />
              </div>
              <p className="mt-6 text-[1.55rem] font-semibold tracking-[-0.04em] text-white">Scan packaged foods</p>
              <p className="mx-auto mt-3 max-w-[26ch] text-[1rem] leading-[1.45] tracking-[-0.02em] text-white/48">
                Use your camera flow here to pull label macros into the selected timeline slot.
              </p>
              <button
                type="button"
                onClick={() => setToast("Barcode capture can be wired next.")}
                className="mt-8 inline-flex min-h-[3.5rem] items-center justify-center rounded-[1rem] border border-white/10 bg-white/[0.05] px-6 text-[0.98rem] font-semibold tracking-[-0.03em] text-white"
              >
                Prepare camera action
              </button>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="mt-6 space-y-2.5">
              {searchResults.map((food) => (
                <button
                  key={food.id}
                  type="button"
                  onClick={() => addFoodToSlot(food)}
                  className="flex w-full items-start justify-between gap-3.5 rounded-[1.15rem] border border-white/7 bg-white/[0.05] px-3.5 py-3.5 text-left transition-transform active:scale-[0.99]"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[1rem] font-semibold tracking-[-0.03em] text-white">{food.name}</p>
                    <p className="mt-1 text-[0.84rem] text-white/42">{food.detail}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.78rem] font-semibold tracking-[-0.02em] text-white/78">
                      <span>{food.calories} cals</span>
                      <span className="text-white/22">·</span>
                      <span>P {food.protein}</span>
                      <span className="text-white/22">·</span>
                      <span>F {food.fat}</span>
                      <span className="text-white/22">·</span>
                      <span>C {food.carbs}</span>
                    </div>
                  </div>
                  <Plus className="mt-1 h-5 w-5 shrink-0 text-white/64" strokeWidth={2} />
                </button>
              ))}
            </div>
          ) : (
            <div className="flex min-h-[48dvh] flex-col items-center justify-center text-center">
              <Search className="h-16 w-16 text-white/28" strokeWidth={1.8} />
              <p className="mt-8 max-w-[24ch] text-[1.15rem] font-semibold leading-[1.35] tracking-[-0.03em] text-white/42">
                {searchMode === "search"
                  ? "Start with a food name and we’ll surface matching items here."
                  : "This section is ready for your saved foods once you start building the library."}
              </p>
            </div>
          )}
        </div>
      </FullScreenOverlay>
    </>
  );
}

function MacroPresetCard({
  preset,
  selected,
  expanded,
  onSelect,
  target,
}: {
  preset: MacroPreset;
  selected: boolean;
  expanded: boolean;
  onSelect: () => void;
  target?: MacroTarget;
}) {
  const values = target ?? preset;
  const totalMacroCalories = values.protein * 4 + values.fat * 9 + values.carbs * 4;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "w-full rounded-[1.35rem] border px-4 py-4 text-left transition-transform active:scale-[0.995]",
        selected ? "border-white/12 bg-white/[0.06]" : "border-transparent bg-white/[0.04]"
      )}
    >
      <div className="flex items-center gap-4">
        <span
          className={cn(
            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-white",
            selected ? "border-[var(--gold-bright)] bg-[var(--gold-primary)]" : "border-white/28 bg-transparent"
          )}
        >
          {selected && <span className="h-3 w-3 rounded-full bg-white" />}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[1rem] font-semibold tracking-[-0.03em] text-white">{preset.label}</p>
        </div>
        <div className="flex items-center gap-3 text-[0.98rem] font-semibold tracking-[-0.03em] text-white">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[var(--gold-primary)] text-[var(--accent-contrast)]">
            <Flame className="h-5 w-5" strokeWidth={2} />
          </span>
          <span>{values.calories} Cals</span>
          <ChevronDown className={cn("h-5 w-5 text-white/72 transition-transform", expanded && "rotate-180")} strokeWidth={2.2} />
        </div>
      </div>

      {expanded && (
        <div className="mt-5 border-t border-white/12 pt-5">
          <div className="grid grid-cols-3 gap-4">
            <MacroBadge
              letter="P"
              value={`${values.protein} g`}
              percent={`${macroPercent(values.protein * 4, totalMacroCalories)}%`}
              tone="purple"
            />
            <MacroBadge
              letter="F"
              value={`${values.fat} g`}
              percent={`${macroPercent(values.fat * 9, totalMacroCalories)}%`}
              tone="lime"
            />
            <MacroBadge
              letter="C"
              value={`${values.carbs} g`}
              percent={`${macroPercent(values.carbs * 4, totalMacroCalories)}%`}
              tone="orange"
            />
          </div>
          <p className="mt-5 text-[0.98rem] leading-[1.45] tracking-[-0.02em] text-white/48">{preset.description}</p>
        </div>
      )}
    </button>
  );
}

function MacroBadge({
  letter,
  value,
  percent,
  tone,
}: {
  letter: string;
  value: string;
  percent: string;
  tone: "purple" | "lime" | "orange";
}) {
  const toneClassName =
    tone === "purple"
      ? "bg-[#b341ff] text-[#1d042f]"
      : tone === "lime"
        ? "bg-[#d5ff00] text-[#182100]"
        : "bg-[#ffb21a] text-[#2a1900]";

  return (
    <div className="flex items-center gap-4">
      <span className={cn("inline-flex h-12 w-12 items-center justify-center rounded-full text-[1.2rem] font-semibold", toneClassName)}>{letter}</span>
      <div>
        <p className="text-[1rem] font-semibold tracking-[-0.03em] text-white">{value}</p>
        <p className="mt-1 text-[0.9rem] font-semibold tracking-[-0.02em] text-white/36">{percent}</p>
      </div>
    </div>
  );
}
