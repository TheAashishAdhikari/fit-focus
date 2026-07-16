export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          created_at?: string;
        };
        Update: {
          email?: string | null;
        };
      };
      workout_days: {
        Row: {
          id: string;
          name: string;
          focus: string;
          day_index: number;
        };
        Insert: {
          id: string;
          name: string;
          focus: string;
          day_index: number;
        };
        Update: {
          name?: string;
          focus?: string;
          day_index?: number;
        };
      };
      exercises: {
        Row: {
          id: string;
          workout_day_id: string;
          name: string;
          planned_sets: number;
          planned_reps: string;
          target_area: string[];
          exercise_index: number;
        };
        Insert: {
          id: string;
          workout_day_id: string;
          name: string;
          planned_sets: number;
          planned_reps: string;
          target_area: string[];
          exercise_index: number;
        };
        Update: {
          name?: string;
          planned_sets?: number;
          planned_reps?: string;
          target_area?: string[];
          exercise_index?: number;
        };
      };
      workout_sessions: {
        Row: {
          id: string;
          user_id: string;
          workout_day_id: string;
          notes: string | null;
          completed_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          workout_day_id: string;
          notes?: string | null;
          completed_at?: string;
          created_at?: string;
        };
        Update: {
          notes?: string | null;
          completed_at?: string;
        };
      };
      exercise_sets: {
        Row: {
          id: string;
          session_id: string;
          exercise_id: string;
          set_index: number;
          reps: number;
          weight: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          exercise_id: string;
          set_index: number;
          reps: number;
          weight: number;
          created_at?: string;
        };
        Update: {
          reps?: number;
          weight?: number;
          set_index?: number;
        };
      };
      bodyweight_entries: {
        Row: {
          id: string;
          user_id: string;
          recorded_at: string;
          weight: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          recorded_at?: string;
          weight: number;
          created_at?: string;
        };
        Update: {
          recorded_at?: string;
          weight?: number;
        };
      };
      progress_entries: {
        Row: {
          id: string;
          user_id: string;
          recorded_at: string;
          bodyweight: number;
          lift_name: string;
          lift_value: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          recorded_at?: string;
          bodyweight: number;
          lift_name: string;
          lift_value: number;
          created_at?: string;
        };
        Update: {
          recorded_at?: string;
          bodyweight?: number;
          lift_name?: string;
          lift_value?: number;
        };
      };
      nutrition_entries: {
        Row: {
          id: string;
          user_id: string;
          recorded_at: string;
          bodyweight: number | null;
          protein_target: number;
          protein_actual: number;
          meals_completed: number;
          water_liters: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          recorded_at?: string;
          bodyweight?: number | null;
          protein_target: number;
          protein_actual: number;
          meals_completed: number;
          water_liters: number;
          created_at?: string;
        };
        Update: {
          recorded_at?: string;
          bodyweight?: number | null;
          protein_target?: number;
          protein_actual?: number;
          meals_completed?: number;
          water_liters?: number;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
