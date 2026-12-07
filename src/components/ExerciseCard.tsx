import {
  ArrowDown,
  ArrowUp,
  Check,
  Minus,
  Pencil,
  Plus,
  RotateCw,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { TranslationDictionary } from '../data/translations';
import {
  TRAINING_METHODS,
  type Exercise,
  type Language,
  type PersonalRecordEntry,
  type TrainingMethod,
} from '../types/workout';
import {
  calculateWeightDelta,
  formatWeightNumber,
  getLocalizedText,
  getStoredPrWeight,
  isNewPersonalRecord,
  roundWeight,
} from '../utils/workoutLogic';

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
  totalInDay: number;
  storedPr?: PersonalRecordEntry;
  workoutMode: boolean;
  showReorder: boolean;
  dayContextLabel?: string;
  onJumpToDay?: () => void;
  onToggleComplete: () => void;
  onUpdateWeight: (nextWeight: number) => void;
  onUpdateMethod: (method: TrainingMethod) => void;
  onUpdateSets: (sets: number) => void;
  onUpdateReps: (reps: string) => void;
  onLogBaseline: () => void;
  onMove: (direction: 'up' | 'down') => void;
  onEdit: () => void;
  onDelete: () => void;
  language: Language;
  t: TranslationDictionary;
}

