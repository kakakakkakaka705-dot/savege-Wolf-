import { useState } from 'react';
import { BookmarkPlus, FolderOpen, Trash2 } from 'lucide-react';
import type { TranslationDictionary } from '../data/translations';
import type { Language, SplitPreset } from '../types/workout';
import { formatTimestamp } from '../utils/workoutLogic';

interface PresetsViewProps {
  presets: SplitPreset[];
  onSavePreset: (name: string, note: string) => void;
  onRequestLoadPreset: (preset: SplitPreset) => void;
  onRequestDeletePreset: (preset: SplitPreset) => void;
  language: Language;
  t: TranslationDictionary;
}

export function PresetsView({
  presets,
  onSavePreset,
  onRequestLoadPreset,
  onRequestDeletePreset,
  language,
  t,
}: PresetsViewProps) {
  const [name, setName] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError(t.presets.errorNameRequired);
      return;
    }
    setError(null);
    onSavePreset(name.trim(), note.trim());
    setName('');
    setNote('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#08080A] dark:text-[#FAF6EE]">
          {t.presets.title}
        </h1>
        <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
          {t.presets.subtitle}
        </p>
      </div>

      {/* Save Current Split Form */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-5 dark:border-[#222226] dark:bg-[#111114]"
      >
        <h2 className="text-sm font-bold text-[#08080A] dark:text-[#FAF6EE]">
          {t.presets.saveFormTitle}
        </h2>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-lg border border-[#B32E26]/40 bg-[#B32E26]/10 px-3 py-2 text-xs font-medium text-[#96251E] dark:border-[#D94A40]/40 dark:bg-[#D94A40]/15 dark:text-[#F28B82]"
          >
            {error}
          </p>
        )}

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-12 sm:items-end">
          <div className="sm:col-span-5">
            <label
              htmlFor="preset-name"
              className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
            >
              {t.presets.presetNameLabel}
            </label>
            <input
              id="preset-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(null);
              }}
              placeholder={t.presets.presetNamePlaceholder}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] px-3 text-sm text-[#08080A] placeholder:text-[#57534E]/60 dark:border-[#26262C] dark:bg-[#0B0B0E] dark:text-[#F5F0E6] dark:placeholder:text-[#A8A29E]/50"
            />
          </div>

          <div className="sm:col-span-5">
            <label
              htmlFor="preset-note"
              className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
            >
              {t.presets.presetNoteLabel}
            </label>
            <input
              id="preset-note"
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.presets.presetNotePlaceholder}
              className="mt-1.5 h-10 w-full rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] px-3 text-sm text-[#08080A] placeholder:text-[#57534E]/60 dark:border-[#26262C] dark:bg-[#0B0B0E] dark:text-[#F5F0E6] dark:placeholder:text-[#A8A29E]/50"
            />
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#08080A] px-4 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#222226] dark:bg-[#FAF6EE] dark:text-[#08080A] dark:hover:bg-[#EAE3D5] whitespace-nowrap cursor-pointer"
            >
              <BookmarkPlus className="h-4 w-4" aria-hidden="true" />
              {t.presets.saveCurrentBtn}
            </button>
          </div>
        </div>
      </form>

      {/* Preset List */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-[#57534E] dark:text-[#A8A29E]">
          {t.presets.savedListTitle}
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {presets.map((preset) => {
            const trainingDays = preset.days.filter((d) => !d.isRestDay).length;
            const totalExercises = preset.days.reduce(
              (sum, d) => sum + (d.isRestDay ? 0 : d.exercises.length),
              0
            );

            return (
              <article
                key={preset.id}
                className="flex flex-col justify-between rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-5 dark:border-[#222226] dark:bg-[#111114]"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#57534E] dark:text-[#A8A29E]">
                    <span className="font-semibold text-[#08080A] dark:text-[#FAF6EE]">
                      {preset.isBuiltIn
                        ? t.presets.builtInTag
                        : t.presets.customTag}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-numeric">
                      {trainingDays} {t.presets.trainingDaysCount}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-numeric">
                      {totalExercises} {t.presets.exercisesCount}
                    </span>
                  </div>

                  <h3 className="mt-2 text-base font-bold text-[#08080A] dark:text-[#FAF6EE]">
                    {preset.name}
                  </h3>

                  {preset.note && (
                    <p className="mt-1 text-xs leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                      {preset.note}
                    </p>
                  )}

                  <p className="mt-3 font-numeric text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                    {t.presets.createdOn}:{' '}
                    {formatTimestamp(preset.createdAt, language)}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E2DCD0] pt-4 dark:border-[#222226]">
                  <button
                    type="button"
                    onClick={() => onRequestLoadPreset(preset)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#08080A] px-3.5 text-xs font-semibold text-[#FAF6EE] transition-colors hover:bg-[#222226] dark:bg-[#FAF6EE] dark:text-[#08080A] dark:hover:bg-[#EAE3D5] cursor-pointer"
                  >
                    <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                    {t.presets.loadBtn}
                  </button>

                  {!preset.isBuiltIn && (
                    <button
                      type="button"
                      onClick={() => onRequestDeletePreset(preset)}
                      aria-label={`${t.presets.deleteBtn}: ${preset.name}`}
                      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#E2DCD0] px-3 text-xs font-medium text-[#57534E] transition-colors hover:border-[#B32E26]/40 hover:text-[#B32E26] dark:border-[#26262C] dark:text-[#A8A29E] dark:hover:border-[#D94A40]/40 dark:hover:text-[#F28B82] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      {t.presets.deleteBtn}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {presets.every((p) => p.isBuiltIn) && (
          <p className="pt-2 text-xs text-[#57534E] dark:text-[#A8A29E]">
            {t.presets.noCustomPresets}
          </p>
        )}
      </div>
    </div>
  );
}
