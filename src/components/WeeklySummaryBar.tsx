import type { TranslationDictionary } from '../data/translations';
import type { Language } from '../types/workout';
import { formatTimestamp, type WeeklyStats } from '../utils/workoutLogic';

interface WeeklySummaryBarProps {
  stats: WeeklyStats;
  lastSavedAt: string;
  language: Language;
  t: TranslationDictionary;
}

export function WeeklySummaryBar({
  stats,
  lastSavedAt,
  language,
  t,
}: WeeklySummaryBarProps) {
  const savedDisplay = formatTimestamp(lastSavedAt, language);

  return (
    <section
      aria-label="Weekly summary"
      className="overflow-hidden rounded-xl border border-[#E2DCD0] bg-[#E2DCD0] dark:border-[#222226] dark:bg-[#222226] transition-colors"
    >
      <div className="grid grid-cols-2 gap-px lg:grid-cols-4">
        {/* Training Days */}
        <div className="bg-[#FAF7F2] px-4 py-3.5 sm:px-5 dark:bg-[#111114]">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            {t.summary.trainingDays}
          </p>
          <p className="mt-1 font-numeric text-xl font-bold text-[#08080A] dark:text-[#FAF6EE]">
            {stats.trainingDaysCount}
            <span className="ms-1 text-xs font-normal text-[#57534E] dark:text-[#A8A29E]">
              {t.summary.ofSeven}
            </span>
          </p>
        </div>

        {/* Total Weekly Exercises */}
        <div className="bg-[#FAF7F2] px-4 py-3.5 sm:px-5 dark:bg-[#111114]">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            {t.summary.weeklyExercises}
          </p>
          <p className="mt-1 font-numeric text-xl font-bold text-[#08080A] dark:text-[#FAF6EE]">
            {stats.totalExercisesCount}
          </p>
        </div>

        {/* Daily Completion */}
        <div className="bg-[#FAF7F2] px-4 py-3.5 sm:px-5 dark:bg-[#111114]">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
              {t.summary.dailyCompletion}
            </p>
            {!stats.isActiveDayRest && stats.activeDayTotalCount > 0 && (
              <span className="font-numeric text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                {stats.activeDayCompletedCount}/{stats.activeDayTotalCount}
              </span>
            )}
          </div>
          {stats.isActiveDayRest ? (
            <p className="mt-1 text-base font-semibold text-[#57534E] dark:text-[#A8A29E]">
              {t.summary.restLabel}
            </p>
          ) : (
            <div className="mt-1 flex items-center gap-3">
              <span className="font-numeric text-xl font-bold text-[#08080A] dark:text-[#FAF6EE]">
                {stats.activeDayCompletionPct}%
              </span>
              <div
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#E2DCD0] dark:bg-[#222226]"
                role="progressbar"
                aria-valuenow={stats.activeDayCompletionPct}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t.summary.dailyCompletion}
              >
                <div
                  className="h-full rounded-full bg-[#08080A] dark:bg-[#FAF6EE] transition-transform duration-200 origin-left rtl:origin-right"
                  style={{
                    transform: `scaleX(${stats.activeDayCompletionPct / 100})`,
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Last Saved Timestamp */}
        <div className="bg-[#FAF7F2] px-4 py-3.5 sm:px-5 dark:bg-[#111114]">
          <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
            {t.summary.lastSaved}
          </p>
          <p className="mt-1.5 truncate font-numeric text-sm font-medium text-[#08080A] dark:text-[#F5F0E6]">
            {savedDisplay || t.summary.notSavedYet}
          </p>
        </div>
      </div>
    </section>
  );
}
