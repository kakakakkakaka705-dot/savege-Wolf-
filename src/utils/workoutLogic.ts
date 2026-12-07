import type {
  AnatomySubRegion,
  DayId,
  Exercise,
  ExerciseInsertPosition,
  Language,
  LocalizedText,
  MuscleGroup,
  PersonalRecordEntry,
  WeightDeltaInfo,
  WorkoutDay,
} from '../types/workout';

/**
 * Round weights cleanly to max 2 decimals avoiding IEEE-754 drift (e.g. 2.5000000001).
 */
export function roundWeight(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 100) / 100;
}

export function formatWeightNumber(value: number): string {
  const rounded = roundWeight(value);
  return Number.isInteger(rounded) ? String(rounded) : String(rounded);
}

/**
 * Calculate overload delta comparing current weight against previous session weight.
 */
export function calculateWeightDelta(
  currentWeight: number,
  previousWeight: number,
  unitLabel = 'kg'
): WeightDeltaInfo {
  const diff = Math.round((currentWeight - previousWeight) * 100) / 100;
  if (diff > 0) {
    return {
      diff,
      direction: 'up',
      formatted: `+${formatWeightNumber(diff)} ${unitLabel} ↑`,
    };
  }
  if (diff < 0) {
    return {
      diff,
      direction: 'down',
      formatted: `-${formatWeightNumber(Math.abs(diff))} ${unitLabel} ↓`,
    };
  }
  return {
    diff: 0,
    direction: 'equal',
    formatted: `0 ${unitLabel} =`,
  };
}

/**
 * Resolve localized text with seamless fallback when custom entries only provide one language.
 */
export function getLocalizedText(
  text: LocalizedText,
  language: Language
): string {
  const preferred = text[language]?.trim();
  if (preferred) return preferred;
  const fallback = language === 'ar' ? text.en?.trim() : text.ar?.trim();
  return fallback || '';
}

/**
 * Determine whether the exercise's current working weight strictly exceeds its stored PR.
 */
export function isNewPersonalRecord(
  exercise: Exercise,
  storedPr?: PersonalRecordEntry
): boolean {
  const baselinePr = storedPr
    ? Math.max(storedPr.weight, exercise.prWeight)
    : exercise.prWeight;
  return roundWeight(exercise.currentWeight) > roundWeight(baselinePr);
}

/**
 * Return the effective all-time PR value (the higher of stored record or current weight).
 */
export function getEffectivePrWeight(
  exercise: Exercise,
  storedPr?: PersonalRecordEntry
): number {
  const stored = storedPr ? storedPr.weight : exercise.prWeight;
  return roundWeight(Math.max(stored, exercise.prWeight, exercise.currentWeight));
}

/**
 * Return the stored baseline PR (before logging today's new live PR).
 */
export function getStoredPrWeight(
  exercise: Exercise,
  storedPr?: PersonalRecordEntry
): number {
  const stored = storedPr ? storedPr.weight : exercise.prWeight;
  return roundWeight(Math.max(stored, exercise.prWeight));
}

/**
 * Derive default anatomy sub-regions for a muscle group if explicit sub-regions aren't specified.
 */
export function defaultAnatomyForMuscle(
  muscle: MuscleGroup
): AnatomySubRegion[] {
  if (muscle === 'shoulders') {
    return ['frontDelts', 'sideDelts', 'rearDelts'];
  }
  return [muscle];
}

export interface AnatomySummary {
  activeRegions: AnatomySubRegion[];
  primaryMuscles: MuscleGroup[];
  countsByRegion: Partial<Record<AnatomySubRegion, number>>;
  countsByMuscle: Partial<Record<MuscleGroup, number>>;
}

/**
 * Derive all highlighted anatomical regions for a given workout day.
 * Only primary muscle groups & declared sub-regions of scheduled exercises are highlighted.
 */
