import { AppData, WorkoutDay } from "@/types/fitness";

export const weakPoints = [
  "lower lats",
  "upper back",
  "upper chest",
  "side delts",
  "rear delts",
  "calves",
  "core",
];

export const seedWorkoutPlan: WorkoutDay[] = [
  {
    id: "day-1",
    name: "Day 1 - Chest + Core",
    focus: "upper chest, inner chest, core tension, trunk control",
    exercises: [
      { id: "d1-e1", name: "Incline Dumbbell Press", sets: 4, reps: "8-12", targetArea: ["upper chest"] },
      { id: "d1-e2", name: "Incline Smith Press", sets: 3, reps: "8-10", targetArea: ["upper chest"] },
      { id: "d1-e3", name: "Low to High Cable Fly", sets: 3, reps: "12-15", targetArea: ["upper chest", "inner chest"] },
      { id: "d1-e4", name: "Pec Deck", sets: 3, reps: "12", targetArea: ["inner chest"] },
      { id: "d1-e5", name: "Hanging Leg Raises", sets: 3, reps: "12", targetArea: ["core"] },
      { id: "d1-e6", name: "Cable Crunch", sets: 3, reps: "12", targetArea: ["core"] },
      { id: "d1-e7", name: "Ab Wheel / Rollout", sets: 3, reps: "10", targetArea: ["core"] },
      { id: "d1-e8", name: "Plank", sets: 3, reps: "30-45 sec", targetArea: ["core"] },
    ],
  },
  {
    id: "day-2",
    name: "Day 2 - Back + Side Delts + Calves",
    focus: "lower lats, rhomboids, upper back thickness, side delts, calves",
    exercises: [
      { id: "d2-e1", name: "Straight Arm Pulldown", sets: 3, reps: "15", targetArea: ["lower lats"] },
      { id: "d2-e2", name: "Close-Grip Lat Pulldown", sets: 4, reps: "8-12", targetArea: ["lower lats"] },
      { id: "d2-e3", name: "Chest-Supported Row", sets: 4, reps: "8-12", targetArea: ["upper back"] },
      { id: "d2-e4", name: "Seated Cable Row", sets: 3, reps: "10-12", targetArea: ["upper back"] },
      { id: "d2-e5", name: "Dumbbell Lateral Raise", sets: 4, reps: "12-15", targetArea: ["side delts"] },
      { id: "d2-e6", name: "Cable Lateral Raise", sets: 3, reps: "12", targetArea: ["side delts"] },
      { id: "d2-e7", name: "Standing Calf Raise", sets: 5, reps: "12-15", targetArea: ["calves"] },
      { id: "d2-e8", name: "Seated Calf Raise", sets: 4, reps: "12-15", targetArea: ["calves"] },
    ],
  },
  {
    id: "day-3",
    name: "Day 3 - Legs + Core",
    focus: "calves first, leg maintenance, pelvic/core strength",
    exercises: [
      { id: "d3-e1", name: "Standing Calf Raise", sets: 5, reps: "12-15", targetArea: ["calves"] },
      { id: "d3-e2", name: "Single-Leg Calf Raise", sets: 3, reps: "12 each side", targetArea: ["calves"] },
      { id: "d3-e3", name: "Squat", sets: 3, reps: "6-8", targetArea: ["legs"] },
      { id: "d3-e4", name: "Leg Press", sets: 3, reps: "10", targetArea: ["legs"] },
      { id: "d3-e5", name: "Hamstring Curl", sets: 3, reps: "12", targetArea: ["legs"] },
      { id: "d3-e6", name: "Ab Wheel / Rollout", sets: 3, reps: "10", targetArea: ["core"] },
      { id: "d3-e7", name: "Reverse Crunch", sets: 3, reps: "12", targetArea: ["core"] },
      { id: "d3-e8", name: "Dead Bug", sets: 3, reps: "10 each side", targetArea: ["core"] },
    ],
  },
  {
    id: "day-4",
    name: "Day 4 - Shoulders + Back Detail + Calves",
    focus: "side delts, rear delts, lat detail, calves",
    exercises: [
      { id: "d4-e1", name: "Dumbbell Lateral Raise", sets: 4, reps: "12-15", targetArea: ["side delts"] },
      { id: "d4-e2", name: "Cable Lateral Raise", sets: 3, reps: "12", targetArea: ["side delts"] },
      { id: "d4-e3", name: "Reverse Pec Deck", sets: 4, reps: "12-15", targetArea: ["rear delts"] },
      { id: "d4-e4", name: "Face Pull", sets: 3, reps: "12", targetArea: ["rear delts", "upper back"] },
      { id: "d4-e5", name: "Single-Arm Lat Pulldown", sets: 3, reps: "12", targetArea: ["lower lats"] },
      { id: "d4-e6", name: "Seated Calf Raise", sets: 4, reps: "15", targetArea: ["calves"] },
      { id: "d4-e7", name: "Donkey Calf Raise or Bodyweight Calf Raise", sets: 3, reps: "15", targetArea: ["calves"] },
      { id: "d4-e8", name: "Hanging Knee Raise", sets: 3, reps: "12", targetArea: ["core"] },
      { id: "d4-e9", name: "Side Plank", sets: 3, reps: "30 sec each side", targetArea: ["core"] },
    ],
  },
  {
    id: "day-5",
    name: "Day 5 - Weak Point Upper Body",
    focus: "upper chest, lower lats, rhomboids, rear delts, abs",
    exercises: [
      { id: "d5-e1", name: "Incline Dumbbell Press", sets: 3, reps: "8-10", targetArea: ["upper chest"] },
      { id: "d5-e2", name: "Cable Fly", sets: 3, reps: "12-15", targetArea: ["inner chest"] },
      { id: "d5-e3", name: "Close-Grip Lat Pulldown", sets: 3, reps: "10-12", targetArea: ["lower lats"] },
      { id: "d5-e4", name: "Chest-Supported Row", sets: 3, reps: "10-12", targetArea: ["upper back"] },
      { id: "d5-e5", name: "Reverse Pec Deck", sets: 3, reps: "12-15", targetArea: ["rear delts"] },
      { id: "d5-e6", name: "Dumbbell Lateral Raise", sets: 3, reps: "15", targetArea: ["side delts"] },
      { id: "d5-e7", name: "Cable Crunch", sets: 3, reps: "12", targetArea: ["core"] },
      { id: "d5-e8", name: "Plank", sets: 3, reps: "45 sec", targetArea: ["core"] },
    ],
  },
];

export const seedData: AppData = {
  workoutPlan: seedWorkoutPlan,
  workoutLogs: [],
  progressEntries: [],
  bodyweightEntries: [],
  nutritionEntries: [],
};
