import type {
  AnatomySubRegion,
  DayId,
  Language,
  MuscleGroup,
  TrainingMethod,
} from '../types/workout';

export interface TranslationDictionary {
  brandTitle: string;
  brandSubtitle: string;
  nav: {
    schedule: string;
    records: string;
    presets: string;
    backup: string;
  };
  controls: {
    switchLangAria: string;
    switchThemeToLight: string;
    switchThemeToDark: string;
    langButtonLabel: string;
  };
  summary: {
    trainingDays: string;
    weeklyExercises: string;
    dailyCompletion: string;
    lastSaved: string;
    ofSeven: string;
    completedCount: string;
    notSavedYet: string;
    restLabel: string;
  };
  days: Record<DayId, { full: string; short: string; indexLabel: string }>;
  muscles: Record<MuscleGroup, string>;
  anatomyRegions: Record<AnatomySubRegion, string>;
  methods: Record<
    TrainingMethod,
    {
      label: string;
      shortLabel: string;
      description: string;
    }
  >;
  anatomy: {
    title: string;
    subtitleActive: string;
    subtitleRest: string;
    frontView: string;
    backView: string;
    expand: string;
    collapse: string;
    targetBreakdown: string;
    activeMuscles: string;
    recoveryHeading: string;
    recoveryBody: string;
    exerciseUnitSingular: string;
    exerciseUnitPlural: string;
    noExercisesAssigned: string;
    primaryTarget: string;
    inactiveTone: string;
  };
  dayToolbar: {
    workoutMode: string;
    exitWorkoutMode: string;
    addExercise: string;
    markAsRest: string;
    markAsActive: string;
    restDayBadge: string;
    activeDayBadge: string;
    resetDay: string;
    checkAll: string;
    uncheckAll: string;
    editFocusPlaceholder: string;
    saveFocus: string;
    editFocusAria: string;
    progressLabel: string;
    sessionComplete: string;
  };
  filters: {
    searchPlaceholder: string;
    clearSearch: string;
    allMuscles: string;
    scopeDay: string;
    scopeWeek: string;
    matchesFound: string;
    noMatchesTitle: string;
    noMatchesBody: string;
    clearFilters: string;
    jumpToDay: string;
  };
  exerciseCard: {
    sets: string;
    reps: string;
    currentWeight: string;
    previousWeight: string;
    unitKg: string;
    method: string;
    deltaLabel: string;
    newPr: string;
    prRecord: string;
    logBaseline: string;
    baselineLogged: string;
    moveUp: string;
    moveDown: string;
    edit: string;
    editShort: string;
    delete: string;
    markComplete: string;
    markIncomplete: string;
    decreaseWeight: string;
    increaseWeight: string;
    notes: string;
    completedTag: string;
    vsLast: string;
  };
  restState: {
    title: string;
    description: string;
    switchToActive: string;
    tipsTitle: string;
    tips: string[];
  };
  emptyDay: {
    title: string;
    description: string;
    cta: string;
  };
  exerciseModal: {
    addTitle: string;
    editTitle: string;
    nameEnLabel: string;
    nameEnPlaceholder: string;
    nameArLabel: string;
    nameArPlaceholder: string;
    muscleLabel: string;
    methodLabel: string;
    setsLabel: string;
    repsLabel: string;
    repsPlaceholder: string;
    currentWeightLabel: string;
    previousWeightLabel: string;
    prWeightLabel: string;
    notesLabel: string;
    notesPlaceholder: string;
    save: string;
    add: string;
    cancel: string;
    errorNameRequired: string;
    errorInvalidNumbers: string;
    shoulderRegionsLabel: string;
    insertPositionLabel: string;
    insertAfterMuscle: string;
    insertEndOfDay: string;
    insertTopOfDay: string;
  };
  records: {
    title: string;
    subtitle: string;
    totalTracked: string;
    heaviestLift: string;
    newSessionPrs: string;
    overloadPositive: string;
    colExercise: string;
    colMuscle: string;
    colDay: string;
    colAllTimePr: string;
    colCurrent: string;
    colDelta: string;
    colActions: string;
    sortHeaviest: string;
    sortName: string;
    sortMuscle: string;
    editPr: string;
    savePr: string;
    noRecords: string;
    livePrBadge: string;
  };
  presets: {
    title: string;
    subtitle: string;
    saveFormTitle: string;
    presetNameLabel: string;
    presetNamePlaceholder: string;
    presetNoteLabel: string;
    presetNotePlaceholder: string;
    saveCurrentBtn: string;
    savedListTitle: string;
    builtInTag: string;
    customTag: string;
    loadBtn: string;
    deleteBtn: string;
    trainingDaysCount: string;
    exercisesCount: string;
    createdOn: string;
    errorNameRequired: string;
    savedFeedback: string;
    loadedFeedback: string;
    noCustomPresets: string;
  };
  backup: {
    title: string;
    subtitle: string;
    exportTitle: string;
    exportBody: string;
    exportBtn: string;
    exportSuccess: string;
    importTitle: string;
    importBody: string;
    importBtn: string;
    importInvalidError: string;
    importReadyTitle: string;
    importReadyBody: string;
    importConfirmBtn: string;
    importSuccess: string;
    resetTitle: string;
    resetBody: string;
    resetDayBtn: string;
    resetWeekBtn: string;
    storageNote: string;
  };
  confirmModal: {
    cancel: string;
    confirm: string;
    deleteExerciseTitle: string;
    deleteExerciseBody: string;
    resetDayTitle: string;
    resetDayBody: string;
    resetWeekTitle: string;
    resetWeekBody: string;
    loadPresetTitle: string;
    loadPresetBody: string;
    deletePresetTitle: string;
    deletePresetBody: string;
    importTitle: string;
    importBody: string;
  };
  toast: {
    exerciseAdded: string;
    exerciseUpdated: string;
    exerciseDeleted: string;
    dayReset: string;
    weekReset: string;
    baselineUpdated: string;
    prUpdated: string;
    presetSaved: string;
    presetLoaded: string;
    presetDeleted: string;
    backupExported: string;
    backupRestored: string;
    storageError: string;
  };
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    brandTitle: 'SAVAGE WOLF',
    brandSubtitle: 'Personal Bodybuilding Split & Overload Log',
    nav: {
      schedule: 'Schedule',
      records: 'PR Records',
      presets: 'Presets',
      backup: 'Backup',
    },
    controls: {
      switchLangAria: 'Switch language to Arabic',
      switchThemeToLight: 'Switch to light mode',
      switchThemeToDark: 'Switch to dark mode',
      langButtonLabel: 'AR',
    },
    summary: {
      trainingDays: 'Training Days',
      weeklyExercises: 'Weekly Exercises',
      dailyCompletion: 'Day Progress',
      lastSaved: 'Last Saved',
      ofSeven: '/ 7',
      completedCount: 'done',
      notSavedYet: 'Local ready',
      restLabel: 'Recovery',
    },
    days: {
      saturday: { full: 'Saturday', short: 'Sat', indexLabel: 'Day 1' },
      sunday: { full: 'Sunday', short: 'Sun', indexLabel: 'Day 2' },
      monday: { full: 'Monday', short: 'Mon', indexLabel: 'Day 3' },
      tuesday: { full: 'Tuesday', short: 'Tue', indexLabel: 'Day 4' },
      wednesday: { full: 'Wednesday', short: 'Wed', indexLabel: 'Day 5' },
      thursday: { full: 'Thursday', short: 'Thu', indexLabel: 'Day 6' },
      friday: { full: 'Friday', short: 'Fri', indexLabel: 'Day 7' },
    },
    muscles: {
      chest: 'Chest',
      back: 'Back',
      shoulders: 'Shoulders',
      traps: 'Traps',
      forearms: 'Forearms',
      biceps: 'Biceps',
      triceps: 'Triceps',
      legs: 'Legs',
    },
    anatomyRegions: {
      chest: 'Chest (Pectoralis)',
      back: 'Back (Lats & Mid-Back)',
      frontDelts: 'Front Delts',
      sideDelts: 'Side Delts',
      rearDelts: 'Rear Delts',
      traps: 'Traps (Neck & Upper Back)',
      forearms: 'Forearms',
      biceps: 'Biceps',
      triceps: 'Triceps',
      legs: 'Legs (Quads, Hams & Calves)',
    },
    methods: {
      classic: {
        label: 'Classic',
        shortLabel: 'Classic',
        description:
          'Standard straight sets and target rep ranges with progressive weight.',
      },
      super7_strip: {
        label: 'Super 7 — Strip/Drop 7s',
        shortLabel: 'Super 7 Strip',
        description:
          'Heavy set to muscular failure, immediately strip weight for 7 reps, strip weight again for 7 reps.',
      },
      super7_superset: {
        label: 'Super 7 — 7×7 Superset',
        shortLabel: 'Super 7×7',
        description:
          'Two paired exercises performed back-to-back for 7 reps each across 7 high-pump rounds.',
      },
      '21s': {
        label: '21s / 7-7-7',
        shortLabel: '21s (7-7-7)',
        description:
          '7 bottom-half reps + 7 top-half reps + 7 full-range reps in one continuous set.',
      },
      dropset_superset: {
        label: 'Drop Set / Superset',
        shortLabel: 'Drop / Super',
        description:
          'Extended intensity set via immediate weight reduction or back-to-back paired movement without rest.',
      },
    },
    anatomy: {
      title: 'Target Muscle Anatomy',
      subtitleActive: 'Highlighted zones update automatically from today’s movements',
      subtitleRest: 'Scheduled full-body recovery — no active muscular load',
      frontView: 'Anterior',
      backView: 'Posterior',
      expand: 'Show diagram',
      collapse: 'Hide diagram',
      targetBreakdown: 'Active Muscle Zones',
      activeMuscles: 'targeted',
      recoveryHeading: 'Recovery & Supercompensation',
      recoveryBody:
        'Tissue repair and central nervous system recovery happen outside the rack. Keep light mobility and sleep locked in.',
      exerciseUnitSingular: 'exercise',
      exerciseUnitPlural: 'exercises',
      noExercisesAssigned: 'Add an exercise to highlight target muscle groups.',
      primaryTarget: 'Primary Target',
      inactiveTone: 'Resting',
    },
    dayToolbar: {
      workoutMode: 'Workout Mode',
      exitWorkoutMode: 'Exit Workout Mode',
      addExercise: 'Add Exercise',
      markAsRest: 'Set as Rest Day',
      markAsActive: 'Set as Training Day',
      restDayBadge: 'Rest Day',
      activeDayBadge: 'Training Day',
      resetDay: 'Reset Day',
      checkAll: 'Complete All',
      uncheckAll: 'Clear Checks',
      editFocusPlaceholder: 'e.g. Chest & Triceps',
      saveFocus: 'Save focus',
      editFocusAria: 'Edit day focus title',
      progressLabel: 'Session completion',
      sessionComplete: 'Session complete',
    },
    filters: {
      searchPlaceholder: 'Search exercises in English or Arabic…',
      clearSearch: 'Clear search',
      allMuscles: 'All',
      scopeDay: 'Active Day',
      scopeWeek: 'Full Week',
      matchesFound: 'exercises shown',
      noMatchesTitle: 'No matching exercises',
      noMatchesBody:
        'Adjust your search term or clear the selected muscle group filter.',
      clearFilters: 'Clear filters',
      jumpToDay: 'Open day',
    },
    exerciseCard: {
      sets: 'Sets',
      reps: 'Reps',
      currentWeight: 'Current',
      previousWeight: 'Previous',
      unitKg: 'kg',
      method: 'Training Method',
      deltaLabel: 'Delta',
      newPr: 'NEW PR',
      prRecord: 'PR',
      logBaseline: 'Log as Baseline',
      baselineLogged: 'Baseline Synced',
      moveUp: 'Move exercise up',
      moveDown: 'Move exercise down',
      edit: 'Edit exercise',
      editShort: 'Edit',
      delete: 'Delete exercise',
      markComplete: 'Mark exercise completed',
      markIncomplete: 'Mark exercise incomplete',
      decreaseWeight: 'Decrease weight by 2.5 kg',
      increaseWeight: 'Increase weight by 2.5 kg',
      notes: 'Note',
      completedTag: 'Done',
      vsLast: 'vs last',
    },
    restState: {
      title: 'Scheduled Rest & Recovery Day',
      description:
        'No lifts are scheduled today so muscle fibers and joints can rebuild stronger for the next heavy session.',
      switchToActive: 'Switch to Active Training Day',
      tipsTitle: 'Recovery Checklist',
      tips: [
        '10–15 min shoulder, hip, and thoracic spine mobility',
        'Light walking to promote blood flow without fatigue',
        'Prioritize 7–9 hours of uninterrupted sleep',
      ],
    },
    emptyDay: {
      title: 'No exercises scheduled yet',
      description:
        'Build today’s training lineup with custom movements, rep ranges, and overload targets.',
      cta: 'Add First Exercise',
    },
    exerciseModal: {
      addTitle: 'Add Exercise',
      editTitle: 'Edit Exercise',
      nameEnLabel: 'Exercise Name (English)',
      nameEnPlaceholder: 'e.g. Incline Dumbbell Press',
      nameArLabel: 'Exercise Name (Arabic)',
      nameArPlaceholder: 'مثال: ضغط دمبل مائل',
      muscleLabel: 'Target Muscle Group',
      methodLabel: 'Training Method',
      setsLabel: 'Sets',
      repsLabel: 'Target Reps',
      repsPlaceholder: 'e.g. 8-10 or 7+7+7',
      currentWeightLabel: 'Current Weight (kg)',
      previousWeightLabel: 'Previous Weight (kg)',
      prWeightLabel: 'All-Time PR (kg)',
      notesLabel: 'Cue / Note (optional)',
      notesPlaceholder: 'e.g. 2-sec eccentric, pause at stretch',
      save: 'Save Changes',
      add: 'Add Exercise',
      cancel: 'Cancel',
      errorNameRequired: 'Please enter an exercise name in English or Arabic.',
      errorInvalidNumbers: 'Sets must be at least 1 and weights cannot be negative.',
      shoulderRegionsLabel: 'Shoulder Head Emphasis',
      insertPositionLabel: 'Insert Position',
      insertAfterMuscle: 'End of its muscle group',
      insertEndOfDay: 'Bottom of day list',
      insertTopOfDay: 'Top of day list',
    },
    records: {
      title: 'Personal Records Ledger',
      subtitle:
        'All-time heaviest working weights automatically tracked across your weekly split.',
      totalTracked: 'Tracked Lifts',
      heaviestLift: 'Heaviest Lift',
      newSessionPrs: 'Live PRs Active',
      overloadPositive: 'Overload Gaining',
      colExercise: 'Exercise',
      colMuscle: 'Muscle',
      colDay: 'Day',
      colAllTimePr: 'All-Time PR',
      colCurrent: 'Current',
      colDelta: 'vs Last',
      colActions: 'Adjust',
      sortHeaviest: 'Heaviest first',
      sortName: 'Alphabetical',
      sortMuscle: 'By muscle',
      editPr: 'Edit PR',
      savePr: 'Save',
      noRecords: 'No exercises match this muscle group filter.',
      livePrBadge: 'NEW PR',
    },
    presets: {
      title: 'Weekly Split Presets',
      subtitle:
        'Save your active 7-day routine as a reusable preset or switch between splits in one click.',
      saveFormTitle: 'Save Current Split as Preset',
      presetNameLabel: 'Preset Name',
      presetNamePlaceholder: 'e.g. Peak Volume 5-Day Split',
      presetNoteLabel: 'Short Note (optional)',
      presetNotePlaceholder: 'e.g. Extra rear delt & arm specialization',
      saveCurrentBtn: 'Save Preset',
      savedListTitle: 'Available Presets',
      builtInTag: 'Default',
      customTag: 'Saved',
      loadBtn: 'Load Split',
      deleteBtn: 'Delete',
      trainingDaysCount: 'training days',
      exercisesCount: 'exercises',
      createdOn: 'Saved',
      errorNameRequired: 'Enter a name before saving the preset.',
      savedFeedback: 'Preset saved locally.',
      loadedFeedback: 'Split loaded successfully.',
      noCustomPresets:
        'You have not saved a custom preset yet. Use the form above to snapshot your current week.',
    },
    backup: {
      title: 'Backup, Restore & Reset',
      subtitle:
        'All data lives privately in your browser’s localStorage. Export JSON snapshots anytime.',
      exportTitle: 'Export JSON Backup',
      exportBody:
        'Download a timestamped .json file containing your full 7-day schedule, weights, PR ledger, saved presets, and display preferences.',
      exportBtn: 'Download Backup (.json)',
      exportSuccess: 'Backup file downloaded.',
      importTitle: 'Import JSON Restore',
      importBody:
        'Select a previously exported SAVAGE WOLF backup file. The file is validated before overwriting any existing data.',
      importBtn: 'Choose Backup File',
      importInvalidError:
        'Invalid backup file. Please upload a valid SAVAGE WOLF .json export.',
      importReadyTitle: 'Backup validated',
      importReadyBody: 'Review and confirm to replace your current workspace state.',
      importConfirmBtn: 'Restore Backup',
      importSuccess: 'Backup restored.',
      resetTitle: 'Safe Reset Controls',
      resetBody:
        'Reset either the currently active day or restore the entire 7-day schedule back to the default classic bodybuilding split.',
      resetDayBtn: 'Reset Active Day',
      resetWeekBtn: 'Reset Full Week to Default',
      storageNote:
        'Persistence Engine: Automatic client-side localStorage sync with safe JSON validation.',
    },
    confirmModal: {
      cancel: 'Cancel',
      confirm: 'Confirm',
      deleteExerciseTitle: 'Delete Exercise?',
      deleteExerciseBody:
        'This will permanently remove the exercise from the selected day.',
      resetDayTitle: 'Reset Active Day?',
      resetDayBody:
        'This restores the selected day back to its default classic exercises and clears today’s checkmarks.',
      resetWeekTitle: 'Reset Full Week?',
      resetWeekBody:
        'This restores all 7 days (Saturday to Friday) to the default classic bodybuilding split and clears completion progress. Custom saved presets will remain intact.',
      loadPresetTitle: 'Load Split Preset?',
      loadPresetBody:
        'Loading this preset will replace your current 7-day schedule. Save your active routine as a preset first if you want to keep it.',
      deletePresetTitle: 'Delete Preset?',
      deletePresetBody:
        'This saved split preset will be removed from localStorage.',
      importTitle: 'Restore JSON Backup?',
      importBody:
        'Restoring this backup will replace your current schedule, PR records, and presets with the data inside the uploaded file.',
    },
    toast: {
      exerciseAdded: 'Exercise added',
      exerciseUpdated: 'Exercise updated',
      exerciseDeleted: 'Exercise removed',
      dayReset: 'Active day reset to default',
      weekReset: 'Full week reset to default split',
      baselineUpdated: 'Previous weight baseline updated',
      prUpdated: 'Personal record updated',
      presetSaved: 'Weekly preset saved',
      presetLoaded: 'Preset split loaded',
      presetDeleted: 'Preset removed',
      backupExported: 'JSON backup exported',
      backupRestored: 'Backup restored successfully',
      storageError: 'Unable to save to browser storage',
    },
  },
  ar: {
    brandTitle: 'SAVAGE WOLF',
    brandSubtitle: 'سجل تمارين كمال الأجسام والتدرج في الأوزان',
    nav: {
      schedule: 'الجدول',
      records: 'الأرقام القياسية',
      presets: 'القوالب',
      backup: 'النسخ الاحتياطي',
    },
    controls: {
      switchLangAria: 'التبديل إلى اللغة الإنجليزية',
      switchThemeToLight: 'التبديل إلى الوضع الفاتح',
      switchThemeToDark: 'التبديل إلى الوضع الداكن',
      langButtonLabel: 'EN',
    },
    summary: {
      trainingDays: 'أيام التمرين',
      weeklyExercises: 'تمارين الأسبوع',
      dailyCompletion: 'إنجاز اليوم',
      lastSaved: 'آخر حفظ',
      ofSeven: '/ 7',
      completedCount: 'مكتمل',
      notSavedYet: 'حفظ تلقائي',
      restLabel: 'استشفاء',
    },
    days: {
      saturday: { full: 'السبت', short: 'السبت', indexLabel: 'اليوم 1' },
      sunday: { full: 'الأحد', short: 'الأحد', indexLabel: 'اليوم 2' },
      monday: { full: 'الاثنين', short: 'الاثنين', indexLabel: 'اليوم 3' },
      tuesday: { full: 'الثلاثاء', short: 'الثلاثاء', indexLabel: 'اليوم 4' },
      wednesday: { full: 'الأربعاء', short: 'الأربعاء', indexLabel: 'اليوم 5' },
      thursday: { full: 'الخميس', short: 'الخميس', indexLabel: 'اليوم 6' },
      friday: { full: 'الجمعة', short: 'الجمعة', indexLabel: 'اليوم 7' },
    },
    muscles: {
      chest: 'صدر',
      back: 'ظهر',
      shoulders: 'كتف',
      traps: 'ترابيس',
      forearms: 'ساعد',
      biceps: 'بايسبس',
      triceps: 'ترايسبس',
      legs: 'أرجل',
    },
    anatomyRegions: {
      chest: 'الصدر',
      back: 'الظهر (اللاتس والوسط)',
      frontDelts: 'الكتف الأمامي',
      sideDelts: 'الكتف الجانبي',
      rearDelts: 'الكتف الخلفي',
      traps: 'الترابيس (بين الكتف والرقبة)',
      forearms: 'الساعد',
      biceps: 'البايسبس',
      triceps: 'الترايسبس',
      legs: 'الأرجل (أمامي، خلفي، سمانة)',
    },
    methods: {
      classic: {
        label: 'كلاسيكي',
        shortLabel: 'كلاسيكي',
        description:
          'مجموعات مستقيمة قياسية مع نطاق تكرارات مستهدف وزيادة تدريجية في الوزن.',
      },
      super7_strip: {
        label: 'سوبر 7 - إنزال الوزن',
        shortLabel: 'سوبر 7 إنزال',
        description:
          'مجموعة ثقيلة حتى الفشل العضلي، ثم إنزال الوزن فوراً لـ 7 تكرارات، ثم إنزاله مجدداً لـ 7 تكرارات.',
      },
      super7_superset: {
        label: 'سوبر 7 - سوبر سيت سباعي',
        shortLabel: 'سوبر 7×7',
        description:
          'تمرينان متتاليان دون راحة بواقع 7 تكرارات لكل تمرين على مدار 7 جولات بضخ دم عالٍ.',
      },
      '21s': {
        label: 'نظام 21 / سباعيات المدى الحركي',
        shortLabel: 'نظام 21',
        description:
          '7 تكرارات نصف سفلي + 7 تكرارات نصف علوي + 7 تكرارات مدى حركي كامل في مجموعة واحدة متواصلة.',
      },
      dropset_superset: {
        label: 'دروب سيت / سوبر سيت',
        shortLabel: 'دروب / سوبر',
        description:
          'رفع شدة المجموعة عبر تقليل الوزن فوراً أو دمج تمرينين متتاليين بدون راحة.',
      },
    },
    anatomy: {
      title: 'خريطة العضلات المستهدفة',
      subtitleActive: 'تتحدث العضلات المظللة تلقائياً بناءً على تمارين اليوم',
      subtitleRest: 'يوم راحة واستشفاء كامل — بدون حمل عضلي مباشر',
      frontView: 'الجهة الأمامية',
      backView: 'الجهة الخلفية',
      expand: 'إظهار المخطط',
      collapse: 'إخفاء المخطط',
      targetBreakdown: 'المناطق المستهدفة',
      activeMuscles: 'مستهدفة',
      recoveryHeading: 'الاستشفاء والبناء العضلي',
      recoveryBody:
        'يحدث ترميم الألياف العضلية واستعادة الجهاز العصبي خارج الصالة. حافظ على الإطالة الخفيفة والنوم العميق.',
      exerciseUnitSingular: 'تمرين',
      exerciseUnitPlural: 'تمارين',
      noExercisesAssigned: 'أضف تمريناً لتظليل العضلات المستهدفة.',
      primaryTarget: 'عضلة مستهدفة',
      inactiveTone: 'في راحة',
    },
    dayToolbar: {
      workoutMode: 'وضع التمرين',
      exitWorkoutMode: 'إنهاء وضع التمرين',
      addExercise: 'إضافة تمرين',
      markAsRest: 'تحويل ليوم راحة',
      markAsActive: 'تحويل ليوم تمرين',
      restDayBadge: 'يوم راحة',
      activeDayBadge: 'يوم تمرين',
      resetDay: 'إعادة ضبط اليوم',
      checkAll: 'تحديد الكل',
      uncheckAll: 'إلغاء التحديد',
      editFocusPlaceholder: 'مثال: صدر وترايسبس',
      saveFocus: 'حفظ العنوان',
      editFocusAria: 'تعديل عنوان عضلات اليوم',
      progressLabel: 'نسبة إنجاز الجلسة',
      sessionComplete: 'اكتملت الجلسة',
    },
    filters: {
      searchPlaceholder: 'ابحث عن تمرين بالعربية أو الإنجليزية…',
      clearSearch: 'مسح البحث',
      allMuscles: 'الكل',
      scopeDay: 'اليوم الحالي',
      scopeWeek: 'كل الأسبوع',
      matchesFound: 'تمرين معروض',
      noMatchesTitle: 'لا توجد تمارين مطابقة',
      noMatchesBody: 'جرّب تغيير كلمة البحث أو مسح فلتر العضلة المختارة.',
      clearFilters: 'مسح الفلاتر',
      jumpToDay: 'فتح اليوم',
    },
    exerciseCard: {
      sets: 'مجموعات',
      reps: 'تكرارات',
      currentWeight: 'الوزن الحالي',
      previousWeight: 'الوزن السابق',
      unitKg: 'كجم',
      method: 'أسلوب التدريب',
      deltaLabel: 'الفرق',
      newPr: 'رقم قياسي جديد',
      prRecord: 'PR',
      logBaseline: 'تسجيل كمرجع',
      baselineLogged: 'تم التحديث',
      moveUp: 'تحريك التمرين لأعلى',
      moveDown: 'تحريك التمرين لأسفل',
      edit: 'تعديل التمرين',
      editShort: 'تعديل',
      delete: 'حذف التمرين',
      markComplete: 'تحديد التمرين كمكتمل',
      markIncomplete: 'إلغاء اكتمال التمرين',
      decreaseWeight: 'إنقاص الوزن 2.5 كجم',
      increaseWeight: 'زيادة الوزن 2.5 كجم',
      notes: 'ملاحظة',
      completedTag: 'منجز',
      vsLast: 'عن السابق',
    },
    restState: {
      title: 'يوم راحة واستشفاء مجدول',
      description:
        'لا توجد تمارين مقاومة اليوم لمنح الألياف العضلية والمفاصل فرصة مثالية للبناء والاستعداد للجلسة القادمة.',
      switchToActive: 'تحويل إلى يوم تمرين نشط',
      tipsTitle: 'إرشادات الاستشفاء',
      tips: [
        '10–15 دقيقة إطالة وحركة للكتف والورك وأعلى الظهر',
        'مشي خفيف لتنشيط الدورة الدموية دون إجهاد',
        'نوم عميق متواصل من 7 إلى 9 ساعات',
      ],
    },
    emptyDay: {
      title: 'لا توجد تمارين مضافة لهذا اليوم',
      description:
        'ابدأ ببناء جدول اليوم بإضافة التمارين والأوزان وأساليب التدريب المناسبة.',
      cta: 'إضافة أول تمرين',
    },
    exerciseModal: {
      addTitle: 'إضافة تمرين جديد',
      editTitle: 'تعديل التمرين',
      nameEnLabel: 'اسم التمرين (بالإنجليزية)',
      nameEnPlaceholder: 'مثال: Incline Dumbbell Press',
      nameArLabel: 'اسم التمرين (بالعربية)',
      nameArPlaceholder: 'مثال: ضغط دمبل مائل للصدر العلوي',
      muscleLabel: 'العضلة المستهدفة',
      methodLabel: 'أسلوب التدريب',
      setsLabel: 'عدد المجموعات',
      repsLabel: 'التكرارات المستهدفة',
      repsPlaceholder: 'مثال: 8-10 أو 7+7+7',
      currentWeightLabel: 'الوزن الحالي (كجم)',
      previousWeightLabel: 'الوزن السابق (كجم)',
      prWeightLabel: 'الرقم القياسي PR (كجم)',
      notesLabel: 'ملاحظة فنية (اختياري)',
      notesPlaceholder: 'مثال: نزول بطيء ثانيتين مع ثبات',
      save: 'حفظ التعديلات',
      add: 'إضافة التمرين',
      cancel: 'إلغاء',
      errorNameRequired: 'يرجى إدخال اسم التمرين بالعربية أو الإنجليزية.',
      errorInvalidNumbers: 'يجب أن يكون عدد المجموعات 1 على الأقل والأوزان غير سالبة.',
      shoulderRegionsLabel: 'رؤوس الكتف المستهدفة',
      insertPositionLabel: 'موضع الإضافة في اليوم',
      insertAfterMuscle: 'نهاية تمارين نفس العضلة',
      insertEndOfDay: 'نهاية قائمة اليوم',
      insertTopOfDay: 'بداية قائمة اليوم',
    },
    records: {
      title: 'سجل الأرقام القياسية (PR)',
      subtitle:
        'أعلى أوزان عمل مسجلة يتم تتبعها وتحديثها تلقائياً عبر جميع أيام جدولك الأسبوعي.',
      totalTracked: 'تمارين متتبعة',
      heaviestLift: 'أثقل وزن',
      newSessionPrs: 'أرقام قياسية نشطة',
      overloadPositive: 'تطور في الأوزان',
      colExercise: 'التمرين',
      colMuscle: 'العضلة',
      colDay: 'اليوم',
      colAllTimePr: 'أعلى رقم (PR)',
      colCurrent: 'الحالي',
      colDelta: 'الفرق',
      colActions: 'تعديل',
      sortHeaviest: 'الأثقل أولاً',
      sortName: 'أبجدياً',
      sortMuscle: 'حسب العضلة',
      editPr: 'تعديل',
      savePr: 'حفظ',
      noRecords: 'لا توجد تمارين مطابقة لهذه العضلة.',
      livePrBadge: 'PR جديد',
    },
    presets: {
      title: 'قوالب الجدول الأسبوعي',
      subtitle:
        'احفظ جدولك الحالي المكوّن من 7 أيام كقالب مخصص وبدّل بين جداولك بضغطة واحدة.',
      saveFormTitle: 'حفظ الجدول الحالي كقالب',
      presetNameLabel: 'اسم القالب',
      presetNamePlaceholder: 'مثال: جدول التضخيم الكلاسيكي',
      presetNoteLabel: 'ملاحظة مختصرة (اختياري)',
      presetNotePlaceholder: 'مثال: تركيز إضافي على الذراع والكتف الخلفي',
      saveCurrentBtn: 'حفظ القالب',
      savedListTitle: 'القوالب المتاحة',
      builtInTag: 'افتراضي',
      customTag: 'محفوظ',
      loadBtn: 'تفعيل الجدول',
      deleteBtn: 'حذف',
      trainingDaysCount: 'أيام تمرين',
      exercisesCount: 'تمرين',
      createdOn: 'حُفظ في',
      errorNameRequired: 'أدخل اسماً للقالب قبل الحفظ.',
      savedFeedback: 'تم حفظ القالب محلياً.',
      loadedFeedback: 'تم تفعيل الجدول بنجاح.',
      noCustomPresets:
        'لم تحفظ أي قالب مخصص بعد. استخدم النموذج أعلاه لحفظ نسخة من أسبوعك الحالي.',
    },
    backup: {
      title: 'النسخ الاحتياطي والاستعادة وإعادة الضبط',
      subtitle:
        'جميع بياناتك محفوظة بأمان داخل متصفحك عبر localStorage. يمكنك تصدير نسخة JSON في أي وقت.',
      exportTitle: 'تصدير نسخة احتياطية JSON',
      exportBody:
        'تنزيل ملف .json مؤرخ يحتوي على كامل جدول الأيام السبعة والأوزان والأرقام القياسية والقوالب المحفوظة وتفضيلات اللغة والمظهر.',
      exportBtn: 'تنزيل النسخة الاحتياطية (.json)',
      exportSuccess: 'تم تنزيل ملف النسخة الاحتياطية.',
      importTitle: 'استعادة نسخة احتياطية JSON',
      importBody:
        'اختر ملف نسخة احتياطية سابقاً من SAVAGE WOLF. يتم التحقق من صحة البيانات قبل الاستبدال.',
      importBtn: 'اختيار ملف النسخة الاحتياطية',
      importInvalidError:
        'ملف غير صالح. يرجى رفع ملف .json تم تصديره من SAVAGE WOLF.',
      importReadyTitle: 'تم التحقق من الملف',
      importReadyBody: 'راجع البيانات وأكد لاستبدال بيانات التطبيق الحالية.',
      importConfirmBtn: 'استعادة البيانات',
      importSuccess: 'تمت استعادة النسخة الاحتياطية.',
      resetTitle: 'إعادة الضبط الآمنة',
      resetBody:
        'أعد ضبط اليوم الحالي فقط أو استرجع الأسبوع الكامل إلى الجدول الكلاسيكي الافتراضي مع تأكيد الحماية.',
      resetDayBtn: 'إعادة ضبط اليوم الحالي',
      resetWeekBtn: 'إعادة ضبط الأسبوع بالكامل',
      storageNote:
        'محرك الحفظ: مزامنة تلقائية محلية عبر localStorage مع تحقق آمن من صحة البيانات.',
    },
    confirmModal: {
      cancel: 'إلغاء',
      confirm: 'تأكيد',
      deleteExerciseTitle: 'حذف التمرين؟',
      deleteExerciseBody: 'سيتم إزالة هذا التمرين نهائياً من اليوم المحدد.',
      resetDayTitle: 'إعادة ضبط اليوم الحالي؟',
      resetDayBody:
        'سيتم إرجاع هذا اليوم إلى تمارينه الافتراضية الكلاسيكية ومسح علامات الإنجاز.',
      resetWeekTitle: 'إعادة ضبط الأسبوع بالكامل؟',
      resetWeekBody:
        'سيتم استعادة جميع الأيام السبعة (من السبت إلى الجمعة) للجدول الكلاسيكي الافتراضي. ستبقى القوالب المحفوظة آمنة.',
      loadPresetTitle: 'تفعيل هذا القالب؟',
      loadPresetBody:
        'سيستبدل تفعيل القالب جدولك الحالي المكوّن من 7 أيام. احفظ جدولك الحالي كقالب أولاً إذا أردت الاحتفاظ به.',
      deletePresetTitle: 'حذف القالب؟',
      deletePresetBody: 'سيتم حذف هذا القالب المحفوظ نهائياً من المتصفح.',
      importTitle: 'استعادة النسخة الاحتياطية؟',
      importBody:
        'سيتم استبدال جدولك الحالي والأرقام القياسية والقوالب بالبيانات الموجودة داخل الملف المرفوع.',
    },
    toast: {
      exerciseAdded: 'تمت إضافة التمرين',
      exerciseUpdated: 'تم تحديث التمرين',
      exerciseDeleted: 'تم حذف التمرين',
      dayReset: 'تمت إعادة ضبط اليوم',
      weekReset: 'تمت إعادة ضبط الأسبوع بالكامل',
      baselineUpdated: 'تم اعتماد الوزن كمرجع سابق',
      prUpdated: 'تم تحديث الرقم القياسي',
      presetSaved: 'تم حفظ القالب الأسبوعي',
      presetLoaded: 'تم تفعيل القالب',
      presetDeleted: 'تم حذف القالب',
      backupExported: 'تم تصدير النسخة الاحتياطية',
      backupRestored: 'تمت استعادة البيانات بنجاح',
      storageError: 'تعذر الحفظ في ذاكرة المتصفح',
    },
  },
};
