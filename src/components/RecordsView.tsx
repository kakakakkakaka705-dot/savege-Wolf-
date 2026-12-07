import { useMemo, useState } from 'react';
import { Check, Pencil, Trophy } from 'lucide-react';
import type { TranslationDictionary } from '../data/translations';
import {
  MUSCLE_GROUPS,
  type DayId,
  type Exercise,
  type Language,
  type MuscleGroup,
  type PersonalRecordEntry,
  type WorkoutDay,
} from '../types/workout';
import {
  calculateWeightDelta,
  formatWeightNumber,
  getEffectivePrWeight,
  getLocalizedText,
  isNewPersonalRecord,
  roundWeight,
} from '../utils/workoutLogic';

interface RecordsViewProps {
  days: WorkoutDay[];
  personalRecords: Record<string, PersonalRecordEntry>;
  onUpdatePr: (dayId: DayId, exerciseId: string, newPr: number) => void;
  onJumpToDay: (dayId: DayId) => void;
  language: Language;
  t: TranslationDictionary;
}

type SortKey = 'heaviest' | 'name' | 'muscle';

interface RecordRow {
  dayId: DayId;
  exercise: Exercise;
  effectivePr: number;
  isLivePr: boolean;
  deltaDiff: number;
  deltaFormatted: string;
  deltaDirection: 'up' | 'down' | 'equal';
}

