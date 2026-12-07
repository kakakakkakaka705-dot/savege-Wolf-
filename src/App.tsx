import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCheck,
  Dumbbell,
  MoonStar,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { BackupView } from './components/BackupView';
import { ConfirmModal } from './components/ConfirmModal';
import { DayTabs } from './components/DayTabs';
import { ExerciseCard } from './components/ExerciseCard';
import {
  ExerciseModal,
  type ExerciseFormPayload,
} from './components/ExerciseModal';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { MuscleAnatomyCard } from './components/MuscleAnatomyCard';
import { PresetsView } from './components/PresetsView';
import { RecordsView } from './components/RecordsView';
import { WeeklySummaryBar } from './components/WeeklySummaryBar';
import {
  buildInitialPersonalRecords,
  createDefaultDays,
} from './data/defaultSplit';
import { TRANSLATIONS } from './data/translations';
import {
  MUSCLE_GROUPS,
  type AppState,
  type AppView,
  type DayId,
  type Exercise,
  type MuscleGroup,
  type SplitPreset,
  type TrainingMethod,
} from './types/workout';
import {
  createBackupPayload,
  loadStateFromStorage,
  saveStateToStorage,
  triggerJsonDownload,
} from './utils/storage';
import {
  cloneDays,
  commitExerciseBaseline,
  computeWeeklyStats,
  filterExercises,
  generateId,
  getLocalizedText,
  inferDefaultMuscleForDay,
  insertExerciseAtPosition,
  reorderList,
  roundWeight,
} from './utils/workoutLogic';

type PendingConfirm =
  | { type: 'delete-exercise'; dayId: DayId; exerciseId: string }
  | { type: 'reset-day' }
  | { type: 'reset-week' }
  | { type: 'load-preset'; preset: SplitPreset }
  | { type: 'delete-preset'; preset: SplitPreset }
  | { type: 'restore-backup'; state: AppState }
  | null;

