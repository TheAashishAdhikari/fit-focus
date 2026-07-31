import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import {
  previewBodyweightEntries,
  previewNutritionEntries,
  previewProgressEntries,
  previewWorkoutLogs,
} from "@/data/preview";
import { seedWorkoutPlan } from "@/data/seed";
import AuthScreen from "@/components/screens/AuthScreen";
import DashboardScreen from "@/components/screens/DashboardScreen";
import HomeDashboardScreen from "@/components/screens/HomeDashboardScreen";
import LogScreen from "@/components/screens/LogScreen";
import MoreScreen from "@/components/screens/MoreScreen";
import NutritionScreen from "@/components/screens/NutritionScreen";
import PlanScreen from "@/components/screens/PlanScreen";
import ProgressScreen from "@/components/screens/ProgressScreen";
import {
  RearrangeExercisesPage,
  SwapExercisePage,
  WorkoutDetailPage,
} from "@/components/screens/workout/WorkoutDetailViews";
import { getWeakPointStatus } from "@/lib/fitness";

describe("screen components", () => {
  it("handles local mode and Google sign-in states on the auth screen", async () => {
    const user = userEvent.setup();
    const onEnterLocalMode = vi.fn();
    const onGoogleSignIn = vi.fn().mockResolvedValue({ error: null });

    const { rerender } = render(
      <AuthScreen
        hasSupabaseEnv={false}
        configError="Supabase variables missing."
        onGoogleSignIn={onGoogleSignIn}
        onEnterLocalMode={onEnterLocalMode}
      />
    );

    expect(screen.getByRole("heading", { name: "Fit Focus" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Use Local Mode" }));
    expect(onEnterLocalMode).toHaveBeenCalledTimes(1);

    rerender(
      <AuthScreen
        hasSupabaseEnv
        onGoogleSignIn={onGoogleSignIn}
        configError={null}
      />
    );

    const googleButton = screen.getByRole("button", { name: "Continue with Google" });
    expect(googleButton).toBeDisabled();

    await user.click(screen.getByRole("checkbox"));
    expect(googleButton).toBeEnabled();

    rerender(
      <AuthScreen
        hasSupabaseEnv
        allowLocalMode
        onGoogleSignIn={onGoogleSignIn}
        onEnterLocalMode={onEnterLocalMode}
        configError={null}
      />
    );

    await user.click(screen.getByRole("button", { name: "Use Local Preview" }));
    expect(onEnterLocalMode).toHaveBeenCalledTimes(2);

    await user.click(screen.getByRole("button", { name: "Continue with Google" }));
    expect(onGoogleSignIn).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Redirecting to Google...")).toBeInTheDocument();
  });

  it("shows multiple program types and filters exercises", async () => {
    const user = userEvent.setup();

    render(<PlanScreen workoutPlan={seedWorkoutPlan} />);

    expect(screen.getAllByText("Incline Dumbbell Press").length).toBeGreaterThan(0);
    expect(screen.getByText("Program types")).toBeInTheDocument();

    const pushPullLegsButton = screen.getByRole("button", { name: /Push Pull Legs/i });
    const grodSplitButton = screen.getByRole("button", { name: /GrOd Split/i });

    await user.click(pushPullLegsButton);

    expect(screen.getByText("Push Pull Legs week")).toBeInTheDocument();
    expect(within(pushPullLegsButton).getByText("Current plan")).toBeInTheDocument();
    expect(within(grodSplitButton).getByText("Preview")).toBeInTheDocument();
    expect(screen.getByText("Day 1 - Push")).toBeInTheDocument();

    await user.type(screen.getByLabelText("Search exercises"), "triceps");

    expect(screen.getAllByText("Cable Overhead Extension").length).toBeGreaterThan(0);
  });

  it("logs progress entries and shows history", async () => {
    const user = userEvent.setup();
    const onLogBodyweight = vi.fn();
    const onSaveStrength = vi.fn();

    render(
      <ProgressScreen
        bodyweightHistory={previewBodyweightEntries}
        strengthHistory={previewProgressEntries}
        completedWeek={2}
        calfWeek={1}
        streak={4}
        weeklyCompletionPercent={40}
        onLogBodyweight={onLogBodyweight}
        onSaveStrength={onSaveStrength}
        onRemoveBodyweight={vi.fn()}
        onRemoveStrength={vi.fn()}
      />
    );

    expect(screen.getByText("Bodyweight history")).toBeInTheDocument();
    expect(screen.getByText("84.2 kg")).toBeInTheDocument();
    expect(screen.getByText(/Incline Dumbbell Press — 32.5 kg/)).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Weight (kg)"), "83.7");
    await user.click(screen.getByRole("button", { name: "Add" }));
    expect(onLogBodyweight).toHaveBeenCalledWith(83.7);

    await user.type(screen.getByPlaceholderText("Bodyweight (kg)"), "84.1");
    await user.type(screen.getByPlaceholderText("Lift name"), "Weighted Pull-Up");
    await user.type(screen.getByPlaceholderText("Lift weight (kg)"), "25");
    await user.click(screen.getByRole("button", { name: "Save entry" }));

    expect(onSaveStrength).toHaveBeenCalledWith(
      expect.objectContaining({
        bodyweight: 84.1,
        liftName: "Weighted Pull-Up",
        liftValue: 25,
      })
    );
  });

  it("renders the home dashboard and starts the active workout", async () => {
    const user = userEvent.setup();
    const onStartWorkout = vi.fn();
    const onOpenTrainingDays = vi.fn();

    render(
      <HomeDashboardScreen
        displayName="Aashish Sharma"
        workoutPlan={seedWorkoutPlan}
        workoutLogs={[]}
        bodyweightHistory={previewBodyweightEntries}
        nutritionEntries={previewNutritionEntries}
        completedWeek={0}
        onStartWorkout={onStartWorkout}
        onOpenProgram={vi.fn()}
        onOpenTrainingDays={onOpenTrainingDays}
        onOpenProgress={vi.fn()}
        onOpenNutrition={vi.fn()}
        onLogBodyweight={vi.fn()}
      />
    );

    expect(screen.getByText("GrOd Split")).toBeInTheDocument();
    expect(screen.getByText("Workouts")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Start Day 1" }));
    expect(onStartWorkout).toHaveBeenCalledWith(seedWorkoutPlan[0].id);

    await user.click(screen.getByRole("button", { name: /Training days/i }));
    expect(onOpenTrainingDays).toHaveBeenCalledTimes(1);
  });

  it("navigates through the more screen menu", async () => {
    const user = userEvent.setup();

    render(
      <MoreScreen
        displayName="Aashish Sharma"
        email="aashish@example.com"
        onSignOut={vi.fn()}
        storageScope="screen-test"
      />
    );

    expect(screen.getByText("Manage Profile")).toBeInTheDocument();
    expect(screen.getByText("Manage Notifications")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Manage Profile/i }));

    expect(screen.getByRole("heading", { name: "Profile" })).toBeInTheDocument();
    expect(screen.getByText("Password")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Aashish Sharma" })).toBeInTheDocument();
  });

  it("opens the nutrition search flow from the home state", async () => {
    const user = userEvent.setup();

    render(
      <NutritionScreen
        entries={previewNutritionEntries}
        onSave={vi.fn()}
        onRemoveEntry={vi.fn()}
        displayName="Aashish"
        storageScope="nutrition-screen"
      />
    );

    expect(screen.getByText("Nutrition")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quick add meal" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Quick add meal" }));

    expect(await screen.findByPlaceholderText("Search")).toBeInTheDocument();
    expect(screen.getByText("Quick add")).toBeInTheDocument();
    expect(screen.getByText("Protein oats")).toBeInTheDocument();
  });

  it("opens the dashboard exercise library from the workout screen", async () => {
    const user = userEvent.setup();

    render(
      <DashboardScreen
        todayWorkout={seedWorkoutPlan[0]}
        workoutPlan={seedWorkoutPlan}
        workoutLogs={previewWorkoutLogs}
        completedWeek={1}
        weeklyCompletionPercent={20}
        latestBodyweight={previewBodyweightEntries[0].weight}
        calfWeek={1}
        streak={3}
        weakStatus={getWeakPointStatus(seedWorkoutPlan, previewWorkoutLogs)}
        onSaveWorkout={vi.fn()}
      />
    );

    expect(screen.getByText("Exercise library")).toBeInTheDocument();
    expect(screen.getByText("Workout builder")).toBeInTheDocument();
    expect(screen.getByText("On demand")).toBeInTheDocument();

    await user.click(screen.getByText("Exercise library"));
    expect(await screen.findByPlaceholderText("Search movements or muscle groups")).toBeInTheDocument();
  });

  it("opens training day selection from the workout header", async () => {
    const user = userEvent.setup();

    render(
      <DashboardScreen
        todayWorkout={seedWorkoutPlan[0]}
        workoutPlan={seedWorkoutPlan}
        workoutLogs={previewWorkoutLogs}
        completedWeek={1}
        weeklyCompletionPercent={20}
        latestBodyweight={previewBodyweightEntries[0].weight}
        calfWeek={1}
        streak={3}
        weakStatus={getWeakPointStatus(seedWorkoutPlan, previewWorkoutLogs)}
        onSaveWorkout={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: "Open training days" }));

    expect(await screen.findByText("This week")).toBeInTheDocument();
    expect(screen.getByRole("tablist", { name: "Training days" })).toBeInTheDocument();
  });

  it("allows reviewing back day before earlier days are completed", async () => {
    const user = userEvent.setup();

    render(
      <DashboardScreen
        todayWorkout={seedWorkoutPlan[0]}
        workoutPlan={seedWorkoutPlan}
        workoutLogs={[]}
        completedWeek={0}
        weeklyCompletionPercent={0}
        latestBodyweight={null}
        calfWeek={0}
        streak={0}
        weakStatus={getWeakPointStatus(seedWorkoutPlan, [])}
        onSaveWorkout={vi.fn()}
      />
    );

    await user.click(screen.getByRole("button", { name: "Open training days" }));
    await user.click(screen.getByRole("tab", { name: "D2" }));

    expect(await screen.findByText("Back + Side Delts + Calves")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start day D2" })).toBeInTheDocument();
  });

  it("shows the reset exercises inside the on-demand session flow", async () => {
    const user = userEvent.setup();

    render(
      <DashboardScreen
        todayWorkout={seedWorkoutPlan[0]}
        workoutPlan={seedWorkoutPlan}
        workoutLogs={previewWorkoutLogs}
        completedWeek={1}
        weeklyCompletionPercent={20}
        latestBodyweight={previewBodyweightEntries[0].weight}
        calfWeek={1}
        streak={3}
        weakStatus={getWeakPointStatus(seedWorkoutPlan, previewWorkoutLogs)}
        onSaveWorkout={vi.fn()}
      />
    );

    expect(screen.getByText(/90\/90 Hip Switch/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Range Reset/i }));

    expect(await screen.findByText("Session flow")).toBeInTheDocument();
    expect(screen.getAllByText("90/90 Hip Switch").length).toBeGreaterThan(0);
    expect(screen.getByText("Hanging Lat Reach")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open in workout builder" })).toBeInTheDocument();
  });

  it("updates and saves a workout log", async () => {
    const user = userEvent.setup();
    const onSaveWorkout = vi.fn();

    render(
      <LogScreen
        workoutPlan={seedWorkoutPlan}
        workoutLogs={previewWorkoutLogs}
        onSaveWorkout={onSaveWorkout}
      />
    );

    expect(screen.getByText("Workout day")).toBeInTheDocument();

    await user.click(screen.getAllByRole("button", { name: "Increase sets" })[0]);
    await user.click(screen.getAllByRole("button", { name: "Mark complete" })[0]);
    await user.type(screen.getByPlaceholderText("How did this session feel?"), "Strong back day.");
    await user.click(screen.getByRole("button", { name: "Save workout" }));

    expect(onSaveWorkout).toHaveBeenCalledWith(
      expect.objectContaining({
        day: expect.objectContaining({ id: seedWorkoutPlan[0].id }),
        notes: "Strong back day.",
      })
    );

    expect(await screen.findByRole("status")).toHaveTextContent("Workout saved on this device");
  });

  it("renders the workout detail pages and actions", async () => {
    const user = userEvent.setup();
    const day = seedWorkoutPlan[0];
    const onStart = vi.fn();
    const onSelect = vi.fn();
    const onConfirm = vi.fn();
    const onMove = vi.fn();
    const onSave = vi.fn();

    const { rerender } = render(
      <WorkoutDetailPage
        day={day}
        dayIndex={0}
        minutes={45}
        saved
        scheduled={false}
        markedOff={false}
        locked={false}
        onBack={vi.fn()}
        onSave={vi.fn()}
        onSchedule={vi.fn()}
        onHistory={vi.fn()}
        onMarkOff={vi.fn()}
        onStart={onStart}
      />
    );

    expect(screen.getByText("Workout overview")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Start workout" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Start workout" }));
    expect(onStart).toHaveBeenCalledTimes(1);

    rerender(
      <SwapExercisePage
        current={day.exercises[0]}
        recommendations={day.exercises.slice(1, 4)}
        selectedId={day.exercises[1].id}
        onSelect={onSelect}
        onBack={vi.fn()}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByRole("heading", { name: "Swap exercise" })).toBeInTheDocument();
    await user.click(screen.getByText(day.exercises[2].name));
    await user.click(screen.getByRole("button", { name: "Swap exercise" }));
    expect(onSelect).toHaveBeenCalledWith(day.exercises[2].id);
    expect(onConfirm).toHaveBeenCalledTimes(1);

    rerender(
      <RearrangeExercisesPage
        exercises={day.exercises.slice(0, 3)}
        onBack={vi.fn()}
        onMove={onMove}
        onDropMove={vi.fn()}
        onSave={onSave}
      />
    );

    expect(screen.getByRole("heading", { name: "Rearrange exercises" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: `Move ${day.exercises[0].name} down` }));
    await user.click(screen.getByRole("button", { name: "Save order" }));

    expect(onMove).toHaveBeenCalledWith(0, 1);
    expect(onSave).toHaveBeenCalledTimes(1);
  });
});