export function RecordsView({
  days,
  personalRecords,
  onUpdatePr,
  onJumpToDay,
  language,
  t,
}: RecordsViewProps) {
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'all'>('all');
  const [sortBy, setSortBy] = useState<SortKey>('heaviest');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftPr, setDraftPr] = useState('');

  const allRows = useMemo<RecordRow[]>(() => {
    const rows: RecordRow[] = [];
    for (const day of days) {
      for (const exercise of day.exercises) {
        const stored = personalRecords[exercise.id];
        const effectivePr = getEffectivePrWeight(exercise, stored);
        const isLivePr = isNewPersonalRecord(exercise, stored);
        const delta = calculateWeightDelta(
          exercise.currentWeight,
          exercise.previousWeight,
          t.exerciseCard.unitKg
        );
        rows.push({
          dayId: day.id,
          exercise,
          effectivePr,
          isLivePr,
          deltaDiff: delta.diff,
          deltaFormatted: delta.formatted,
          deltaDirection: delta.direction,
        });
      }
    }
    return rows;
  }, [days, personalRecords, t.exerciseCard.unitKg]);

  const filteredRows = useMemo(() => {
    const base =
      muscleFilter === 'all'
        ? allRows
        : allRows.filter((r) => r.exercise.muscleGroup === muscleFilter);

    return [...base].sort((a, b) => {
      if (sortBy === 'heaviest') return b.effectivePr - a.effectivePr;
      if (sortBy === 'muscle') {
        return t.muscles[a.exercise.muscleGroup].localeCompare(
          t.muscles[b.exercise.muscleGroup]
        );
      }
      return getLocalizedText(a.exercise.name, language).localeCompare(
        getLocalizedText(b.exercise.name, language)
      );
    });
  }, [allRows, muscleFilter, sortBy, language, t.muscles]);

  const heaviestLift = allRows.reduce(
    (max, r) => (r.effectivePr > max ? r.effectivePr : max),
    0
  );
  const livePrCount = allRows.filter((r) => r.isLivePr).length;
  const gainingCount = allRows.filter((r) => r.deltaDiff > 0).length;

  const startEdit = (row: RecordRow) => {
    setEditingId(row.exercise.id);
    setDraftPr(String(row.effectivePr));
  };

  const commitEdit = (row: RecordRow) => {
    const val = Number(draftPr);
    if (Number.isFinite(val) && val >= 0) {
      onUpdatePr(row.dayId, row.exercise.id, roundWeight(val));
    }
    setEditingId(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#08080A] dark:text-[#FAF6EE]">
          {t.records.title}
        </h1>
        <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
          {t.records.subtitle}
        </p>
      </div>

      {/* KPI Strip */}
      <div className="overflow-hidden rounded-xl border border-[#E2DCD0] bg-[#E2DCD0] dark:border-[#222226] dark:bg-[#222226]">
        <div className="grid grid-cols-2 gap-px sm:grid-cols-4">
          <div className="bg-[#FAF7F2] px-5 py-4 dark:bg-[#111114]">
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              {t.records.totalTracked}
            </p>
            <p className="mt-1 font-numeric text-2xl font-bold text-[#08080A] dark:text-[#FAF6EE]">
              {allRows.length}
            </p>
          </div>
          <div className="bg-[#FAF7F2] px-5 py-4 dark:bg-[#111114]">
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              {t.records.heaviestLift}
            </p>
            <p className="mt-1 font-numeric text-2xl font-bold text-[#08080A] dark:text-[#FAF6EE]">
              {formatWeightNumber(heaviestLift)}{' '}
              <span className="text-xs font-normal text-[#57534E] dark:text-[#A8A29E]">
                {t.exerciseCard.unitKg}
              </span>
            </p>
          </div>
          <div className="bg-[#FAF7F2] px-5 py-4 dark:bg-[#111114]">
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              {t.records.newSessionPrs}
            </p>
            <p className="mt-1 font-numeric text-2xl font-bold text-[#8A6518] dark:text-[#E2BD6B]">
              {livePrCount}
            </p>
          </div>
          <div className="bg-[#FAF7F2] px-5 py-4 dark:bg-[#111114]">
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              {t.records.overloadPositive}
            </p>
            <p className="mt-1 font-numeric text-2xl font-bold text-emerald-700 dark:text-emerald-400">
              {gainingCount}
            </p>
          </div>
        </div>
      </div>

      {/* Filters & Sort Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:pb-0">
          <button
            type="button"
            onClick={() => setMuscleFilter('all')}
            aria-pressed={muscleFilter === 'all'}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              muscleFilter === 'all'
                ? 'border-[#08080A] bg-[#08080A] text-[#FAF6EE] dark:border-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A]'
                : 'border-[#E2DCD0] bg-[#FAF7F2] text-[#57534E] hover:text-[#08080A] dark:border-[#222226] dark:bg-[#111114] dark:text-[#A8A29E] dark:hover:text-[#F5F0E6]'
            }`}
          >
            {t.filters.allMuscles}
          </button>
          {MUSCLE_GROUPS.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMuscleFilter(m)}
              aria-pressed={muscleFilter === m}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                muscleFilter === m
                  ? 'border-[#08080A] bg-[#08080A] text-[#FAF6EE] dark:border-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A]'
                  : 'border-[#E2DCD0] bg-[#FAF7F2] text-[#57534E] hover:text-[#08080A] dark:border-[#222226] dark:bg-[#111114] dark:text-[#A8A29E] dark:hover:text-[#F5F0E6]'
              }`}
            >
              {t.muscles[m]}
            </button>
          ))}
        </div>

        <select
          aria-label="Sort personal records"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as SortKey)}
          className="h-9 rounded-lg border border-[#E2DCD0] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#08080A] dark:border-[#222226] dark:bg-[#111114] dark:text-[#F5F0E6] shrink-0 cursor-pointer"
        >
          <option value="heaviest">{t.records.sortHeaviest}</option>
          <option value="name">{t.records.sortName}</option>
          <option value="muscle">{t.records.sortMuscle}</option>
        </select>
      </div>

      {/* Table Container */}
      <div className="overflow-hidden rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] dark:border-[#222226] dark:bg-[#111114]">
        {filteredRows.length === 0 ? (
          <p className="p-8 text-center text-sm text-[#57534E] dark:text-[#A8A29E]">
            {t.records.noRecords}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-start text-sm">
              <thead>
                <tr className="border-b border-[#E2DCD0] text-xs text-[#57534E] dark:border-[#222226] dark:text-[#A8A29E]">
                  <th className="px-4 py-3 text-start font-semibold">
                    {t.records.colExercise}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {t.records.colMuscle}
                  </th>
                  <th className="px-4 py-3 text-start font-semibold">
                    {t.records.colDay}
                  </th>
                  <th className="px-4 py-3 text-end font-semibold">
                    {t.records.colAllTimePr}
                  </th>
                  <th className="px-4 py-3 text-end font-semibold">
                    {t.records.colCurrent}
                  </th>
                  <th className="px-4 py-3 text-end font-semibold">
                    {t.records.colDelta}
                  </th>
                  <th className="px-4 py-3 text-end font-semibold">
                    {t.records.colActions}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DCD0] dark:divide-[#222226]">
                {filteredRows.map((row) => {
                  const name = getLocalizedText(row.exercise.name, language);
                  const isEditing = editingId === row.exercise.id;
                  const deltaClass =
                    row.deltaDirection === 'up'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : row.deltaDirection === 'down'
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-[#57534E] dark:text-[#A8A29E]';

                  return (
                    <tr
                      key={row.exercise.id}
                      className="transition-colors hover:bg-[#EFEAE0]/60 dark:hover:bg-[#17171B]"
                    >
                      <td className="px-4 py-3 font-medium text-[#08080A] dark:text-[#FAF6EE]">
                        <div className="flex items-center gap-2">
                          <span>{name}</span>
                          {row.isLivePr && (
                            <span className="inline-flex items-center gap-1 font-numeric text-[11px] font-bold text-[#8A6518] dark:text-[#E2BD6B]">
                              <Trophy className="h-3 w-3" aria-hidden="true" />
                              {t.records.livePrBadge}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-[#57534E] dark:text-[#A8A29E]">
                        {t.muscles[row.exercise.muscleGroup]}
                      </td>
                      <td className="px-4 py-3 text-xs">
                        <button
                          type="button"
                          onClick={() => onJumpToDay(row.dayId)}
                          className="text-[#57534E] underline decoration-[#57534E]/40 underline-offset-2 hover:text-[#08080A] dark:text-[#A8A29E] dark:hover:text-[#FAF6EE] cursor-pointer"
                        >
                          {t.days[row.dayId].full}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-end font-numeric font-bold text-[#08080A] dark:text-[#FAF6EE]">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.5"
                            min={0}
                            autoFocus
                            value={draftPr}
                            onChange={(e) => setDraftPr(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitEdit(row);
                              if (e.key === 'Escape') setEditingId(null);
                            }}
                            aria-label={`${t.records.colAllTimePr}: ${name}`}
                            className="h-8 w-20 rounded-md border border-[#08080A] bg-[#F5F0E6] px-2 text-end font-numeric text-xs font-bold dark:border-[#FAF6EE] dark:bg-[#08080A]"
                          />
                        ) : (
                          <span>
                            {formatWeightNumber(row.effectivePr)}{' '}
                            <span className="text-xs font-normal text-[#57534E] dark:text-[#A8A29E]">
                              {t.exerciseCard.unitKg}
                            </span>
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-end font-numeric text-[#57534E] dark:text-[#A8A29E]">
                        {formatWeightNumber(row.exercise.currentWeight)}{' '}
                        {t.exerciseCard.unitKg}
                      </td>
                      <td
                        className={`px-4 py-3 text-end font-numeric text-xs font-semibold whitespace-nowrap ${deltaClass}`}
                      >
                        {row.deltaFormatted}
                      </td>
                      <td className="px-4 py-3 text-end">
                        {isEditing ? (
                          <button
                            type="button"
                            onClick={() => commitEdit(row)}
                            aria-label={`${t.records.savePr}: ${name}`}
                            className="inline-flex h-8 items-center gap-1 rounded-md bg-[#08080A] px-2.5 text-xs font-semibold text-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A] cursor-pointer"
                          >
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            {t.records.savePr}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEdit(row)}
                            aria-label={`${t.records.editPr}: ${name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-[#57534E] hover:bg-[#EFEAE0] hover:text-[#08080A] dark:text-[#A8A29E] dark:hover:bg-[#1C1C22] dark:hover:text-[#FAF6EE] cursor-pointer"
                          >
                            <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
