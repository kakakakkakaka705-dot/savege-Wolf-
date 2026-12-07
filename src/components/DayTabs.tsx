import type { TranslationDictionary } from '../data/translations';
import type { DayId, Language, WorkoutDay } from '../types/workout';
import { getLocalizedText } from '../utils/workoutLogic';

interface DayTabsProps {
  days: WorkoutDay[];
  activeDayId: DayId;
  onSelectDay: (dayId: DayId) => void;
  language: Language;
  t: TranslationDictionary;
}

export function DayTabs({
  days,
  activeDayId,
  onSelectDay,
  language,
  t,
}: DayTabsProps) {
  return (
    <div
      role="tablist"
      aria-label="Weekly schedule days"
      className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-7 lg:overflow-visible lg:pb-0"
    >
      {days.map((day) => {
        const isActive = day.id === activeDayId;
        const meta = t.days[day.id];
        const total = day.isRestDay ? 0 : day.exercises.length;
        const completed = day.isRestDay
          ? 0
          : day.exercises.filter((e) => e.completed).length;
        const focus = day.isRestDay
          ? t.dayToolbar.restDayBadge
          : getLocalizedText(day.focusTitle, language);

        return (
          <button
            key={day.id}
            type="button"
            role="tab"
            id={`tab-${day.id}`}
            aria-selected={isActive}
            onClick={() => onSelectDay(day.id)}
            className={`group flex min-w-[122px] lg:min-w-0 flex-col justify-between rounded-xl border px-3.5 py-2.5 text-start transition-colors cursor-pointer shrink-0 ${
              isActive
                ? 'border-[#08080A] bg-[#08080A] text-[#FAF6EE] dark:border-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A]'
                : 'border-[#E2DCD0] bg-[#FAF7F2] text-[#08080A] hover:border-[#08080A]/40 hover:bg-[#EFEAE0] dark:border-[#222226] dark:bg-[#111114] dark:text-[#F5F0E6] dark:hover:border-[#3A3A42] dark:hover:bg-[#17171B]'
            }`}
          >
            <div className="flex w-full items-center justify-between gap-1">
              <span
                className={`font-numeric text-[11px] font-medium ${
                  isActive
                    ? 'text-[#FAF6EE]/75 dark:text-[#08080A]/70'
                    : 'text-[#57534E] dark:text-[#A8A29E]'
                }`}
              >
                {meta.indexLabel}
              </span>
              {!day.isRestDay && total > 0 && (
                <span
                  className={`font-numeric text-[11px] font-semibold ${
                    isActive
                      ? 'text-[#FAF6EE]/90 dark:text-[#08080A]/85'
                      : completed === total
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : 'text-[#57534E] dark:text-[#A8A29E]'
                  }`}
                >
                  {completed}/{total}
                </span>
              )}
            </div>

            <span className="mt-1 text-sm font-bold whitespace-nowrap">
              {meta.full}
            </span>

            <span
              className={`mt-0.5 truncate text-[11px] leading-tight ${
                isActive
                  ? 'text-[#FAF6EE]/80 dark:text-[#08080A]/75'
                  : day.isRestDay
                    ? 'text-[#57534E]/80 dark:text-[#A8A29E]/75'
                    : 'text-[#57534E] dark:text-[#A8A29E]'
              }`}
            >
              {focus}
            </span>
          </button>
        );
      })}
    </div>
  );
}