export function deriveDayAnatomy(day: WorkoutDay): AnatomySummary {
  if (day.isRestDay || day.exercises.length === 0) {
    return {
      activeRegions: [],
      primaryMuscles: [],
      countsByRegion: {},
      countsByMuscle: {},
    };
  }

  const regionSet = new Set<AnatomySubRegion>();
  const muscleSet = new Set<MuscleGroup>();
  const countsByRegion: Partial<Record<AnatomySubRegion, number>> = {};
  const countsByMuscle: Partial<Record<MuscleGroup, number>> = {};

  for (const ex of day.exercises) {
    muscleSet.add(ex.muscleGroup);
    countsByMuscle[ex.muscleGroup] = (countsByMuscle[ex.muscleGroup] ?? 0) + 1;

    // Include explicit regions belonging to primary target or all shoulder sub-regions
    const explicit =
      ex.anatomyRegions && ex.anatomyRegions.length > 0
        ? ex.anatomyRegions
        : defaultAnatomyForMuscle(ex.muscleGroup);

    // Count primary muscle group's direct regions cleanly so Chest day doesn't inflate Front Delts unnecessarily
    const primaryDirect: AnatomySubRegion[] =
      ex.muscleGroup === 'shoulders'
        ? explicit.filter(
            (r) => r === 'frontDelts' || r === 'sideDelts' || r === 'rearDelts'
          )
        : [ex.muscleGroup];

    const finalRegions =
      primaryDirect.length > 0
        ? primaryDirect
        : defaultAnatomyForMuscle(ex.muscleGroup);

    for (const region of finalRegions) {
      regionSet.add(region);
      countsByRegion[region] = (countsByRegion[region] ?? 0) + 1;
    }
  }

  return {
    activeRegions: Array.from(regionSet),
    primaryMuscles: Array.from(muscleSet),
    countsByRegion,
    countsByMuscle,
  };
}

/**
 * Reorder an array item up or down without mutating the original array.
 */
export function reorderList<T>(
  list: T[],
  index: number,
  direction: 'up' | 'down'
): T[] {
  const targetIndex = direction === 'up' ? index - 1 : index + 1;
  if (
    index < 0 ||
    index >= list.length ||
    targetIndex < 0 ||
    targetIndex >= list.length
  ) {
    return list;
  }
  const copy = [...list];
  const [moved] = copy.splice(index, 1);
  copy.splice(targetIndex, 0, moved);
  return copy;
}

/**
 * Insert a new exercise at the chosen position inside a day's list:
 * - 'top_of_day': index 0
 * - 'after_muscle_group': immediately after the last exercise of the same muscleGroup (or end of list if none exist)
 * - 'end_of_day': appended to the bottom of the list
 */
export function insertExerciseAtPosition(
  exercises: Exercise[],
  newExercise: Exercise,
  position: ExerciseInsertPosition
): Exercise[] {
  if (position === 'top_of_day') {
    return [newExercise, ...exercises];
  }
  if (position === 'after_muscle_group') {
    let lastMatchIndex = -1;
    for (let i = 0; i < exercises.length; i += 1) {
      if (exercises[i].muscleGroup === newExercise.muscleGroup) {
        lastMatchIndex = i;
      }
    }
    if (lastMatchIndex !== -1) {
      const next = [...exercises];
      next.splice(lastMatchIndex + 1, 0, newExercise);
      return next;
    }
  }
  return [...exercises, newExercise];
}

/**
 * Infer a sensible default target muscle group when opening Add Exercise for a day.
 */
export function inferDefaultMuscleForDay(
  day: WorkoutDay,
  activeMuscleFilter: MuscleGroup | 'all'
): MuscleGroup {
  if (activeMuscleFilter !== 'all') {
    return activeMuscleFilter;
  }
  if (day.exercises.length > 0) {
    return day.exercises[0].muscleGroup;
  }
  switch (day.id) {
    case 'sunday':
      return 'back';
    case 'tuesday':
      return 'shoulders';
    case 'wednesday':
      return 'biceps';
    case 'thursday':
      return 'legs';
    default:
      return 'chest';
  }
}

