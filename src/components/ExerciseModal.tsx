import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { TranslationDictionary } from '../data/translations';
import {
  MUSCLE_GROUPS,
  TRAINING_METHODS,
  type AnatomySubRegion,
  type Exercise,
  type ExerciseInsertPosition,
  type MuscleGroup,
  type TrainingMethod,
} from '../types/workout';
import { defaultAnatomyForMuscle, roundWeight } from '../utils/workoutLogic';

export interface ExerciseFormPayload {
  nameEn: string;
  nameAr: string;
  muscleGroup: MuscleGroup;
  anatomyRegions: AnatomySubRegion[];
  method: TrainingMethod;
  sets: number;
  reps: string;
  currentWeight: number;
  previousWeight: number;
  prWeight: number;
  notes: string;
  insertPosition: ExerciseInsertPosition;
}

interface ExerciseModalProps {
  open: boolean;
  editingExercise: Exercise | null;
  defaultMuscleGroup?: MuscleGroup;
  dayContextLabel?: string;
  onSave: (payload: ExerciseFormPayload) => void;
  onClose: () => void;
  t: TranslationDictionary;
}

const SHOULDER_SUBREGIONS: AnatomySubRegion[] = [
  'frontDelts',
  'sideDelts',
  'rearDelts',
];

const INSERT_OPTIONS: ExerciseInsertPosition[] = [
  'after_muscle_group',
  'end_of_day',
  'top_of_day',
];