export function App() {
  const [state, setState] = useState<AppState>(() => loadStateFromStorage());
  const [searchQuery, setSearchQuery] = useState('');
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'all'>('all');
  const [filterScope, setFilterScope] = useState<'day' | 'week'>('day');

  // Day focus title inline editing
  const [editingFocus, setEditingFocus] = useState(false);
  const [draftFocus, setDraftFocus] = useState('');

  // Exercise Add/Edit Modal
  const [exerciseModalOpen, setExerciseModalOpen] = useState(false);
  const [editingExerciseTarget, setEditingExerciseTarget] = useState<{
    dayId: DayId;
    exercise: Exercise;
  } | null>(null);

  // Safe confirmation modal
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);

  // Subtle toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const t = TRANSLATIONS[state.language];

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2600);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Sync HTML theme class, lang, and dir attributes
  useEffect(() => {
    const root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.lang = state.language;
    root.dir = state.language === 'ar' ? 'rtl' : 'ltr';
  }, [state.theme, state.language]);

  // Persist every state change safely to localStorage
  useEffect(() => {
    const ok = saveStateToStorage(state);
    if (!ok) {
      setToastMessage(TRANSLATIONS[state.language].toast.storageError);
    }
  }, [state]);

  const activeDay = useMemo(
    () =>
      state.days.find((d) => d.id === state.activeDayId) ?? state.days[0],
    [state.days, state.activeDayId]
  );

  const weeklyStats = useMemo(
    () => computeWeeklyStats(state.days, state.activeDayId),
    [state.days, state.activeDayId]
  );

  const hasActiveFilter =
    searchQuery.trim().length > 0 || muscleFilter !== 'all';

  const effectiveScope: 'day' | 'week' = state.workoutMode
    ? 'day'
    : filterScope;

  const visibleMatches = useMemo(
    () =>
      filterExercises(state.days, {
        scope: effectiveScope,
        activeDayId: state.activeDayId,
        muscleFilter: state.workoutMode ? 'all' : muscleFilter,
        query: state.workoutMode ? '' : searchQuery,
      }),
    [
      state.days,
      effectiveScope,
      state.activeDayId,
      state.workoutMode,
      muscleFilter,
      searchQuery,
    ]
  );

  const updateState = useCallback((updater: (prev: AppState) => AppState) => {
    setState((prev) => ({
      ...updater(prev),
      lastSavedAt: new Date().toISOString(),
    }));
  }, []);

  // Top-bar toggles
  const handleToggleLanguage = () => {
    updateState((prev) => ({
      ...prev,
      language: prev.language === 'en' ? 'ar' : 'en',
    }));
  };

  const handleToggleTheme = () => {
    updateState((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  const handleSelectView = (view: AppView) => {
    setEditingFocus(false);
    updateState((prev) => ({ ...prev, activeView: view }));
  };

  const handleSelectDay = (dayId: DayId) => {
    setEditingFocus(false);
    if (!hasActiveFilter) {
      setFilterScope('day');
    }
    updateState((prev) => ({ ...prev, activeDayId: dayId }));
  };

  const handleJumpToDay = (dayId: DayId) => {
    setEditingFocus(false);
    setSearchQuery('');
    setMuscleFilter('all');
    setFilterScope('day');
    updateState((prev) => ({
      ...prev,
      activeDayId: dayId,
      activeView: 'schedule',
    }));
  };

  const handleToggleAnatomy = () => {
    updateState((prev) => ({
      ...prev,
      anatomyExpanded: !prev.anatomyExpanded,
    }));
  };

  const handleToggleWorkoutMode = () => {
    setEditingFocus(false);
    updateState((prev) => ({
      ...prev,
      workoutMode: !prev.workoutMode,
    }));
  };

  const handleToggleRestDay = () => {
    setEditingFocus(false);
    updateState((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.id === prev.activeDayId ? { ...d, isRestDay: !d.isRestDay } : d
      ),
    }));
  };

  const handleStartEditFocus = () => {
    setDraftFocus(getLocalizedText(activeDay.focusTitle, state.language));
    setEditingFocus(true);
  };

  const handleSaveFocus = () => {
    const clean = draftFocus.trim();
    if (clean) {
      updateState((prev) => ({
        ...prev,
        days: prev.days.map((d) =>
          d.id === prev.activeDayId
            ? {
                ...d,
                focusTitle: {
                  ...d.focusTitle,
                  [prev.language]: clean,
                },
              }
            : d
        ),
      }));
    }
    setEditingFocus(false);
  };

  const handleBulkCompleteDay = (completed: boolean) => {
    updateState((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.id === prev.activeDayId
          ? {
              ...d,
              exercises: d.exercises.map((ex) => ({ ...ex, completed })),
            }
          : d
      ),
    }));
  };

  // Exercise mutations
  const mutateExercise = (
    dayId: DayId,
    exerciseId: string,
    transform: (ex: Exercise) => Exercise
  ) => {
    updateState((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.id === dayId
          ? {
              ...d,
              exercises: d.exercises.map((ex) =>
                ex.id === exerciseId ? transform(ex) : ex
              ),
            }
          : d
      ),
    }));
  };

  const handleLogBaseline = (dayId: DayId, exerciseId: string) => {
    const nowIso = new Date().toISOString();
    updateState((prev) => {
      const nextRecords = { ...prev.personalRecords };
      const nextDays = prev.days.map((d) => {
        if (d.id !== dayId) return d;
        return {
          ...d,
          exercises: d.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            const updated = commitExerciseBaseline(ex, nowIso);
            const existingRec = nextRecords[ex.id];
            const best = Math.max(existingRec?.weight ?? 0, updated.prWeight);
            nextRecords[ex.id] = {
              exerciseKey: ex.id,
              name: { ...updated.name },
              muscleGroup: updated.muscleGroup,
              weight: best,
              achievedAt:
                updated.prWeight > (existingRec?.weight ?? 0)
                  ? nowIso
                  : existingRec?.achievedAt ?? nowIso,
            };
            return { ...updated, prWeight: best };
          }),
        };
      });
      return { ...prev, days: nextDays, personalRecords: nextRecords };
    });
    showToast(t.toast.baselineUpdated);
  };

  const handleMoveExercise = (
    dayId: DayId,
    index: number,
    direction: 'up' | 'down'
  ) => {
    updateState((prev) => ({
      ...prev,
      days: prev.days.map((d) =>
        d.id === dayId
          ? { ...d, exercises: reorderList(d.exercises, index, direction) }
          : d
      ),
    }));
  };

  const handleOpenAddModal = () => {
    setEditingExerciseTarget(null);
    setExerciseModalOpen(true);
  };

  const handleOpenEditModal = (dayId: DayId, exercise: Exercise) => {
    setEditingExerciseTarget({ dayId, exercise });
    setExerciseModalOpen(true);
  };

  const handleSaveExercise = (payload: ExerciseFormPayload) => {
    const nowIso = new Date().toISOString();

    if (editingExerciseTarget) {
      const { dayId, exercise } = editingExerciseTarget;
      updateState((prev) => {
        const nextRecords = { ...prev.personalRecords };
        const updatedEx: Exercise = {
          ...exercise,
          name: { en: payload.nameEn, ar: payload.nameAr },
          muscleGroup: payload.muscleGroup,
          anatomyRegions: payload.anatomyRegions,
          method: payload.method,
          sets: payload.sets,
          reps: payload.reps,
          currentWeight: payload.currentWeight,
          previousWeight: payload.previousWeight,
          prWeight: payload.prWeight,
          notes: payload.notes || undefined,
        };
        nextRecords[exercise.id] = {
          exerciseKey: exercise.id,
          name: { ...updatedEx.name },
          muscleGroup: updatedEx.muscleGroup,
          weight: payload.prWeight,
          achievedAt:
            payload.prWeight !== exercise.prWeight
              ? nowIso
              : nextRecords[exercise.id]?.achievedAt ?? nowIso,
        };
        return {
          ...prev,
          days: prev.days.map((d) =>
            d.id === dayId
              ? {
                  ...d,
                  exercises: d.exercises.map((ex) =>
                    ex.id === exercise.id ? updatedEx : ex
                  ),
                }
              : d
          ),
          personalRecords: nextRecords,
        };
      });
      showToast(t.toast.exerciseUpdated);
    } else {
      const newId = generateId('ex');
      const newExercise: Exercise = {
        id: newId,
        name: { en: payload.nameEn, ar: payload.nameAr },
        muscleGroup: payload.muscleGroup,
        anatomyRegions: payload.anatomyRegions,
        method: payload.method,
        sets: payload.sets,
        reps: payload.reps,
        currentWeight: payload.currentWeight,
        previousWeight: payload.previousWeight,
        prWeight: payload.prWeight,
        prAchievedAt: nowIso,
        completed: false,
        notes: payload.notes || undefined,
      };
      updateState((prev) => ({
        ...prev,
        days: prev.days.map((d) =>
          d.id === prev.activeDayId
            ? {
                ...d,
                isRestDay: false,
                exercises: insertExerciseAtPosition(
                  d.exercises,
                  newExercise,
                  payload.insertPosition
                ),
              }
            : d
        ),
        personalRecords: {
          ...prev.personalRecords,
          [newId]: {
            exerciseKey: newId,
            name: { ...newExercise.name },
            muscleGroup: newExercise.muscleGroup,
            weight: payload.prWeight,
            achievedAt: nowIso,
          },
        },
      }));
      showToast(t.toast.exerciseAdded);
    }

    setExerciseModalOpen(false);
    setEditingExerciseTarget(null);
  };

  const handleUpdatePrFromLedger = (
    dayId: DayId,
    exerciseId: string,
    newPr: number
  ) => {
    const cleanPr = roundWeight(newPr);
    const nowIso = new Date().toISOString();
    updateState((prev) => {
      const nextRecords = { ...prev.personalRecords };
      const nextDays = prev.days.map((d) => {
        if (d.id !== dayId) return d;
        return {
          ...d,
          exercises: d.exercises.map((ex) => {
            if (ex.id !== exerciseId) return ex;
            nextRecords[exerciseId] = {
              exerciseKey: exerciseId,
              name: { ...ex.name },
              muscleGroup: ex.muscleGroup,
              weight: cleanPr,
              achievedAt: nowIso,
            };
            return { ...ex, prWeight: cleanPr, prAchievedAt: nowIso };
          }),
        };
      });
      return { ...prev, days: nextDays, personalRecords: nextRecords };
    });
    showToast(t.toast.prUpdated);
  };

  // Presets
  const handleSavePreset = (name: string, note: string) => {
    const newPreset: SplitPreset = {
      id: generateId('preset'),
      name,
      note: note || undefined,
      createdAt: new Date().toISOString(),
      isBuiltIn: false,
      days: cloneDays(state.days),
    };
    updateState((prev) => ({
      ...prev,
      presets: [newPreset, ...prev.presets],
    }));
    showToast(t.toast.presetSaved);
  };

  // Backup Export
  const handleExportBackup = () => {
    const payload = createBackupPayload(state);
    triggerJsonDownload(payload);
    showToast(t.toast.backupExported);
  };

  // Confirm modal dispatcher
  const handleConfirmAction = () => {
    if (!pendingConfirm) return;

    switch (pendingConfirm.type) {
      case 'delete-exercise': {
        const { dayId, exerciseId } = pendingConfirm;
        updateState((prev) => ({
          ...prev,
          days: prev.days.map((d) =>
            d.id === dayId
              ? {
                  ...d,
                  exercises: d.exercises.filter((ex) => ex.id !== exerciseId),
                }
              : d
          ),
        }));
        showToast(t.toast.exerciseDeleted);
        break;
      }
      case 'reset-day': {
        const defaults = createDefaultDays();
        updateState((prev) => {
          const defaultDay = defaults.find((d) => d.id === prev.activeDayId);
          if (!defaultDay) return prev;
          return {
            ...prev,
            days: prev.days.map((d) =>
              d.id === prev.activeDayId ? defaultDay : d
            ),
          };
        });
        showToast(t.toast.dayReset);
        break;
      }
      case 'reset-week': {
        const freshDays = createDefaultDays();
        updateState((prev) => ({
          ...prev,
          days: freshDays,
          personalRecords: buildInitialPersonalRecords(freshDays),
          workoutMode: false,
        }));
        showToast(t.toast.weekReset);
        break;
      }
      case 'load-preset': {
        const cloned = cloneDays(pendingConfirm.preset.days);
        updateState((prev) => ({
          ...prev,
          days: cloned,
          personalRecords: {
            ...buildInitialPersonalRecords(cloned),
            ...prev.personalRecords,
          },
          activeView: 'schedule',
        }));
        showToast(t.toast.presetLoaded);
        break;
      }
      case 'delete-preset': {
        const targetId = pendingConfirm.preset.id;
        updateState((prev) => ({
          ...prev,
          presets: prev.presets.filter((p) => p.id !== targetId),
        }));
        showToast(t.toast.presetDeleted);
        break;
      }
      case 'restore-backup': {
        setState({
          ...pendingConfirm.state,
          lastSavedAt: new Date().toISOString(),
        });
        showToast(t.toast.backupRestored);
        break;
      }
    }

    setPendingConfirm(null);
  };

  const confirmDialogCopy = useMemo(() => {
    if (!pendingConfirm) return null;
    switch (pendingConfirm.type) {
      case 'delete-exercise':
        return {
          title: t.confirmModal.deleteExerciseTitle,
          body: t.confirmModal.deleteExerciseBody,
          destructive: true,
        };
      case 'reset-day':
        return {
          title: t.confirmModal.resetDayTitle,
          body: t.confirmModal.resetDayBody,
          destructive: true,
        };
      case 'reset-week':
        return {
          title: t.confirmModal.resetWeekTitle,
          body: t.confirmModal.resetWeekBody,
          destructive: true,
        };
      case 'load-preset':
        return {
          title: t.confirmModal.loadPresetTitle,
          body: t.confirmModal.loadPresetBody,
          destructive: false,
        };
      case 'delete-preset':
        return {
          title: t.confirmModal.deletePresetTitle,
          body: t.confirmModal.deletePresetBody,
          destructive: true,
        };
      case 'restore-backup':
        return {
          title: t.confirmModal.importTitle,
          body: t.confirmModal.importBody,
          destructive: true,
        };
    }
  }, [pendingConfirm, t.confirmModal]);

  const activeDayMeta = t.days[activeDay.id];
  const activeDayFocus = getLocalizedText(activeDay.focusTitle, state.language);
  const allCompletedToday =
    !activeDay.isRestDay &&
    activeDay.exercises.length > 0 &&
    activeDay.exercises.every((e) => e.completed);

  return (
    <div className="min-h-screen bg-[#F5F0E6] text-[#08080A] dark:bg-[#08080A] dark:text-[#F5F0E6] transition-colors">
      <Header
        activeView={state.activeView}
        onSelectView={handleSelectView}
        theme={state.theme}
        onToggleTheme={handleToggleTheme}
        onToggleLanguage={handleToggleLanguage}
        t={t}
      />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-6 sm:px-6 md:pb-14">
        {state.activeView === 'schedule' && (
          <div className="space-y-6">
            {/* Weekly Summary Bar */}
            <WeeklySummaryBar
              stats={weeklyStats}
              lastSavedAt={state.lastSavedAt}
              language={state.language}
              t={t}
            />

            {/* 7-Day Schedule Tabs (Saturday to Friday) */}
            <DayTabs
              days={state.days}
              activeDayId={state.activeDayId}
              onSelectDay={handleSelectDay}
              language={state.language}
              t={t}
            />

            {/* Active Day Header & Action Toolbar */}
            <section
              aria-labelledby="active-day-heading"
              className="flex flex-col gap-4 border-b border-[#E2DCD0] pb-5 dark:border-[#222226] lg:flex-row lg:items-end lg:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#57534E] dark:text-[#A8A29E]">
                  <span className="font-numeric font-semibold">
                    {activeDayMeta.indexLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {activeDay.isRestDay
                      ? t.dayToolbar.restDayBadge
                      : t.dayToolbar.activeDayBadge}
                  </span>
                  {!activeDay.isRestDay && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-numeric">
                        {activeDay.exercises.length}{' '}
                        {activeDay.exercises.length === 1
                          ? t.anatomy.exerciseUnitSingular
                          : t.anatomy.exerciseUnitPlural}
                      </span>
                    </>
                  )}
                </div>

                <h1
                  id="active-day-heading"
                  className="mt-1 font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-[#08080A] dark:text-[#FAF6EE]"
                >
                  {activeDayMeta.full}
                </h1>

                {/* Editable focus subtitle */}
                <div className="mt-1 flex items-center gap-2">
                  {editingFocus ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        autoFocus
                        value={draftFocus}
                        onChange={(e) => setDraftFocus(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleSaveFocus();
                          if (e.key === 'Escape') setEditingFocus(false);
                        }}
                        placeholder={t.dayToolbar.editFocusPlaceholder}
                        className="h-8 rounded-lg border border-[#08080A] bg-[#FAF7F2] px-2.5 text-sm text-[#08080A] dark:border-[#FAF6EE] dark:bg-[#111114] dark:text-[#FAF6EE]"
                      />
                      <button
                        type="button"
                        onClick={handleSaveFocus}
                        aria-label={t.dayToolbar.saveFocus}
                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#08080A] text-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A] cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingFocus(false)}
                        aria-label={t.confirmModal.cancel}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2DCD0] text-[#57534E] dark:border-[#26262C] dark:text-[#A8A29E] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm font-medium text-[#57534E] dark:text-[#A8A29E]">
                        {activeDayFocus}
                      </p>
                      {!state.workoutMode && (
                        <button
                          type="button"
                          onClick={handleStartEditFocus}
                          aria-label={t.dayToolbar.editFocusAria}
                          className="flex h-6 w-6 items-center justify-center rounded text-[#57534E] hover:bg-[#EFEAE0] hover:text-[#08080A] dark:text-[#A8A29E] dark:hover:bg-[#1C1C22] dark:hover:text-[#FAF6EE] cursor-pointer"
                        >
                          <Pencil className="h-3 w-3" aria-hidden="true" />
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* Toolbar Controls (one clear primary CTA + secondary actions) */}
              <div className="flex flex-wrap items-center gap-2">
                {!activeDay.isRestDay && (
                  <button
                    type="button"
                    onClick={handleToggleWorkoutMode}
                    aria-pressed={state.workoutMode}
                    className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      state.workoutMode
                        ? 'border-[#08080A] bg-[#08080A] text-[#FAF6EE] dark:border-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A]'
                        : 'border-[#E2DCD0] bg-[#FAF7F2] text-[#08080A] hover:bg-[#EFEAE0] dark:border-[#26262C] dark:bg-[#111114] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F]'
                    }`}
                  >
                    <Dumbbell className="h-4 w-4" aria-hidden="true" />
                    {state.workoutMode
                      ? t.dayToolbar.exitWorkoutMode
                      : t.dayToolbar.workoutMode}
                  </button>
                )}

                {!state.workoutMode && (
                  <>
                    <button
                      type="button"
                      onClick={handleToggleRestDay}
                      className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E2DCD0] bg-[#FAF7F2] px-3.5 text-xs sm:text-sm font-medium text-[#08080A] transition-colors hover:bg-[#EFEAE0] dark:border-[#26262C] dark:bg-[#111114] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <MoonStar className="h-4 w-4" aria-hidden="true" />
                      {activeDay.isRestDay
                        ? t.dayToolbar.markAsActive
                        : t.dayToolbar.markAsRest}
                    </button>

                    <button
                      type="button"
                      onClick={() => setPendingConfirm({ type: 'reset-day' })}
                      aria-label={t.dayToolbar.resetDay}
                      title={t.dayToolbar.resetDay}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2DCD0] bg-[#FAF7F2] text-[#57534E] transition-colors hover:bg-[#EFEAE0] hover:text-[#08080A] dark:border-[#26262C] dark:bg-[#111114] dark:text-[#A8A29E] dark:hover:bg-[#1A1A1F] dark:hover:text-[#FAF6EE] shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenAddModal}
                      className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#08080A] px-4 text-xs sm:text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#222226] dark:bg-[#FAF6EE] dark:text-[#08080A] dark:hover:bg-[#EAE3D5] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      {t.dayToolbar.addExercise}
                    </button>
                  </>
                )}
              </div>
            </section>

            {/* Focused Workout Mode Live Progress Banner */}
            {state.workoutMode && !activeDay.isRestDay && (
              <section
                aria-label={t.dayToolbar.progressLabel}
                className="rounded-xl border border-[#08080A] bg-[#08080A] px-5 py-4 text-[#FAF6EE] dark:border-[#FAF6EE]/30 dark:bg-[#151519] dark:text-[#FAF6EE]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs text-[#FAF6EE]/75">
                      {allCompletedToday
                        ? t.dayToolbar.sessionComplete
                        : t.dayToolbar.progressLabel}
                    </p>
                    <p className="mt-0.5 font-numeric text-2xl font-bold">
                      {weeklyStats.activeDayCompletionPct}%{' '}
                      <span className="text-sm font-normal text-[#FAF6EE]/75">
                        ({weeklyStats.activeDayCompletedCount}/
                        {weeklyStats.activeDayTotalCount}{' '}
                        {t.summary.completedCount})
                      </span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleBulkCompleteDay(!allCompletedToday)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#FAF6EE]/30 px-3.5 text-xs font-semibold text-[#FAF6EE] transition-colors hover:bg-[#FAF6EE]/10 cursor-pointer"
                  >
                    <CheckCheck className="h-4 w-4" aria-hidden="true" />
                    {allCompletedToday
                      ? t.dayToolbar.uncheckAll
                      : t.dayToolbar.checkAll}
                  </button>
                </div>

                <div
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#FAF6EE]/15"
                  role="progressbar"
                  aria-valuenow={weeklyStats.activeDayCompletionPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-[#FAF6EE] transition-transform duration-200 origin-left rtl:origin-right"
                    style={{
                      transform: `scaleX(${weeklyStats.activeDayCompletionPct / 100})`,
                    }}
                  />
                </div>
              </section>
            )}

            {/* Collapsible Daily Target Muscle Anatomy Diagram */}
            {!state.workoutMode && (
              <MuscleAnatomyCard
                day={activeDay}
                expanded={state.anatomyExpanded}
                onToggleExpanded={handleToggleAnatomy}
                theme={state.theme}
                language={state.language}
                t={t}
              />
            )}

            {/* Search & Muscle Group Filter Bar (hidden in distraction-free Workout Mode) */}
            {!state.workoutMode && (
              <section aria-label="Filter exercises" className="space-y-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search
                      className="pointer-events-none absolute top-1/2 start-3 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#A8A29E]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => {
                        const val = e.target.value;
                        setSearchQuery(val);
                        if (val.trim().length > 0 && activeDay.isRestDay) {
                          setFilterScope('week');
                        }
                      }}
                      placeholder={t.filters.searchPlaceholder}
                      aria-label={t.filters.searchPlaceholder}
                      className="h-10 w-full rounded-lg border border-[#E2DCD0] bg-[#FAF7F2] ps-9 pe-9 text-sm text-[#08080A] placeholder:text-[#57534E]/65 dark:border-[#222226] dark:bg-[#111114] dark:text-[#F5F0E6] dark:placeholder:text-[#A8A29E]/55"
                    />
                    {searchQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchQuery('')}
                        aria-label={t.filters.clearSearch}
                        className="absolute top-1/2 end-2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-[#57534E] hover:text-[#08080A] dark:text-[#A8A29E] dark:hover:text-[#FAF6EE] cursor-pointer"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  {/* Scope segmented toggle: Active Day vs Full Week */}
                  <div className="flex items-center gap-3 self-start sm:self-auto">
                    <div
                      role="group"
                      aria-label="Filter scope"
                      className="inline-flex rounded-lg border border-[#E2DCD0] bg-[#FAF7F2] p-0.5 dark:border-[#222226] dark:bg-[#111114]"
                    >
                      <button
                        type="button"
                        onClick={() => setFilterScope('day')}
                        aria-pressed={filterScope === 'day'}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          filterScope === 'day'
                            ? 'bg-[#08080A] text-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A]'
                            : 'text-[#57534E] hover:text-[#08080A] dark:text-[#A8A29E] dark:hover:text-[#F5F0E6]'
                        }`}
                      >
                        {t.filters.scopeDay}
                      </button>
                      <button
                        type="button"
                        onClick={() => setFilterScope('week')}
                        aria-pressed={filterScope === 'week'}
                        className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          filterScope === 'week'
                            ? 'bg-[#08080A] text-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A]'
                            : 'text-[#57534E] hover:text-[#08080A] dark:text-[#A8A29E] dark:hover:text-[#F5F0E6]'
                        }`}
                      >
                        {t.filters.scopeWeek}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Muscle Group Interactive Filter Buttons */}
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
                      onClick={() => {
                        setMuscleFilter(m);
                        if (activeDay.isRestDay) setFilterScope('week');
                      }}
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
                  {hasActiveFilter && (
                    <span className="ms-2 font-numeric text-xs text-[#57534E] dark:text-[#A8A29E] whitespace-nowrap shrink-0">
                      {visibleMatches.length} {t.filters.matchesFound}
                    </span>
                  )}
                </div>
              </section>
            )}

            {/* Main Content Area: Rest Day / Empty Day / Exercise List */}
            {effectiveScope === 'day' && activeDay.isRestDay ? (
              <section className="rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-8 sm:p-10 dark:border-[#222226] dark:bg-[#111114]">
                <div className="max-w-xl space-y-4">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E2DCD0] bg-[#F5F0E6] text-[#08080A] dark:border-[#2A2A30] dark:bg-[#0B0B0E] dark:text-[#FAF6EE]">
                    <MoonStar className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h2 className="font-heading text-xl font-bold text-[#08080A] dark:text-[#FAF6EE]">
                    {t.restState.title}
                  </h2>
                  <p className="text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                    {t.restState.description}
                  </p>

                  <div className="border-t border-[#E2DCD0] pt-4 dark:border-[#222226]">
                    <h3 className="text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]">
                      {t.restState.tipsTitle}
                    </h3>
                    <ul className="mt-2.5 space-y-2 text-sm text-[#08080A] dark:text-[#F5F0E6]">
                      {t.restState.tips.map((tip) => (
                        <li key={tip} className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-2 h-1 w-1 rounded-full bg-[#57534E] dark:bg-[#A8A29E] shrink-0"
                          />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={handleToggleRestDay}
                      className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#08080A] px-4 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#222226] dark:bg-[#FAF6EE] dark:text-[#08080A] dark:hover:bg-[#EAE3D5] cursor-pointer"
                    >
                      <Dumbbell className="h-4 w-4" aria-hidden="true" />
                      {t.restState.switchToActive}
                    </button>
                  </div>
                </div>
              </section>
            ) : effectiveScope === 'day' &&
              activeDay.exercises.length === 0 &&
              !hasActiveFilter ? (
              <section className="rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-10 text-center dark:border-[#222226] dark:bg-[#111114]">
                <h2 className="font-heading text-lg font-bold text-[#08080A] dark:text-[#FAF6EE]">
                  {t.emptyDay.title}
                </h2>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-[#57534E] dark:text-[#A8A29E]">
                  {t.emptyDay.description}
                </p>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#08080A] px-4 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#222226] dark:bg-[#FAF6EE] dark:text-[#08080A] dark:hover:bg-[#EAE3D5] cursor-pointer"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  {t.emptyDay.cta}
                </button>
              </section>
            ) : visibleMatches.length === 0 ? (
              <section className="rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-10 text-center dark:border-[#222226] dark:bg-[#111114]">
                <h2 className="text-base font-bold text-[#08080A] dark:text-[#FAF6EE]">
                  {t.filters.noMatchesTitle}
                </h2>
                <p className="mx-auto mt-1 max-w-md text-sm text-[#57534E] dark:text-[#A8A29E]">
                  {t.filters.noMatchesBody}
                </p>
                <div className="mt-4 flex items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setMuscleFilter('all');
                    }}
                    className="inline-flex h-9 items-center rounded-lg border border-[#E2DCD0] px-3.5 text-xs font-semibold text-[#08080A] hover:bg-[#EFEAE0] dark:border-[#26262C] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F] cursor-pointer"
                  >
                    {t.filters.clearFilters}
                  </button>
                  {filterScope === 'day' && (
                    <button
                      type="button"
                      onClick={() => setFilterScope('week')}
                      className="inline-flex h-9 items-center rounded-lg bg-[#08080A] px-3.5 text-xs font-semibold text-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A] cursor-pointer"
                    >
                      {t.filters.scopeWeek}
                    </button>
                  )}
                </div>
              </section>
            ) : (
              <div className="space-y-3.5" data-testid="exercise-list">
                {visibleMatches.map(({ dayId, day, exercise, indexInDay }) => (
                  <ExerciseCard
                    key={exercise.id}
                    exercise={exercise}
                    index={indexInDay}
                    totalInDay={day.exercises.length}
                    storedPr={state.personalRecords[exercise.id]}
                    workoutMode={state.workoutMode}
                    showReorder={effectiveScope === 'day' && !hasActiveFilter}
                    dayContextLabel={
                      effectiveScope === 'week'
                        ? t.days[dayId].full
                        : undefined
                    }
                    onJumpToDay={
                      effectiveScope === 'week'
                        ? () => handleJumpToDay(dayId)
                        : undefined
                    }
                    onToggleComplete={() =>
                      mutateExercise(dayId, exercise.id, (ex) => ({
                        ...ex,
                        completed: !ex.completed,
                      }))
                    }
                    onUpdateWeight={(nextWeight) =>
                      mutateExercise(dayId, exercise.id, (ex) => ({
                        ...ex,
                        currentWeight: nextWeight,
                      }))
                    }
                    onUpdateMethod={(method: TrainingMethod) =>
                      mutateExercise(dayId, exercise.id, (ex) => ({
                        ...ex,
                        method,
                      }))
                    }
                    onUpdateSets={(sets) =>
                      mutateExercise(dayId, exercise.id, (ex) => ({
                        ...ex,
                        sets,
                      }))
                    }
                    onUpdateReps={(reps) =>
                      mutateExercise(dayId, exercise.id, (ex) => ({
                        ...ex,
                        reps,
                      }))
                    }
                    onLogBaseline={() => handleLogBaseline(dayId, exercise.id)}
                    onMove={(dir) => handleMoveExercise(dayId, indexInDay, dir)}
                    onEdit={() => handleOpenEditModal(dayId, exercise)}
                    onDelete={() =>
                      setPendingConfirm({
                        type: 'delete-exercise',
                        dayId,
                        exerciseId: exercise.id,
                      })
                    }
                    language={state.language}
                    t={t}
                  />
                ))}

                {!state.workoutMode &&
                  effectiveScope === 'day' &&
                  !activeDay.isRestDay && (
                    <div className="pt-2">
                      <button
                        type="button"
                        onClick={handleOpenAddModal}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9C1B2] bg-[#FAF7F2]/60 py-3.5 text-sm font-semibold text-[#08080A] transition-colors hover:border-[#08080A] hover:bg-[#EFEAE0] dark:border-[#2C2C34] dark:bg-[#111114]/60 dark:text-[#F5F0E6] dark:hover:border-[#FAF6EE] dark:hover:bg-[#17171B] cursor-pointer"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        {t.dayToolbar.addExercise}
                      </button>
                    </div>
                  )}
              </div>
            )}
          </div>
        )}

        {state.activeView === 'records' && (
          <RecordsView
            days={state.days}
            personalRecords={state.personalRecords}
            onUpdatePr={handleUpdatePrFromLedger}
            onJumpToDay={handleJumpToDay}
            language={state.language}
            t={t}
          />
        )}

        {state.activeView === 'presets' && (
          <PresetsView
            presets={state.presets}
            onSavePreset={handleSavePreset}
            onRequestLoadPreset={(preset) =>
              setPendingConfirm({ type: 'load-preset', preset })
            }
            onRequestDeletePreset={(preset) =>
              setPendingConfirm({ type: 'delete-preset', preset })
            }
            language={state.language}
            t={t}
          />
        )}

        {state.activeView === 'backup' && (
          <BackupView
            activeDayLabel={activeDayMeta.full}
            onExportBackup={handleExportBackup}
            onRequestRestoreBackup={(restoredState) =>
              setPendingConfirm({ type: 'restore-backup', state: restoredState })
            }
            onRequestResetDay={() => setPendingConfirm({ type: 'reset-day' })}
            onRequestResetWeek={() => setPendingConfirm({ type: 'reset-week' })}
            language={state.language}
            t={t}
          />
        )}
      </main>

      {/* Quiet minimalist desktop footer */}
      <footer className="hidden md:block border-t border-[#E2DCD0] dark:border-[#222226]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 text-xs text-[#57534E] dark:text-[#A8A29E]">
          <span className="font-brand font-bold tracking-[0.14em] text-[#08080A] dark:text-[#F5F0E6]">
            {t.brandTitle}
          </span>
          <span>{t.brandSubtitle}</span>
        </div>
      </footer>

      <MobileBottomNav
        activeView={state.activeView}
        onSelectView={handleSelectView}
        t={t}
      />

      {/* Add / Edit Exercise Modal */}
      <ExerciseModal
        open={exerciseModalOpen}
        editingExercise={editingExerciseTarget?.exercise ?? null}
        defaultMuscleGroup={inferDefaultMuscleForDay(activeDay, muscleFilter)}
        dayContextLabel={
          editingExerciseTarget
            ? `${t.days[editingExerciseTarget.dayId].full} · ${getLocalizedText(
                (
                  state.days.find(
                    (d) => d.id === editingExerciseTarget.dayId
                  ) ?? activeDay
                ).focusTitle,
                state.language
              )}`
            : `${activeDayMeta.full} · ${activeDayFocus}`
        }
        onSave={handleSaveExercise}
        onClose={() => {
          setExerciseModalOpen(false);
          setEditingExerciseTarget(null);
        }}
        t={t}
      />

      {/* Safe Confirmation Modal */}
      <ConfirmModal
        open={Boolean(pendingConfirm && confirmDialogCopy)}
        title={confirmDialogCopy?.title ?? ''}
        body={confirmDialogCopy?.body ?? ''}
        confirmLabel={t.confirmModal.confirm}
        cancelLabel={t.confirmModal.cancel}
        destructive={confirmDialogCopy?.destructive}
        onConfirm={handleConfirmAction}
        onCancel={() => setPendingConfirm(null)}
      />

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 md:bottom-6 start-1/2 z-50 -translate-x-1/2 rtl:translate-x-1/2 rounded-lg border border-[#2A2A30] bg-[#08080A] px-4 py-2.5 text-xs font-semibold text-[#FAF6EE] shadow-xl dark:border-[#E2DCD0] dark:bg-[#FAF6EE] dark:text-[#08080A] whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}

export default App;
