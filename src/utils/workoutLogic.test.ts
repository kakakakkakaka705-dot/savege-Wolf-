import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createDefaultDays,
  createInitialAppState,
} from '../data/defaultSplit';
import {
  buildBackupFilename,
  createBackupPayload,
  hydrateAppState,
  validateBackupJson,
} from './storage';
import {
  calculateWeightDelta,
  commitExerciseBaseline,
  computeWeeklyStats,
  deriveDayAnatomy,
  filterExercises,
  getEffectivePrWeight,
  getLocalizedText,
  inferDefaultMuscleForDay,
  insertExerciseAtPosition,
  isNewPersonalRecord,
  reorderList,
} from './workoutLogic';

test('default split has 7 days in exact Saturday-to-Friday order', () => {
  const days = createDefaultDays();
  assert.equal(days.length, 7);
  assert.deepEqual(
    days.map((d) => d.id),
    [
      'saturday',
      'sunday',
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
    ]
  );
  assert.equal(days[2].isRestDay, true); // Monday
  assert.equal(days[6].isRestDay, true); // Friday
  assert.equal(days.filter((d) => !d.isRestDay).length, 5);
});

test('calculateWeightDelta handles positive, neutral, negative, and float precision', () => {
  const up = calculateWeightDelta(102.5, 100, 'kg');
  assert.equal(up.direction, 'up');
  assert.equal(up.diff, 2.5);
  assert.equal(up.formatted, '+2.5 kg ↑');

  const eq = calculateWeightDelta(80, 80, 'kg');
  assert.equal(eq.direction, 'equal');
  assert.equal(eq.diff, 0);
  assert.equal(eq.formatted, '0 kg =');

  const down = calculateWeightDelta(77.5, 80, 'kg');
  assert.equal(down.direction, 'down');
  assert.equal(down.diff, -2.5);
  assert.equal(down.formatted, '-2.5 kg ↓');

  const floatCheck = calculateWeightDelta(82.5, 80.1, 'kg');
  assert.equal(floatCheck.diff, 2.4);
  assert.equal(floatCheck.formatted, '+2.4 kg ↑');
});

test('PR detection triggers only when currentWeight strictly exceeds stored PR', () => {
  const days = createDefaultDays();
  const bench = days[0].exercises[0]; // 102.5 vs PR 100
  assert.equal(isNewPersonalRecord(bench), true);
  assert.equal(getEffectivePrWeight(bench), 102.5);

  const incline = days[0].exercises[1]; // 40 vs PR 42.5
  assert.equal(isNewPersonalRecord(incline), false);
  assert.equal(getEffectivePrWeight(incline), 42.5);

  const logged = commitExerciseBaseline(bench, '2026-12-07T10:00:00.000Z');
  assert.equal(logged.previousWeight, 102.5);
  assert.equal(logged.prWeight, 102.5);
  assert.equal(isNewPersonalRecord(logged), false);
});

test('deriveDayAnatomy maps active target regions accurately and stays empty on rest days', () => {
  const days = createDefaultDays();

  const sat = deriveDayAnatomy(days[0]); // Chest & Triceps
  assert.deepEqual(sat.primaryMuscles.sort(), ['chest', 'triceps']);
  assert.deepEqual(sat.activeRegions.sort(), ['chest', 'triceps']);

  const mon = deriveDayAnatomy(days[2]); // Rest day
  assert.deepEqual(mon.activeRegions, []);

  const tue = deriveDayAnatomy(days[3]); // Shoulders (front/side/rear), Traps, Forearms
  assert.equal(tue.activeRegions.includes('frontDelts'), true);
  assert.equal(tue.activeRegions.includes('sideDelts'), true);
  assert.equal(tue.activeRegions.includes('rearDelts'), true);
  assert.equal(tue.activeRegions.includes('traps'), true);
  assert.equal(tue.activeRegions.includes('forearms'), true);
});

test('reorderList moves items safely without mutating and respects boundaries', () => {
  const items = ['a', 'b', 'c'];
  assert.deepEqual(reorderList(items, 0, 'up'), ['a', 'b', 'c']);
  assert.deepEqual(reorderList(items, 2, 'down'), ['a', 'b', 'c']);
  assert.deepEqual(reorderList(items, 1, 'up'), ['b', 'a', 'c']);
  assert.deepEqual(reorderList(items, 1, 'down'), ['a', 'c', 'b']);
  assert.deepEqual(items, ['a', 'b', 'c']);
});

