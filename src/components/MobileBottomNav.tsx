import { CalendarDays, Database, Layers, Trophy } from 'lucide-react';
import type { TranslationDictionary } from '../data/translations';
import type { AppView } from '../types/workout';

interface MobileBottomNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  t: TranslationDictionary;
}

const ITEMS: { view: AppView; icon: typeof CalendarDays }[] = [
  { view: 'schedule', icon: CalendarDays },
  { view: 'records', icon: Trophy },
  { view: 'presets', icon: Layers },
  { view: 'backup', icon: Database },
];

export function MobileBottomNav({
  activeView,
  onSelectView,
  t,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E2DCD0] bg-[#F5F0E6]/95 backdrop-blur-md dark:border-[#222226] dark:bg-[#08080A]/95 md:hidden"
    >
      <div className="grid h-14 grid-cols-4 items-center">
        {ITEMS.map(({ view, icon: Icon }) => {
          const active = activeView === view;
          return (
            <button
              key={view}
              type="button"
              onClick={() => onSelectView(view)}
              aria-current={active ? 'page' : undefined}
              className={`flex h-full flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active
                  ? 'text-[#08080A] dark:text-[#FAF6EE]'
                  : 'text-[#57534E] dark:text-[#A8A29E]'
              }`}
            >
              <Icon
                className={`h-4.5 w-4.5 ${active ? 'stroke-[2.4]' : 'stroke-[1.75]'}`}
                aria-hidden="true"
              />
              <span className="text-[10px] font-semibold leading-none whitespace-nowrap">
                {t.nav[view]}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