export function ExerciseCard({
  exercise,
  index,
  totalInDay,
  storedPr,
  workoutMode,
  showReorder,
  dayContextLabel,
  onJumpToDay,
  onToggleComplete,
  onUpdateWeight,
  onUpdateMethod,
  onUpdateSets,
  onUpdateReps,
  onLogBaseline,
  onMove,
  onEdit,
  onDelete,
  language,
  t,
}: ExerciseCardProps) {
  const displayName = getLocalizedText(exercise.name, language);
  const muscleLabel = t.muscles[exercise.muscleGroup];
  const methodMeta = t.methods[exercise.method];
  const delta = calculateWeightDelta(
    exercise.currentWeight,
    exercise.previousWeight,
    t.exerciseCard.unitKg
  );
  const newPr = isNewPersonalRecord(exercise, storedPr);
  const storedPrVal = getStoredPrWeight(exercise, storedPr);
  const isBaselineSynced =
    roundWeight(exercise.currentWeight) ===
      roundWeight(exercise.previousWeight) && !newPr;

  const deltaTone =
    delta.direction === 'up'
      ? 'text-emerald-700 dark:text-emerald-400'
      : delta.direction === 'down'
        ? 'text-rose-700 dark:text-rose-400'
        : 'text-[#57534E] dark:text-[#A8A29E]';

  const handleStep = (amount: number) => {
    const next = roundWeight(Math.max(0, exercise.currentWeight + amount));
    onUpdateWeight(next);
  };

  const handleWeightInput = (raw: string) => {
    if (raw === '') {
      onUpdateWeight(0);
      return;
    }
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed >= 0) {
      onUpdateWeight(roundWeight(parsed));
    }
  };

  return (
    <article
      data-testid={`exercise-card-${exercise.id}`}
      className={`rounded-xl border transition-colors ${
        exercise.completed
          ? 'border-[#08080A]/25 bg-[#EFEAE0]/70 dark:border-[#FAF6EE]/20 dark:bg-[#141418]'
          : 'border-[#E2DCD0] bg-[#FAF7F2] dark:border-[#222226] dark:bg-[#111114]'
      }`}
    >
      <div className={workoutMode ? 'p-4 sm:p-6' : 'p-4 sm:p-5'}>
        {/* Top Row: Checkbox + Title/Metadata + PR/Actions */}
        <div className="flex items-start justify-between gap-3 sm:gap-4">
          <div className="flex min-w-0 flex-1 items-start gap-3.5">
            {/* Tactile Completion Checkbox */}
            <button
              type="button"
              role="checkbox"
              aria-checked={exercise.completed}
              aria-label={
                exercise.completed
                  ? `${t.exerciseCard.markIncomplete}: ${displayName}`
                  : `${t.exerciseCard.markComplete}: ${displayName}`
              }
              onClick={onToggleComplete}
              className={`mt-0.5 flex shrink-0 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                workoutMode ? 'h-12 w-12' : 'h-9 w-9 sm:h-10 sm:w-10'
              } ${
                exercise.completed
                  ? 'border-[#08080A] bg-[#08080A] text-[#FAF6EE] dark:border-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A]'
                  : 'border-[#C9C1B2] bg-transparent text-transparent hover:border-[#08080A] dark:border-[#35353E] dark:hover:border-[#FAF6EE]'
              }`}
            >
              <Check
                className={workoutMode ? 'h-6 w-6 stroke-[2.75]' : 'h-4.5 w-4.5 stroke-[2.75]'}
                aria-hidden="true"
              />
            </button>

            <div className="min-w-0 flex-1">
              {/* Quiet unboxed kicker metadata */}
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#57534E] dark:text-[#A8A29E]">
                <span className="font-numeric font-medium">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium text-[#08080A]/80 dark:text-[#F5F0E6]/80">
                  {muscleLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-medium">{methodMeta.shortLabel}</span>
                {dayContextLabel && (
                  <>
                    <span aria-hidden="true">·</span>
                    {onJumpToDay ? (
                      <button
                        type="button"
                        onClick={onJumpToDay}
                        className="underline decoration-[#57534E]/50 underline-offset-2 hover:text-[#08080A] dark:hover:text-[#FAF6EE] cursor-pointer"
                      >
                        {dayContextLabel}
                      </button>
                    ) : (
                      <span>{dayContextLabel}</span>
                    )}
                  </>
                )}
                {newPr && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 font-numeric font-bold text-[#8A6518] dark:text-[#E2BD6B]">
                      <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.exerciseCard.newPr}
                    </span>
                  </>
                )}
              </div>

              {/* Exercise Title */}
              <h3
                className={`mt-1 font-bold leading-snug text-[#08080A] dark:text-[#FAF6EE] ${
                  workoutMode ? 'text-lg sm:text-xl' : 'text-base sm:text-[17px]'
                } ${exercise.completed ? 'line-through opacity-60' : ''}`}
              >
                {displayName}
              </h3>

              {exercise.notes && (
                <p className="mt-1 text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                  {exercise.notes}
                </p>
              )}
            </div>
          </div>

          {/* Right Action Controls (hidden in focused Workout Mode to eliminate clutter) */}
          {!workoutMode && (
            <div className="flex items-center gap-1 shrink-0">
              {showReorder && (
                <>
                  <button
                    type="button"
                    onClick={() => onMove('up')}
                    disabled={index === 0}
                    aria-label={`${t.exerciseCard.moveUp}: ${displayName}`}
                    title={t.exerciseCard.moveUp}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#57534E] transition-colors hover:bg-[#EFEAE0] hover:text-[#08080A] disabled:opacity-25 disabled:pointer-events-none dark:text-[#A8A29E] dark:hover:bg-[#1C1C22] dark:hover:text-[#FAF6EE] cursor-pointer"
                  >
                    <ArrowUp className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onMove('down')}
                    disabled={index === totalInDay - 1}
                    aria-label={`${t.exerciseCard.moveDown}: ${displayName}`}
                    title={t.exerciseCard.moveDown}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-[#57534E] transition-colors hover:bg-[#EFEAE0] hover:text-[#08080A] disabled:opacity-25 disabled:pointer-events-none dark:text-[#A8A29E] dark:hover:bg-[#1C1C22] dark:hover:text-[#FAF6EE] cursor-pointer"
                  >
                    <ArrowDown className="h-4 w-4" aria-hidden="true" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={onEdit}
                aria-label={`${t.exerciseCard.edit}: ${displayName}`}
                title={t.exerciseCard.edit}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#E2DCD0] px-2.5 text-xs font-semibold text-[#08080A] transition-colors hover:bg-[#EFEAE0] dark:border-[#26262C] dark:text-[#F5F0E6] dark:hover:bg-[#1C1C22] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.exerciseCard.editShort}</span>
              </button>
              <button
                type="button"
                onClick={onDelete}
                aria-label={`${t.exerciseCard.delete}: ${displayName}`}
                title={t.exerciseCard.delete}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[#57534E] transition-colors hover:bg-[#B32E26]/12 hover:text-[#B32E26] dark:text-[#A8A29E] dark:hover:bg-[#D94A40]/15 dark:hover:text-[#F28B82] cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Hairline Divider */}
        <div className="my-4 h-px bg-[#E2DCD0] dark:bg-[#222226]" />

        {/* Metrics & Progressive Overload Row */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
          {/* Sets & Reps */}
          <div className="grid grid-cols-2 gap-3 lg:col-span-3">
            <div>
              <label
                htmlFor={`sets-${exercise.id}`}
                className="block text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseCard.sets}
              </label>
              {workoutMode ? (
                <p className="mt-1.5 font-numeric text-lg font-bold text-[#08080A] dark:text-[#FAF6EE]">
                  {exercise.sets}
                </p>
              ) : (
                <input
                  id={`sets-${exercise.id}`}
                  type="number"
                  min={1}
                  max={99}
                  value={exercise.sets}
                  onChange={(e) => {
                    const n = Number(e.target.value);
                    if (Number.isFinite(n) && n >= 1) {
                      onUpdateSets(Math.min(99, Math.round(n)));
                    }
                  }}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] px-2.5 font-numeric text-sm font-semibold text-[#08080A] dark:border-[#26262C] dark:bg-[#0B0B0E] dark:text-[#FAF6EE]"
                />
              )}
            </div>

            <div>
              <label
                htmlFor={`reps-${exercise.id}`}
                className="block text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseCard.reps}
              </label>
              {workoutMode ? (
                <p className="mt-1.5 font-numeric text-lg font-bold text-[#08080A] dark:text-[#FAF6EE]">
                  {exercise.reps}
                </p>
              ) : (
                <input
                  id={`reps-${exercise.id}`}
                  type="text"
                  value={exercise.reps}
                  onChange={(e) => onUpdateReps(e.target.value)}
                  className="mt-1 h-9 w-full rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] px-2.5 font-numeric text-sm font-semibold text-[#08080A] dark:border-[#26262C] dark:bg-[#0B0B0E] dark:text-[#FAF6EE]"
                />
              )}
            </div>
          </div>

          {/* Current Weight with Stepper */}
          <div className="lg:col-span-4">
            <label
              htmlFor={`weight-${exercise.id}`}
              className="block text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]"
            >
              {t.exerciseCard.currentWeight} ({t.exerciseCard.unitKg})
            </label>
            <div className="mt-1 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStep(-2.5)}
                aria-label={`${t.exerciseCard.decreaseWeight}: ${displayName}`}
                className={`flex shrink-0 items-center justify-center rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] text-[#08080A] transition-colors hover:bg-[#EFEAE0] dark:border-[#26262C] dark:bg-[#0B0B0E] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F] cursor-pointer ${
                  workoutMode ? 'h-11 w-11' : 'h-9 w-9'
                }`}
              >
                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <div className="relative flex-1">
                <input
                  id={`weight-${exercise.id}`}
                  type="number"
                  step="0.5"
                  min={0}
                  value={exercise.currentWeight}
                  onChange={(e) => handleWeightInput(e.target.value)}
                  className={`w-full rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] px-3 text-center font-numeric font-bold text-[#08080A] dark:border-[#26262C] dark:bg-[#0B0B0E] dark:text-[#FAF6EE] ${
                    workoutMode ? 'h-11 text-lg' : 'h-9 text-sm'
                  }`}
                />
              </div>
              <button
                type="button"
                onClick={() => handleStep(2.5)}
                aria-label={`${t.exerciseCard.increaseWeight}: ${displayName}`}
                className={`flex shrink-0 items-center justify-center rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] text-[#08080A] transition-colors hover:bg-[#EFEAE0] dark:border-[#26262C] dark:bg-[#0B0B0E] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F] cursor-pointer ${
                  workoutMode ? 'h-11 w-11' : 'h-9 w-9'
                }`}
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Previous Weight, Delta & PR Readout + Log Baseline CTA */}
          <div className="flex flex-wrap items-end justify-between gap-3 lg:col-span-5">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <div>
                <span className="block text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]">
                  {t.exerciseCard.previousWeight}
                </span>
                <span className="mt-0.5 block font-numeric text-sm font-medium text-[#57534E] dark:text-[#A8A29E]">
                  {formatWeightNumber(exercise.previousWeight)}{' '}
                  {t.exerciseCard.unitKg}
                </span>
              </div>

              <div>
                <span className="block text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]">
                  {t.exerciseCard.deltaLabel}
                </span>
                <span
                  data-testid={`delta-${exercise.id}`}
                  className={`mt-0.5 block font-numeric text-sm font-bold whitespace-nowrap ${deltaTone}`}
                >
                  {delta.formatted}
                </span>
              </div>

              <div>
                <span className="block text-[11px] font-medium text-[#57534E] dark:text-[#A8A29E]">
                  {t.exerciseCard.prRecord}
                </span>
                <span
                  className={`mt-0.5 block font-numeric text-sm font-semibold whitespace-nowrap ${
                    newPr
                      ? 'text-[#8A6518] dark:text-[#E2BD6B]'
                      : 'text-[#08080A] dark:text-[#F5F0E6]'
                  }`}
                >
                  {formatWeightNumber(
                    newPr ? exercise.currentWeight : storedPrVal
                  )}{' '}
                  {t.exerciseCard.unitKg}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogBaseline}
              disabled={isBaselineSynced}
              aria-label={`${t.exerciseCard.logBaseline}: ${displayName}`}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                isBaselineSynced
                  ? 'border-[#E2DCD0] text-[#57534E]/60 dark:border-[#222226] dark:text-[#A8A29E]/50 cursor-default'
                  : 'border-[#08080A] bg-[#08080A] text-[#FAF6EE] hover:bg-[#222226] dark:border-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A] dark:hover:bg-[#EAE3D5] cursor-pointer'
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              {isBaselineSynced
                ? t.exerciseCard.baselineLogged
                : t.exerciseCard.logBaseline}
            </button>
          </div>
        </div>

        {/* Training Method Selector + Concise Auto-Description */}
        <div className="mt-4 flex flex-col gap-1.5 border-t border-[#E2DCD0]/70 pt-3.5 dark:border-[#222226]/80 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <label
              htmlFor={`method-${exercise.id}`}
              className="text-xs font-medium text-[#57534E] dark:text-[#A8A29E] whitespace-nowrap"
            >
              {t.exerciseCard.method}:
            </label>
            {workoutMode ? (
              <span className="text-xs font-semibold text-[#08080A] dark:text-[#FAF6EE]">
                {methodMeta.label}
              </span>
            ) : (
              <select
                id={`method-${exercise.id}`}
                value={exercise.method}
                onChange={(e) =>
                  onUpdateMethod(e.target.value as TrainingMethod)
                }
                className="rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] ps-3 pe-7 py-1.5 text-xs font-semibold text-[#08080A] dark:border-[#26262C] dark:bg-[#0B0B0E] dark:text-[#FAF6EE] cursor-pointer"
              >
                {TRAINING_METHODS.map((tm) => (
                  <option key={tm} value={tm}>
                    {t.methods[tm].label}
                  </option>
                ))}
              </select>
            )}
          </div>
          <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
            {methodMeta.description}
          </p>
        </div>
      </div>
    </article>
  );
}
