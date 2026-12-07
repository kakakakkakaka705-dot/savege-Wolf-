import {
  buildInitialPersonalRecords,
  createBuiltInPreset,
  createDefaultDays,
  createInitialAppState,
} from '../data/defaultSplit';
import {
  DAY_ORDER,
  MUSCLE_GROUPS,
  TRAINING_METHODS,
  type AppState,
  type AppView,
  type BackupPayload,
  type DayId,
  type Exercise,
  type MuscleGroup,
  type SplitPreset,
  type TrainingMethod,
  type WorkoutDay,
} from '../types/workout';
import { roundWeight } from './workoutLogic';

export const STORAGE_KEY = 'savage_wolf_state_v1';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidMuscle(value: unknown): value is MuscleGroup {
  return typeof value === 'string' && MUSCLE_GROUPS.includes(value as MuscleGroup);
}

function isValidMethod(value: unknown): value is TrainingMethod {
  return (
    typeof value === 'string' &&
    TRAINING_METHODS.includes(value as TrainingMethod)
  );
}

function isValidDayId(value: unknown): value is DayId {
  return typeof value === 'string' && DAY_ORDER.includes(value as DayId);
}

function isValidView(value: unknown): value is AppView {
  return (
    value === 'schedule' ||
    value === 'records' ||
    value === 'presets' ||
    value === 'backup'
  );
}

function sanitizeExercise(raw: unknown): Exercise | null {
  if (!isRecord(raw)) return null;
  if (typeof raw.id !== 'string' || raw.id.trim().length === 0) return null;
  if (!isRecord(raw.name)) return null;
  const en = typeof raw.name.en === 'string' ? raw.name.en : '';
  const ar = typeof raw.name.ar === 'string' ? raw.name.ar : '';
  if (!en.trim() && !ar.trim()) return null;

  const muscleGroup: MuscleGroup = isValidMuscle(raw.muscleGroup)
    ? raw.muscleGroup
    : 'chest';
  const method: TrainingMethod = isValidMethod(raw.method)
    ? raw.method
    : 'classic';

  const sets =
    typeof raw.sets === 'number' && Number.isFinite(raw.sets) && raw.sets >= 1
      ? Math.min(99, Math.round(raw.sets))
      : 3;
  const reps =
    typeof raw.reps === 'string' && raw.reps.trim().length > 0
      ? raw.reps.trim().slice(0, 32)
      : '8-12';

  const currentWeight =
    typeof raw.currentWeight === 'number' && Number.isFinite(raw.currentWeight)
      ? roundWeight(Math.max(0, raw.currentWeight))
      : 0;
  const previousWeight =
    typeof raw.previousWeight === 'number' &&
    Number.isFinite(raw.previousWeight)
      ? roundWeight(Math.max(0, raw.previousWeight))
      : currentWeight;
  const prWeight =
    typeof raw.prWeight === 'number' && Number.isFinite(raw.prWeight)
      ? roundWeight(Math.max(0, raw.prWeight))
      : Math.max(currentWeight, previousWeight);

  const anatomyRegions = Array.isArray(raw.anatomyRegions)
    ? raw.anatomyRegions.filter((r): r is Exercise['anatomyRegions'] extends (infer U)[] | undefined ? U : never => typeof r === 'string')
    : undefined;

  return {
    id: raw.id,
    name: { en, ar },
    muscleGroup,
    anatomyRegions:
      anatomyRegions && anatomyRegions.length > 0 ? anatomyRegions : undefined,
    method,
    sets,
    reps,
    currentWeight,
    previousWeight,
    prWeight,
    prAchievedAt:
      typeof raw.prAchievedAt === 'string' ? raw.prAchievedAt : undefined,
    completed: Boolean(raw.completed),
    notes: typeof raw.notes === 'string' ? raw.notes : undefined,
  };
}

function sanitizeDays(rawDays: unknown): WorkoutDay[] | null {
  if (!Array.isArray(rawDays) || rawDays.length !== 7) return null;
  const defaults = createDefaultDays();
  const byId = new Map<DayId, WorkoutDay>();

  for (const item of rawDays) {
    if (!isRecord(item) || !isValidDayId(item.id)) return null;
    const fallbackDay = defaults.find((d) => d.id === item.id)!;
    const focusTitle = isRecord(item.focusTitle)
      ? {
          en:
            typeof item.focusTitle.en === 'string'
              ? item.focusTitle.en
              : fallbackDay.focusTitle.en,
          ar:
            typeof item.focusTitle.ar === 'string'
              ? item.focusTitle.ar
              : fallbackDay.focusTitle.ar,
        }
      : { ...fallbackDay.focusTitle };

    const rawExercises = Array.isArray(item.exercises) ? item.exercises : [];
    const exercises: Exercise[] = [];
    for (const ex of rawExercises) {
      const clean = sanitizeExercise(ex);
      if (clean) exercises.push(clean);
    }

    byId.set(item.id, {
      id: item.id,
      order: fallbackDay.order,
      isRestDay: Boolean(item.isRestDay),
      focusTitle,
      exercises,
    });
  }

  if (byId.size !== 7) return null;
  return DAY_ORDER.map((id) => byId.get(id)!);
}

