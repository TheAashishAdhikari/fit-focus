import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import AppShell from "@/components/layout/AppShell";
import LegalDocumentContent from "@/components/legal/LegalDocumentContent";
import BottomTabs from "@/components/navigation/BottomTabs";
import PreviewTabBar from "@/components/navigation/PreviewTabBar";
import PreviewSecondaryPageShell from "@/components/preview/PreviewSecondaryPageShell";
import PlaceholderScreen from "@/components/screens/PlaceholderScreen";
import ExerciseTypeArtwork from "@/components/screens/workout/ExerciseTypeArtwork";
import Card from "@/components/ui/Card";
import { PrimaryButton, SelectInput, TextArea, TextInput } from "@/components/ui/FormControls";
import PrivacyPolicyPage from "@/app/legal/privacy/page";
import TermsPage from "@/app/legal/terms/page";
import Home from "@/app/page";
import { mockRouter } from "@/test/router";

vi.mock("@/components/FitnessApp", () => ({
  default: () => <div>Fitness app root</div>,
}));

describe("shared components", () => {
  it("renders the legacy card and form controls", async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    render(
      <div>
        <Card className="custom-card">Legacy content</Card>
        <TextInput aria-label="Name" defaultValue="Aashish" />
        <TextArea aria-label="Notes" defaultValue="Training block" />
        <SelectInput aria-label="Phase" defaultValue="build">
          <option value="build">Build</option>
          <option value="deload">Deload</option>
        </SelectInput>
        <PrimaryButton onClick={handleClick}>Save profile</PrimaryButton>
      </div>
    );

    expect(screen.getByText("Legacy content")).toBeInTheDocument();
    expect(screen.getByLabelText("Name")).toHaveValue("Aashish");
    expect(screen.getByLabelText("Notes")).toHaveValue("Training block");
    expect(screen.getByLabelText("Phase")).toHaveValue("build");

    await user.click(screen.getByRole("button", { name: "Save profile" }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("renders the app shell and toggles the theme action", async () => {
    const user = userEvent.setup();
    const onToggleTheme = vi.fn();

    render(
      <AppShell
        title="Dashboard"
        subtitle="Weekly overview"
        theme="light"
        onToggleTheme={onToggleTheme}
        bottomNav={<div>Bottom navigation</div>}
      >
        <div>Main content</div>
      </AppShell>
    );

    expect(screen.getByRole("heading", { name: "Dashboard" })).toBeInTheDocument();
    expect(screen.getByText("Weekly overview")).toBeInTheDocument();
    expect(screen.getByText("Main content")).toBeInTheDocument();
    expect(screen.getByText("Bottom navigation")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Toggle light and dark mode" }));
    expect(onToggleTheme).toHaveBeenCalledTimes(1);
  });

  it("switches legacy bottom tabs", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    render(<BottomTabs activeTab="dashboard" onChange={onChange} />);

    await user.click(screen.getByRole("button", { name: "Nutrition" }));
    expect(onChange).toHaveBeenCalledWith("nutrition");
  });

  it("prefetches preview routes and pushes when a new preview tab is chosen", async () => {
    const user = userEvent.setup();

    render(<PreviewTabBar activeTab="dashboard" />);

    await waitFor(() => expect(mockRouter.prefetch).toHaveBeenCalledTimes(4));

    await user.click(screen.getByRole("button", { name: "Workout" }));
    expect(mockRouter.push).toHaveBeenCalledWith("/preview/workout");
  });

  it("renders the preview shell with header and children", () => {
    render(
      <PreviewSecondaryPageShell title="Preview dashboard">
        <div>Preview body</div>
      </PreviewSecondaryPageShell>
    );

    expect(screen.getByRole("heading", { name: "Preview dashboard" })).toBeInTheDocument();
    expect(screen.getByText("Preview body")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
  });

  it("renders legal document sections", () => {
    render(<LegalDocumentContent kind="privacy" />);

    expect(screen.getByRole("heading", { name: "Your training data stays yours." })).toBeInTheDocument();
    expect(screen.getByText("What we store")).toBeInTheDocument();
    expect(screen.getByText(/stores account details, workout logs/i)).toBeInTheDocument();
  });

  it("renders the legal pages with back links", () => {
    const { rerender } = render(<TermsPage />);

    expect(screen.getByRole("link", { name: "Back" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("heading", { name: "Clear rules for using FitFocus." })).toBeInTheDocument();

    rerender(<PrivacyPolicyPage />);
    expect(screen.getByRole("heading", { name: "Your training data stays yours." })).toBeInTheDocument();
  });

  it("renders the placeholder and exercise artwork components", () => {
    render(
      <div>
        <PlaceholderScreen title="Recovery" />
        <ExerciseTypeArtwork name="Straight Arm Pulldown" badge="D1" variant="hero" />
      </div>
    );

    expect(screen.getByRole("heading", { name: "Recovery" })).toBeInTheDocument();
    expect(screen.getByText("This screen is queued for the next build step.")).toBeInTheDocument();
    expect(screen.getByLabelText("Straight Arm Pulldown exercise artwork")).toBeInTheDocument();
    expect(screen.getByText("D1")).toBeInTheDocument();
  });

  it("renders the app entry page through FitnessApp", () => {
    render(<Home />);

    expect(screen.getByText("Fitness app root")).toBeInTheDocument();
  });
});
