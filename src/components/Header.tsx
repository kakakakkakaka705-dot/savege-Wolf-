import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import type { TranslationDictionary } from '../data/translations';
import {
  LOGO_ASSET_PATH,
  type AppView,
  type ThemeMode,
} from '../types/workout';

interface HeaderProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
  t: TranslationDictionary;
}

const NAV_ITEMS: AppView[] = ['schedule', 'records', 'presets', 'backup'];

export function Header({
  activeView,
  onSelectView,
  theme,
  onToggleTheme,
  onToggleLanguage,
  t,
}: HeaderProps) {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="sticky top-0 z-40 h-14 sm:h-16 border-b border-[#E2DCD0] bg-[#F5F0E6]/95 backdrop-blur-md dark:border-[#222226] dark:bg-[#08080A]/95 transition-colors">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-6 px-4 sm:px-6">
        {/* Zone 1: Brand Emblem + Wordmark */}
        <button
          type="button"
          onClick={() => onSelectView('schedule')}
          className="flex items-center gap-3 text-start whitespace-nowrap shrink-0 cursor-pointer group"
          aria-label={t.brandTitle}
        >
          <span className="relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-lg border border-[#E2DCD0] bg-[#08080A] dark:border-[#2E2E34] shrink-0">
            {logoError ? (
              <span className="font-brand text-xs font-extrabold text-[#FAF6EE]">
                SW
              </span>
            ) : (
              <img
                src={LOGO_ASSET_PATH}
                alt="SAVAGE WOLF emblem"
                referrerPolicy="no-referrer"
                onError={() => setLogoError(true)}
                className="h-full w-full object-cover object-[50%_38%] scale-[1.28] contrast-110 transition-transform duration-200 group-hover:scale-[1.34]"
              />
            )}
          </span>
          <span className="font-brand text-base sm:text-lg font-extrabold uppercase tracking-[0.14em] text-[#08080A] dark:text-[#FAF6EE] whitespace-nowrap shrink-0">
            {t.brandTitle}
          </span>
        </button>

        {/* Zone 2: Clean Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7"
        >
          {NAV_ITEMS.map((view) => {
            const isActive = activeView === view;
            return (
              <button
                key={view}
                type="button"
                onClick={() => onSelectView(view)}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'text-[#08080A] dark:text-[#FAF6EE]'
                    : 'text-[#57534E] hover:text-[#08080A] dark:text-[#A8A29E] dark:hover:text-[#F5F0E6]'
                }`}
              >
                {t.nav[view]}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[1.15rem] h-[2px] bg-[#08080A] dark:bg-[#FAF6EE]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Two Compact Squircle Controls (AR/EN & Dark/Light) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={t.controls.switchLangAria}
            title={t.controls.switchLangAria}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DCD0] bg-[#FAF7F2] font-numeric text-xs font-bold text-[#08080A] transition-colors hover:bg-[#EFEAE0] dark:border-[#222226] dark:bg-[#111114] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F] cursor-pointer whitespace-nowrap shrink-0"
          >
            {t.controls.langButtonLabel}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? t.controls.switchThemeToLight
                : t.controls.switchThemeToDark
            }
            title={
              theme === 'dark'
                ? t.controls.switchThemeToLight
                : t.controls.switchThemeToDark
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2DCD0] bg-[#FAF7F2] text-[#08080A] transition-colors hover:bg-[#EFEAE0] dark:border-[#222226] dark:bg-[#111114] dark:text-[#F5F0E6] dark:hover:bg-[#1A1A1F] cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