function sanitizePresets(rawPresets: unknown): SplitPreset[] {
  const builtIn = createBuiltInPreset();
  if (!Array.isArray(rawPresets)) return [builtIn];
  const clean: SplitPreset[] = [];
  let hasBuiltIn = false;

  for (const item of rawPresets) {
    if (!isRecord(item)) continue;
    if (typeof item.id !== 'string' || typeof item.name !== 'string') continue;
    const days = sanitizeDays(item.days);
    if (!days) continue;
    const isBuiltIn = Boolean(item.isBuiltIn);
    if (isBuiltIn) hasBuiltIn = true;
    clean.push({
      id: item.id,
      name: item.name.trim().slice(0, 80) || 'Saved Split',
      note: typeof item.note === 'string' ? item.note.slice(0, 160) : undefined,
      createdAt:
        typeof item.createdAt === 'string'
          ? item.createdAt
          : new Date().toISOString(),
      isBuiltIn,
      days,
    });
  }

  if (!hasBuiltIn) {
    clean.unshift(builtIn);
  }
  return clean;
}

/**
 * Hydrate an untrusted object into a guaranteed valid AppState.
 * Returns null if the core 7-day structure is invalid.
 */
export function hydrateAppState(raw: unknown): AppState | null {
  if (!isRecord(raw)) return null;
  const days = sanitizeDays(raw.days);
  if (!days) return null;

  const fallbackRecords = buildInitialPersonalRecords(days);
  const mergedRecords = { ...fallbackRecords };

  if (isRecord(raw.personalRecords)) {
    for (const [key, val] of Object.entries(raw.personalRecords)) {
      if (!isRecord(val)) continue;
      if (!isRecord(val.name)) continue;
      const weight =
        typeof val.weight === 'number' && Number.isFinite(val.weight)
          ? roundWeight(Math.max(0, val.weight))
          : 0;
      const existing = mergedRecords[key];
      mergedRecords[key] = {
        exerciseKey: key,
        name: {
          en: typeof val.name.en === 'string' ? val.name.en : existing?.name.en ?? '',
          ar: typeof val.name.ar === 'string' ? val.name.ar : existing?.name.ar ?? '',
        },
        muscleGroup: isValidMuscle(val.muscleGroup)
          ? val.muscleGroup
          : existing?.muscleGroup ?? 'chest',
        weight,
        achievedAt:
          typeof val.achievedAt === 'string'
            ? val.achievedAt
            : new Date().toISOString(),
      };
    }
  }

  return {
    version: 1,
    language: raw.language === 'ar' ? 'ar' : 'en',
    theme: raw.theme === 'light' ? 'light' : 'dark',
    activeDayId: isValidDayId(raw.activeDayId) ? raw.activeDayId : 'saturday',
    activeView: isValidView(raw.activeView) ? raw.activeView : 'schedule',
    workoutMode: Boolean(raw.workoutMode),
    anatomyExpanded:
      typeof raw.anatomyExpanded === 'boolean' ? raw.anatomyExpanded : true,
    days,
    presets: sanitizePresets(raw.presets),
    personalRecords: mergedRecords,
    lastSavedAt:
      typeof raw.lastSavedAt === 'string'
        ? raw.lastSavedAt
        : new Date().toISOString(),
  };
}

export function loadStateFromStorage(): AppState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialAppState();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialAppState();
    }
    const parsed: unknown = JSON.parse(raw);
    const hydrated = hydrateAppState(parsed);
    return hydrated ?? createInitialAppState();
  } catch {
    return createInitialAppState();
  }
}

export function saveStateToStorage(state: AppState): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return false;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function createBackupPayload(state: AppState): BackupPayload {
  return {
    app: 'SAVAGE_WOLF',
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
}

export interface BackupValidationResult {
  valid: boolean;
  state?: AppState;
  exportedAt?: string;
  exerciseCount?: number;
  presetCount?: number;
}

/**
 * Validate a raw JSON string uploaded by the user.
 * Supports either wrapped BackupPayload ({ app: 'SAVAGE_WOLF', state: ... }) or raw AppState JSON.
 */
export function validateBackupJson(rawText: string): BackupValidationResult {
  try {
    const parsed: unknown = JSON.parse(rawText);
    if (!isRecord(parsed)) return { valid: false };

    let candidateState: unknown = null;
    let exportedAt: string | undefined;

    if (parsed.app === 'SAVAGE_WOLF' && isRecord(parsed.state)) {
      candidateState = parsed.state;
      exportedAt =
        typeof parsed.exportedAt === 'string' ? parsed.exportedAt : undefined;
    } else if (Array.isArray(parsed.days)) {
      candidateState = parsed;
      exportedAt =
        typeof parsed.lastSavedAt === 'string' ? parsed.lastSavedAt : undefined;
    } else {
      return { valid: false };
    }

    const hydrated = hydrateAppState(candidateState);
    if (!hydrated) return { valid: false };

    const exerciseCount = hydrated.days.reduce(
      (sum, d) => sum + d.exercises.length,
      0
    );

    return {
      valid: true,
      state: {
        ...hydrated,
        lastSavedAt: new Date().toISOString(),
      },
      exportedAt,
      exerciseCount,
      presetCount: hydrated.presets.filter((p) => !p.isBuiltIn).length,
    };
  } catch {
    return { valid: false };
  }
}

export function buildBackupFilename(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  const stamp = `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}_${pad(date.getHours())}-${pad(date.getMinutes())}`;
  return `savage-wolf-backup-${stamp}.json`;
}

export function triggerJsonDownload(payload: BackupPayload): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = buildBackupFilename();
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
