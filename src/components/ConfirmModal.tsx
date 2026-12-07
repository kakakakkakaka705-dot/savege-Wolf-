import { useEffect } from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  cancelLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  body,
  confirmLabel,
  cancelLabel,
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#E2DCD0] bg-[#FAF7F2] p-6 text-[#08080A] shadow-2xl dark:border-[#2A2A30] dark:bg-[#111114] dark:text-[#F5F0E6]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            {destructive && (
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#B32E26]/12 text-[#B32E26] dark:bg-[#D94A40]/15 dark:text-[#F28B82] shrink-0">
                <AlertTriangle className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
            )}
            <h2
              id="confirm-modal-title"
              className="text-base font-bold text-[#08080A] dark:text-[#FAF6EE]"
            >
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={cancelLabel}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[#57534E] hover:bg-[#EFEAE0] hover:text-[#08080A] dark:text-[#A8A29E] dark:hover:bg-[#1C1C22] dark:hover:text-[#F5F0E6] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
          {body}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#E2DCD0] px-4 py-2 text-sm font-medium text-[#08080A] transition-colors hover:bg-[#EFEAE0] dark:border-[#2A2A30] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F] cursor-pointer"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-colors cursor-pointer ${
              destructive
                ? 'bg-[#B32E26] text-[#FAF6EE] hover:bg-[#96251E] dark:bg-[#D94A40] dark:text-[#08080A] dark:hover:bg-[#E45D53]'
                : 'bg-[#08080A] text-[#FAF6EE] hover:bg-[#222226] dark:bg-[#FAF6EE] dark:text-[#08080A] dark:hover:bg-[#EAE3D5]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
