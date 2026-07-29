import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import FloatingModal from "@/components/glass/FloatingModal";
import FloatingSidebar from "@/components/glass/FloatingSidebar";
import FloatingTopBar from "@/components/glass/FloatingTopBar";
import GlassBadge from "@/components/glass/GlassBadge";
import GlassButton from "@/components/glass/GlassButton";
import GlassCard from "@/components/glass/GlassCard";
import GlassHeader from "@/components/glass/GlassHeader";
import { GlassSelect, GlassTextArea, GlassTextInput } from "@/components/glass/GlassInput";
import GlassPageShell from "@/components/glass/GlassPageShell";
import GlassPanel from "@/components/glass/GlassPanel";
import GlassProgressRing from "@/components/glass/GlassProgressRing";
import GlassSegmentedControl from "@/components/glass/GlassSegmentedControl";
import GlassSheet from "@/components/glass/GlassSheet";
import GlassStatCard from "@/components/glass/GlassStatCard";
import GlassTabBar from "@/components/glass/GlassTabBar";
import InfoCard from "@/components/glass/InfoCard";
import MediaCard from "@/components/glass/MediaCard";
import SectionHeader from "@/components/glass/SectionHeader";
import StackedBottomSheet from "@/components/glass/StackedBottomSheet";
import StatCard from "@/components/glass/StatCard";
import StatusChip from "@/components/glass/StatusChip";
import SwipeToDeleteRow from "@/components/glass/SwipeToDeleteRow";