test('filterExercises searches bilingual names and filters by muscle group across week', () => {
  const days = createDefaultDays();

  const arabicHits = filterExercises(days, {
    scope: 'week',
    activeDayId: 'saturday',
    muscleFilter: 'all',
    query: 'سكوات',
  });
  assert.equal(arabicHits.length, 1);
  assert.equal(arabicHits[0].dayId, 'thursday');

  const trapsHits = filterExercises(days, {
    scope: 'week',
    activeDayId: 'saturday',
    muscleFilter: 'traps',
    query: '',
  });
  assert.equal(trapsHits.length, 2);
  assert.equal(trapsHits.every((m) => m.dayId === 'tuesday'), true);
});

test('getLocalizedText falls back cleanly when one language is empty', () => {
  assert.equal(getLocalizedText({ en: 'Cable Fly', ar: '' }, 'ar'), 'Cable Fly');
  assert.equal(getLocalizedText({ en: '', ar: 'تفتيح كيبل' }, 'en'), 'تفتيح كيبل');
});

test('computeWeeklyStats aggregates counts and active day completion percentage', () => {
  const days = createDefaultDays();
  days[0].exercises[0].completed = true;
  days[0].exercises[1].completed = true;
  days[0].exercises[2].completed = true;
  const stats = computeWeeklyStats(days, 'saturday');
  assert.equal(stats.trainingDaysCount, 5);
  assert.equal(stats.activeDayCompletedCount, 3);
  assert.equal(stats.activeDayTotalCount, 6);
  assert.equal(stats.activeDayCompletionPct, 50);
});

test('backup validation accepts valid SAVAGE WOLF export and rejects corrupt payloads', () => {
  const initial = createInitialAppState();
  const payload = createBackupPayload(initial);
  const raw = JSON.stringify(payload);

  const result = validateBackupJson(raw);
  assert.equal(result.valid, true);
  assert.equal(result.state?.days.length, 7);
  assert.equal(result.exerciseCount, 31);

  assert.equal(validateBackupJson('not json{{{').valid, false);
  assert.equal(validateBackupJson(JSON.stringify({ app: 'OTHER', days: [] })).valid, false);
  assert.equal(validateBackupJson(JSON.stringify({ days: [1, 2, 3] })).valid, false);
  assert.equal(hydrateAppState(null), null);

  const file = buildBackupFilename(new Date(2026, 11, 7, 14, 5));
  assert.equal(file, 'savage-wolf-backup-2026-12-07_14-05.json');
});

test('insertExerciseAtPosition inserts after muscle group, at top, or at bottom cleanly', () => {
  const days = createDefaultDays();
  const saturday = days[0]; // 4 chest (0..3), 2 triceps (4..5)
  const newChest = {
    ...saturday.exercises[0],
    id: 'custom-chest',
    name: { en: 'Cable Crossover', ar: 'كروس أوفر' },
    muscleGroup: 'chest' as const,
  };

  const afterGroup = insertExerciseAtPosition(
    saturday.exercises,
    newChest,
    'after_muscle_group'
  );
  assert.equal(afterGroup.length, 7);
  assert.equal(afterGroup[4].id, 'custom-chest');
  assert.equal(afterGroup[5].muscleGroup, 'triceps');

  const atEnd = insertExerciseAtPosition(
    saturday.exercises,
    newChest,
    'end_of_day'
  );
  assert.equal(atEnd[6].id, 'custom-chest');

  const atTop = insertExerciseAtPosition(
    saturday.exercises,
    newChest,
    'top_of_day'
  );
  assert.equal(atTop[0].id, 'custom-chest');

  const newLegs = {
    ...newChest,
    id: 'custom-legs',
    muscleGroup: 'legs' as const,
  };
  const fallbackEnd = insertExerciseAtPosition(
    saturday.exercises,
    newLegs,
    'after_muscle_group'
  );
  assert.equal(fallbackEnd[6].id, 'custom-legs');

  assert.equal(inferDefaultMuscleForDay(days[0], 'all'), 'chest');
  assert.equal(inferDefaultMuscleForDay(days[0], 'triceps'), 'triceps');
  assert.equal(inferDefaultMuscleForDay(days[5], 'all'), 'legs');
});
