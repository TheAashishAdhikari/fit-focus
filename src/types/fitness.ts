export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  targetArea: string[];
}

export interface WorkoutDay {
  id: string;
  name: string;
  focus: string;
  exercises: Exercise[];
}

export interface LoggedExercise {
  exerciseId: string;
  exerciseName: string;
  setsCompleted: number;
  repsCompleted: string;
  weightUsed: string;
  notes: string;
  completed: boolean;
}

export interface WorkoutLog {
  id: string;
  dayId: string;
  dayName: string;
  date: string;
  exercises: LoggedExercise[];
  notes: string;
}

export interface ProgressEntry {
  id: string;
  date: string;
  bodyweight: number;
  liftName: string;
  liftValue: number;
}

export interface BodyweightEntry {
  id: string;
  date: string;
  weight: number;
}

export interface NutritionEntry {
  id: string;
  date: string;
  bodyweight?: number;
  proteinTarget: number;
  proteinActual: number;
  mealsCompleted: number;
  waterLiters: number;
}

export interface WeakPointStatus {
  id: string;
  name: string;
  targetWeeklyHits: number;
  currentWeeklyHits: number;
  complete: boolean;
}

export interface AppData {
  workoutPlan: WorkoutDay[];
  workoutLogs: WorkoutLog[];
  progressEntries: ProgressEntry[];
  bodyweightEntries: BodyweightEntry[];
  nutritionEntries: NutritionEntry[];
}

export interface SaveWorkoutPayload {
  day: WorkoutDay;
  exercises: LoggedExercise[];
  notes: string;
}

export interface WeeklyCompletion {
  completed: number;
  target: number;
  percent: number;
}