export interface FilteredExerciseMatch {
  dayId: DayId;
  day: WorkoutDay;
  exercise: Exercise;
  indexInDay: number;
}

/**
 * Filter exercises across either the active day or all 7 days using bilingual search + muscle group.
 */
export function filterExercises(
  days: WorkoutDay[],
  options: {
    scope: 'day' | 'week';
    activeDayId: DayId;
    muscleFilter: MuscleGroup | 'all';
    query: string;
  }
): FilteredExerciseMatch[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  const targetDays =
    options.scope === 'day'
      ? days.filter((d) => d.id === options.activeDayId)
      : days;

  const matches: FilteredExerciseMatch[] = [];

  for (const day of targetDays) {
    day.exercises.forEach((exercise, indexInDay) => {
      if (
        options.muscleFilter !== 'all' &&
        exercise.muscleGroup !== options.muscleFilter
      ) {
        return;
      }
      if (normalizedQuery.length > 0) {
        const haystack = [
          exercise.name.en,
          exercise.name.ar,
          exercise.notes ?? '',
          exercise.muscleGroup,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(normalizedQuery)) {
          return;
        }
      }
      matches.push({ dayId: day.id, day, exercise, indexInDay });
    });
  }

  return matches;
}

export interface WeeklyStats {
  trainingDaysCount: number;
  totalExercisesCount: number;
  activeDayCompletedCount: number;
  activeDayTotalCount: number;
  activeDayCompletionPct: number;
  isActiveDayRest: boolean;
}

export function computeWeeklyStats(
  days: WorkoutDay[],
  activeDayId: DayId
): WeeklyStats {
  const trainingDaysCount = days.filter((d) => !d.isRestDay).length;
  const totalExercisesCount = days.reduce(
    (sum, d) => sum + (d.isRestDay ? 0 : d.exercises.length),
    0
  );
  const activeDay = days.find((d) => d.id === activeDayId);
  const isActiveDayRest = activeDay ? activeDay.isRestDay : false;
  const activeDayTotalCount =
    activeDay && !activeDay.isRestDay ? activeDay.exercises.length : 0;
  const activeDayCompletedCount =
    activeDay && !activeDay.isRestDay
      ? activeDay.exercises.filter((e) => e.completed).length
      : 0;
  const activeDayCompletionPct =
    activeDayTotalCount === 0
      ? 0
      : Math.round((activeDayCompletedCount / activeDayTotalCount) * 100);

  return {
    trainingDaysCount,
    totalExercisesCount,
    activeDayCompletedCount,
    activeDayTotalCount,
    activeDayCompletionPct,
    isActiveDayRest,
  };
}

/**
 * Commit an exercise's current weight as the new baseline previousWeight
 * and update stored PR if exceeded.
 */
export function commitExerciseBaseline(
  exercise: Exercise,
  nowIso: string
): Exercise {
  const nextCurrent = roundWeight(exercise.currentWeight);
  const beatPr = nextCurrent > roundWeight(exercise.prWeight);
  return {
    ...exercise,
    currentWeight: nextCurrent,
    previousWeight: nextCurrent,
    prWeight: beatPr ? nextCurrent : roundWeight(exercise.prWeight),
    prAchievedAt: beatPr ? nowIso : exercise.prAchievedAt,
  };
}

export function cloneDays(days: WorkoutDay[]): WorkoutDay[] {
  return days.map((day) => ({
    ...day,
    focusTitle: { ...day.focusTitle },
    exercises: day.exercises.map((ex) => ({
      ...ex,
      name: { ...ex.name },
      anatomyRegions: ex.anatomyRegions ? [...ex.anatomyRegions] : undefined,
    })),
  }));
}

export function formatTimestamp(iso: string, language: Language): string {
  try {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(
      language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-US',
      {
        hour: '2-digit',
        minute: '2-digit',
        month: 'short',
        day: 'numeric',
      }
    ).format(date);
  } catch {
    return '';
  }
}

export function generateId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${rand}`;
}