describe("glass components", () => {
  it("renders the basic glass primitives", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onBack = vi.fn();
    const onThemeToggle = vi.fn();
    const onSignOut = vi.fn();
    const onSegmentChange = vi.fn();
    const onTabChange = vi.fn();

    render(
      <div>
        <GlassBadge variant="accent">priority</GlassBadge>
        <GlassButton onClick={onClick}>Save session</GlassButton>
        <GlassCard featured layer="raised">
          Card body
        </GlassCard>
        <GlassTextInput aria-label="Glass input" defaultValue="84.2" />
        <GlassTextArea aria-label="Glass area" defaultValue="Notes" />
        <GlassSelect aria-label="Glass select" defaultValue="maintenance">
          <option value="maintenance">Maintenance</option>
        </GlassSelect>
        <GlassHeader
          title="Workout"
          subtitle="Today"
          theme="dark"
          themeReady
          onBack={onBack}
          onToggleTheme={onThemeToggle}
          onSignOut={onSignOut}
        />
        <GlassPageShell
          header={<div>Header slot</div>}
          bottomNav={<div>Bottom slot</div>}
        >
          <div>Page body</div>
        </GlassPageShell>
        <GlassPanel interactive className="custom-panel">
          Panel body
        </GlassPanel>
        <GlassProgressRing value={72} label="72" />
        <GlassSegmentedControl
          options={[
            { value: "logs", label: "Logs" },
            { value: "plan", label: "Plan" },
          ]}
          value="logs"
          onChange={onSegmentChange}
        />
        <GlassStatCard label="Streak" value="6d" hint="Best this month">
          <span>+1</span>
        </GlassStatCard>
        <GlassTabBar activeTab="dashboard" onChange={onTabChange} />
        <InfoCard title="Weekly summary" description="Latest split update." action={<button>Review</button>} />
        <MediaCard
          title="Macro check"
          subtitle="Protein target"
          media={<div role="img" aria-label="Macro chart" />}
          footer={<button>Open</button>}
        />
        <SectionHeader title="Overview" subtitle="Current block" action={<button>Edit</button>} />
        <StatCard label="Calories" value="2536" trend="+120 vs last week" icon={<span>F</span>} />
        <StatusChip tone="success">synced</StatusChip>
      </div>
    );

    expect(screen.getByText("priority")).toBeInTheDocument();
    expect(screen.getByText("Card body")).toBeInTheDocument();
    expect(screen.getByLabelText("Glass input")).toHaveValue("84.2");
    expect(screen.getByLabelText("Glass area")).toHaveValue("Notes");
    expect(screen.getByLabelText("Glass select")).toHaveValue("maintenance");
    expect(screen.getByRole("heading", { name: "Workout" })).toBeInTheDocument();
    expect(screen.getByText("Page body")).toBeInTheDocument();
    expect(screen.getByText("Panel body")).toBeInTheDocument();
    expect(screen.getByText("72")).toBeInTheDocument();
    expect(screen.getByText("Weekly summary")).toBeInTheDocument();
    expect(screen.getByText("Macro check")).toBeInTheDocument();
    expect(screen.getByText("Overview")).toBeInTheDocument();
    expect(screen.getByText("2536")).toBeInTheDocument();
    expect(screen.getByText("synced")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Save session" }));
    await user.click(screen.getByRole("button", { name: "Back" }));
    await user.click(screen.getByRole("button", { name: "Sign out" }));
    await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
    await user.click(screen.getByRole("tab", { name: "Plan" }));
    await user.click(screen.getByRole("button", { name: "Workout" }));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onBack).toHaveBeenCalledTimes(1);
    expect(onSignOut).toHaveBeenCalledTimes(1);
    expect(onThemeToggle).toHaveBeenCalledTimes(1);
    expect(onSegmentChange).toHaveBeenCalledWith("plan");
    expect(onTabChange).toHaveBeenCalledWith("workout");
  });

  it("opens and closes the floating modal", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <FloatingModal open title="Edit note" onClose={onClose}>
        <div>Modal content</div>
      </FloatingModal>
    );

    expect(screen.getByText("Modal content")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.click(screen.getByRole("button", { name: "Dismiss modal" }));

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("renders floating navigation helpers", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(
      <div>
        <FloatingSidebar
          items={[
            { id: "summary", label: "Summary", icon: <span>S</span> },
            { id: "history", label: "History", icon: <span>H</span> },
          ]}
          value="summary"
          onChange={onChange}
        />
        <FloatingTopBar left={<span>Back</span>} center={<span>Today</span>} right={<button>Done</button>} />
      </div>
    );

    expect(screen.getByRole("navigation", { name: "Sidebar navigation" })).toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "History" }));
    expect(onChange).toHaveBeenCalledWith("history");
  });

  it("closes the glass sheet from the footer and keyboard", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <GlassSheet open onClose={onClose} title="Training cue">
        <div>Sheet body</div>
      </GlassSheet>
    );

    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Sheet body")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Done" }));
    fireEvent.keyDown(window, { key: "Escape" });

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("renders and closes the stacked bottom sheet", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();

    render(
      <StackedBottomSheet open onClose={onClose} title="History">
        <div>Session history</div>
      </StackedBottomSheet>
    );

    expect(screen.getByRole("dialog", { name: "History" })).toBeInTheDocument();
    expect(screen.getByText("Session history")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("supports swipe-to-delete interactions", async () => {
    const onDelete = vi.fn();

    render(
      <SwipeToDeleteRow onDelete={onDelete}>
        <div>Bodyweight entry</div>
      </SwipeToDeleteRow>
    );

    const row = screen.getByText("Bodyweight entry").closest('[role="presentation"]');
    expect(row).not.toBeNull();

    fireEvent.pointerDown(row!, { button: 0, clientX: 180, pointerId: 1 });
    fireEvent.pointerMove(row!, { clientX: 60, pointerId: 1 });
    fireEvent.pointerUp(row!, { clientX: 60, pointerId: 1 });

    await waitFor(() => expect(onDelete).toHaveBeenCalledTimes(1));
  });

  it("renders the active main tab state for the glass tab bar", () => {
    render(<GlassTabBar activeTab="nutrition" onChange={vi.fn()} />);

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(within(nav).getByRole("button", { name: "Nutrition" })).toBeInTheDocument();
  });
});