export function ExerciseModal({
  open,
  editingExercise,
  defaultMuscleGroup = 'chest',
  dayContextLabel,
  onSave,
  onClose,
  t,
}: ExerciseModalProps) {
  const [nameEn, setNameEn] = useState('');
  const [nameAr, setNameAr] = useState('');
  const [muscleGroup, setMuscleGroup] = useState<MuscleGroup>(defaultMuscleGroup);
  const [shoulderHeads, setShoulderHeads] = useState<AnatomySubRegion[]>([
    'frontDelts',
    'sideDelts',
  ]);
  const [method, setMethod] = useState<TrainingMethod>('classic');
  const [sets, setSets] = useState('4');
  const [reps, setReps] = useState('8-10');
  const [currentWeight, setCurrentWeight] = useState('40');
  const [previousWeight, setPreviousWeight] = useState('40');
  const [prWeight, setPrWeight] = useState('40');
  const [notes, setNotes] = useState('');
  const [insertPosition, setInsertPosition] =
    useState<ExerciseInsertPosition>('after_muscle_group');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (editingExercise) {
      setNameEn(editingExercise.name.en);
      setNameAr(editingExercise.name.ar);
      setMuscleGroup(editingExercise.muscleGroup);
      const existingHeads = (editingExercise.anatomyRegions ?? []).filter((r) =>
        SHOULDER_SUBREGIONS.includes(r)
      );
      setShoulderHeads(
        existingHeads.length > 0
          ? existingHeads
          : ['frontDelts', 'sideDelts', 'rearDelts']
      );
      setMethod(editingExercise.method);
      setSets(String(editingExercise.sets));
      setReps(editingExercise.reps);
      setCurrentWeight(String(editingExercise.currentWeight));
      setPreviousWeight(String(editingExercise.previousWeight));
      setPrWeight(String(editingExercise.prWeight));
      setNotes(editingExercise.notes ?? '');
      setInsertPosition('end_of_day');
    } else {
      setNameEn('');
      setNameAr('');
      setMuscleGroup(defaultMuscleGroup);
      setShoulderHeads(['frontDelts', 'sideDelts', 'rearDelts']);
      setMethod('classic');
      setSets('4');
      setReps('8-10');
      setCurrentWeight('40');
      setPreviousWeight('40');
      setPrWeight('40');
      setNotes('');
      setInsertPosition('after_muscle_group');
    }
  }, [open, editingExercise, defaultMuscleGroup]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const toggleShoulderHead = (head: AnatomySubRegion) => {
    setShoulderHeads((prev) => {
      if (prev.includes(head)) {
        if (prev.length === 1) return prev; // Keep at least one head selected
        return prev.filter((item) => item !== head);
      }
      return [...prev, head];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim() && !nameAr.trim()) {
      setError(t.exerciseModal.errorNameRequired);
      return;
    }

    const parsedSets = Number(sets);
    const parsedCurr = Number(currentWeight);
    const parsedPrev = Number(previousWeight);
    const parsedPr = Number(prWeight);

    if (
      !Number.isFinite(parsedSets) ||
      parsedSets < 1 ||
      !Number.isFinite(parsedCurr) ||
      parsedCurr < 0 ||
      !Number.isFinite(parsedPrev) ||
      parsedPrev < 0 ||
      !Number.isFinite(parsedPr) ||
      parsedPr < 0
    ) {
      setError(t.exerciseModal.errorInvalidNumbers);
      return;
    }

    const cleanNameEn = nameEn.trim() || nameAr.trim();
    const cleanNameAr = nameAr.trim() || nameEn.trim();
    const anatomyRegions =
      muscleGroup === 'shoulders'
        ? shoulderHeads
        : defaultAnatomyForMuscle(muscleGroup);

    onSave({
      nameEn: cleanNameEn,
      nameAr: cleanNameAr,
      muscleGroup,
      anatomyRegions,
      method,
      sets: Math.min(99, Math.round(parsedSets)),
      reps: reps.trim() || '8-12',
      currentWeight: roundWeight(parsedCurr),
      previousWeight: roundWeight(parsedPrev),
      prWeight: roundWeight(parsedPr),
      notes: notes.trim(),
      insertPosition,
    });
  };

  const inputClass =
    'mt-1.5 w-full rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] px-3 py-2 text-sm text-[#08080A] placeholder:text-[#57534E]/60 focus:border-[#08080A] dark:border-[#26262C] dark:bg-[#0B0B0E] dark:text-[#F5F0E6] dark:placeholder:text-[#A8A29E]/50 dark:focus:border-[#FAF6EE]';

  const insertLabelMap: Record<ExerciseInsertPosition, string> = {
    after_muscle_group: t.exerciseModal.insertAfterMuscle,
    end_of_day: t.exerciseModal.insertEndOfDay,
    top_of_day: t.exerciseModal.insertTopOfDay,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exercise-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-6 text-[#08080A] shadow-2xl dark:border-[#2A2A30] dark:bg-[#111114] dark:text-[#F5F0E6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2DCD0] pb-4 dark:border-[#222226]">
          <div>
            <h2
              id="exercise-modal-title"
              className="font-heading text-lg font-bold text-[#08080A] dark:text-[#FAF6EE]"
            >
              {editingExercise
                ? t.exerciseModal.editTitle
                : t.exerciseModal.addTitle}
            </h2>
            {dayContextLabel && (
              <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#A8A29E]">
                {dayContextLabel}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.exerciseModal.cancel}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#57534E] hover:bg-[#EFEAE0] hover:text-[#08080A] dark:text-[#A8A29E] dark:hover:bg-[#1C1C22] dark:hover:text-[#F5F0E6] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {error && (
            <p
              role="alert"
              className="rounded-lg border border-[#B32E26]/40 bg-[#B32E26]/10 px-3.5 py-2.5 text-xs font-medium text-[#96251E] dark:border-[#D94A40]/40 dark:bg-[#D94A40]/15 dark:text-[#F28B82]"
            >
              {error}
            </p>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ex-name-en"
                className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseModal.nameEnLabel}
              </label>
              <input
                id="ex-name-en"
                type="text"
                dir="ltr"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder={t.exerciseModal.nameEnPlaceholder}
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="ex-name-ar"
                className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseModal.nameArLabel}
              </label>
              <input
                id="ex-name-ar"
                type="text"
                dir="rtl"
                value={nameAr}
                onChange={(e) => setNameAr(e.target.value)}
                placeholder={t.exerciseModal.nameArPlaceholder}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ex-muscle"
                className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseModal.muscleLabel}
              </label>
              <select
                id="ex-muscle"
                value={muscleGroup}
                onChange={(e) => setMuscleGroup(e.target.value as MuscleGroup)}
                className={inputClass}
              >
                {MUSCLE_GROUPS.map((m) => (
                  <option key={m} value={m}>
                    {t.muscles[m]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ex-method"
                className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseModal.methodLabel}
              </label>
              <select
                id="ex-method"
                value={method}
                onChange={(e) => setMethod(e.target.value as TrainingMethod)}
                className={inputClass}
              >
                {TRAINING_METHODS.map((tm) => (
                  <option key={tm} value={tm}>
                    {t.methods[tm].label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {muscleGroup === 'shoulders' && (
            <div>
              <span className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
                {t.exerciseModal.shoulderRegionsLabel}
              </span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {SHOULDER_SUBREGIONS.map((head) => {
                  const selected = shoulderHeads.includes(head);
                  return (
                    <button
                      key={head}
                      type="button"
                      onClick={() => toggleShoulderHead(head)}
                      aria-pressed={selected}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#08080A] bg-[#08080A] text-[#FAF6EE] dark:border-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A]'
                          : 'border-[#E2DCD0] bg-transparent text-[#57534E] hover:text-[#08080A] dark:border-[#26262C] dark:text-[#A8A29E] dark:hover:text-[#F5F0E6]'
                      }`}
                    >
                      {t.anatomyRegions[head]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
            {t.methods[method].description}
          </p>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="ex-sets"
                className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseModal.setsLabel}
              </label>
              <input
                id="ex-sets"
                type="number"
                min={1}
                max={99}
                value={sets}
                onChange={(e) => setSets(e.target.value)}
                className={`${inputClass} font-numeric`}
              />
            </div>

            <div>
              <label
                htmlFor="ex-reps"
                className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseModal.repsLabel}
              </label>
              <input
                id="ex-reps"
                type="text"
                value={reps}
                onChange={(e) => setReps(e.target.value)}
                placeholder={t.exerciseModal.repsPlaceholder}
                className={`${inputClass} font-numeric`}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="ex-curr-wt"
                className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseModal.currentWeightLabel}
              </label>
              <input
                id="ex-curr-wt"
                type="number"
                step="0.5"
                min={0}
                value={currentWeight}
                onChange={(e) => setCurrentWeight(e.target.value)}
                className={`${inputClass} font-numeric`}
              />
            </div>

            <div>
              <label
                htmlFor="ex-prev-wt"
                className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseModal.previousWeightLabel}
              </label>
              <input
                id="ex-prev-wt"
                type="number"
                step="0.5"
                min={0}
                value={previousWeight}
                onChange={(e) => setPreviousWeight(e.target.value)}
                className={`${inputClass} font-numeric`}
              />
            </div>

            <div>
              <label
                htmlFor="ex-pr-wt"
                className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
              >
                {t.exerciseModal.prWeightLabel}
              </label>
              <input
                id="ex-pr-wt"
                type="number"
                step="0.5"
                min={0}
                value={prWeight}
                onChange={(e) => setPrWeight(e.target.value)}
                className={`${inputClass} font-numeric`}
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="ex-notes"
              className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
            >
              {t.exerciseModal.notesLabel}
            </label>
            <input
              id="ex-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={t.exerciseModal.notesPlaceholder}
              className={inputClass}
            />
          </div>

          {!editingExercise && (
            <div>
              <span className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
                {t.exerciseModal.insertPositionLabel}
              </span>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {INSERT_OPTIONS.map((option) => {
                  const selected = insertPosition === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setInsertPosition(option)}
                      aria-pressed={selected}
                      className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        selected
                          ? 'border-[#08080A] bg-[#08080A] text-[#FAF6EE] dark:border-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A]'
                          : 'border-[#E2DCD0] bg-transparent text-[#57534E] hover:text-[#08080A] dark:border-[#26262C] dark:text-[#A8A29E] dark:hover:text-[#F5F0E6]'
                      }`}
                    >
                      {insertLabelMap[option]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 border-t border-[#E2DCD0] pt-4 dark:border-[#222226]">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E2DCD0] px-4 py-2 text-sm font-medium text-[#08080A] transition-colors hover:bg-[#EFEAE0] dark:border-[#26262C] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F] cursor-pointer"
            >
              {t.exerciseModal.cancel}
            </button>
            <button
              type="submit"
              className="rounded-lg bg-[#08080A] px-5 py-2 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#222226] dark:bg-[#FAF6EE] dark:text-[#08080A] dark:hover:bg-[#EAE3D5] cursor-pointer"
            >
              {editingExercise ? t.exerciseModal.save : t.exerciseModal.add}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
