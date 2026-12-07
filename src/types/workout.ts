export type Language = 'en' | 'ar';
export type ThemeMode = 'dark' | 'light';
export type AppView = 'schedule' | 'records' | 'presets' | 'backup';

export type ExerciseInsertPosition =
  | 'after_muscle_group'
  | 'end_of_day'
  | 'top_of_day';

export type DayId =
  | 'saturday'
  | 'sunday'
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday';

export type MuscleGroup =
  | 'chest'
  | 'back'
  | 'shoulders'
  | 'traps'
  | 'forearms'
  | 'biceps'
  | 'triceps'
  | 'legs';

export type AnatomySubRegion =
  | 'chest'
  | 'back'
  | 'frontDelts'
  | 'sideDelts'
  | 'rearDelts'
  | 'traps'
  | 'forearms'
  | 'biceps'
  | 'triceps'
  | 'legs';

export type TrainingMethod =
  | 'classic'
  | 'super7_strip'
  | 'super7_superset'
  | '21s'
  | 'dropset_superset';

export interface LocalizedText {
  en: string;
  ar: string;
}

export interface Exercise {
  id: string;
  name: LocalizedText;
  muscleGroup: MuscleGroup;
  anatomyRegions?: AnatomySubRegion[];
  method: TrainingMethod;
  sets: number;
  reps: string;
  currentWeight: number;
  previousWeight: number;
  prWeight: number;
  prAchievedAt?: string;
  completed: boolean;
  notes?: string;
}

export interface WorkoutDay {
  id: DayId;
  order: number; // 1..7 (Saturday..Friday)
  isRestDay: boolean;
  focusTitle: LocalizedText;
  exercises: Exercise[];
}

export interface SplitPreset {
  id: string;
  name: string;
  note?: string;
  createdAt: string;
  isBuiltIn?: boolean;
  days: WorkoutDay[];
}

export interface PersonalRecordEntry {
  exerciseKey: string;
  name: LocalizedText;
  muscleGroup: MuscleGroup;
  weight: number;
  achievedAt: string;
}

export interface AppState {
  version: number;
  language: Language;
  theme: ThemeMode;
  activeDayId: DayId;
  activeView: AppView;
  workoutMode: boolean;
  anatomyExpanded: boolean;
  days: WorkoutDay[];
  presets: SplitPreset[];
  personalRecords: Record<string, PersonalRecordEntry>;
  lastSavedAt: string;
}

export interface BackupPayload {
  app: 'SAVAGE_WOLF';
  version: number;
  exportedAt: string;
  state: AppState;
}

export interface WeightDeltaInfo {
  diff: number;
  direction: 'up' | 'down' | 'equal';
  formatted: string;
}

export const DAY_ORDER: DayId[] = [
  'saturday',
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
];

export const MUSCLE_GROUPS: MuscleGroup[] = [
  'chest',
  'back',
  'shoulders',
  'traps',
  'forearms',
  'biceps',
  'triceps',
  'legs',
];

export const TRAINING_METHODS: TrainingMethod[] = [
  'classic',
  'super7_strip',
  'super7_superset',
  '21s',
  'dropset_superset',
];

export const LOGO_ASSET_PATH =
  '/assets/aistudio/6e8583509a7533d0ef63a4f3d15f2020_25fe7311.jpg';
