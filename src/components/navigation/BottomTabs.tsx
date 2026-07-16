import { Tab } from "@/types/ui";

const tabs: { id: Tab; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "plan", label: "Plan" },
  { id: "progress", label: "Progress" },
  { id: "nutrition", label: "Nutrition" },
];

interface BottomTabsProps {
  activeTab: Tab;
  onChange: (tab: Tab) => void;
}

export default function BottomTabs({ activeTab, onChange }: BottomTabsProps) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-20 w-full max-w-md -translate-x-1/2 border-t border-black/5 bg-[#f2f2f7]/85 px-3 pb-safe pt-2 backdrop-blur-xl dark:border-white/10 dark:bg-black/80">
      <div className="flex gap-1.5 rounded-2xl bg-white/70 p-1 ring-1 ring-black/5 dark:bg-zinc-900/80 dark:ring-white/10">
      {tabs.map((item) => (
        <button
          key={item.id}
          onClick={() => onChange(item.id)}
          className={`min-h-11 flex-1 rounded-xl px-2 py-2 text-[0.78rem] font-medium transition ${
            activeTab === item.id
              ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-900"
              : "text-zinc-500 active:bg-black/5 dark:text-zinc-400 dark:active:bg-white/10"
          }`}
        >
          {item.label}
        </button>
      ))}
      </div>
    </nav>
  );
}
