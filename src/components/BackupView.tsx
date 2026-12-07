import { useRef, useState } from 'react';
import { Download, RotateCcw, Upload } from 'lucide-react';
import type { TranslationDictionary } from '../data/translations';
import type { AppState, Language } from '../types/workout';
import {
  validateBackupJson,
  type BackupValidationResult,
} from '../utils/storage';
import { formatTimestamp } from '../utils/workoutLogic';

interface BackupViewProps {
  activeDayLabel: string;
  onExportBackup: () => void;
  onRequestRestoreBackup: (state: AppState) => void;
  onRequestResetDay: () => void;
  onRequestResetWeek: () => void;
  language: Language;
  t: TranslationDictionary;
}

export function BackupView({
  activeDayLabel,
  onExportBackup,
  onRequestRestoreBackup,
  onRequestResetDay,
  onRequestResetWeek,
  language,
  t,
}: BackupViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [pendingImport, setPendingImport] =
    useState<BackupValidationResult | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const validation = validateBackupJson(text);
      if (!validation.valid || !validation.state) {
        setPendingImport(null);
        setImportError(t.backup.importInvalidError);
        return;
      }
      setImportError(null);
      setPendingImport(validation);
    } catch {
      setPendingImport(null);
      setImportError(t.backup.importInvalidError);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#08080A] dark:text-[#FAF6EE]">
          {t.backup.title}
        </h1>
        <p className="mt-1 text-sm text-[#57534E] dark:text-[#A8A29E]">
          {t.backup.subtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* Export Card */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-6 dark:border-[#222226] dark:bg-[#111114]">
          <div>
            <h2 className="text-base font-bold text-[#08080A] dark:text-[#FAF6EE]">
              {t.backup.exportTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
              {t.backup.exportBody}
            </p>
          </div>
          <div className="mt-6">
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#08080A] px-4 text-sm font-semibold text-[#FAF6EE] transition-colors hover:bg-[#222226] dark:bg-[#FAF6EE] dark:text-[#08080A] dark:hover:bg-[#EAE3D5] cursor-pointer"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {t.backup.exportBtn}
            </button>
          </div>
        </section>

        {/* Import Card */}
        <section className="flex flex-col justify-between rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-6 dark:border-[#222226] dark:bg-[#111114]">
          <div>
            <h2 className="text-base font-bold text-[#08080A] dark:text-[#FAF6EE]">
              {t.backup.importTitle}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
              {t.backup.importBody}
            </p>

            {importError && (
              <p
                role="alert"
                className="mt-4 rounded-lg border border-[#B32E26]/40 bg-[#B32E26]/10 px-3 py-2 text-xs font-medium text-[#96251E] dark:border-[#D94A40]/40 dark:bg-[#D94A40]/15 dark:text-[#F28B82]"
              >
                {importError}
              </p>
            )}

            {pendingImport?.valid && pendingImport.state && (
              <div className="mt-4 border-t border-[#E2DCD0] pt-4 dark:border-[#222226]">
                <p className="text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  {t.backup.importReadyTitle}
                </p>
                <p className="mt-1 font-numeric text-xs text-[#57534E] dark:text-[#A8A29E]">
                  {pendingImport.exerciseCount} {t.presets.exercisesCount}
                  {' · '}
                  {pendingImport.presetCount} {t.nav.presets}
                  {pendingImport.exportedAt
                    ? ` · ${formatTimestamp(pendingImport.exportedAt, language)}`
                    : ''}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (pendingImport.state) {
                      onRequestRestoreBackup(pendingImport.state);
                      setPendingImport(null);
                    }
                  }}
                  className="mt-3 inline-flex h-9 items-center gap-2 rounded-lg bg-[#08080A] px-3.5 text-xs font-semibold text-[#FAF6EE] dark:bg-[#FAF6EE] dark:text-[#08080A] cursor-pointer"
                >
                  {t.backup.importConfirmBtn}
                </button>
              </div>
            )}
          </div>

          <div className="mt-6">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
              aria-label={t.backup.importBtn}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] px-4 text-sm font-semibold text-[#08080A] transition-colors hover:bg-[#EFEAE0] dark:border-[#2A2A30] dark:bg-[#0B0B0E] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F] cursor-pointer"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              {t.backup.importBtn}
            </button>
          </div>
        </section>
      </div>

      {/* Safe Reset Controls */}
      <section className="rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-6 dark:border-[#222226] dark:bg-[#111114]">
        <h2 className="text-base font-bold text-[#08080A] dark:text-[#FAF6EE]">
          {t.backup.resetTitle}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
          {t.backup.resetBody}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onRequestResetDay}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#E2DCD0] bg-[#F5F0E6] px-4 text-sm font-semibold text-[#08080A] transition-colors hover:border-[#B32E26]/40 hover:text-[#B32E26] dark:border-[#2A2A30] dark:bg-[#0B0B0E] dark:text-[#F5F0E6] dark:hover:border-[#D94A40]/40 dark:hover:text-[#F28B82] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t.backup.resetDayBtn} ({activeDayLabel})
          </button>

          <button
            type="button"
            onClick={onRequestResetWeek}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#B32E26]/40 bg-[#B32E26]/10 px-4 text-sm font-semibold text-[#96251E] transition-colors hover:bg-[#B32E26] hover:text-[#FAF6EE] dark:border-[#D94A40]/40 dark:bg-[#D94A40]/12 dark:text-[#F28B82] dark:hover:bg-[#D94A40] dark:hover:text-[#08080A] cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {t.backup.resetWeekBtn}
          </button>
        </div>
      </section>

      <p className="text-xs text-[#57534E] dark:text-[#A8A29E]">
        {t.backup.storageNote}
      </p>
    </div>
  );
}
