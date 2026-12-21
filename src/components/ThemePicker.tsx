import type { JSX } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { THEME_LIST, type ThemeSpec } from '../shared/themes';
import type { ThemeId } from '../shared/types';

export interface ThemePickerProps {
  activeTheme: ThemeId;
  theme: ThemeSpec;
  onSelectTheme: (themeId: ThemeId) => void;
}

export function ThemePicker({
  activeTheme,
  theme,
  onSelectTheme,
}: ThemePickerProps): JSX.Element {
  const { t, getThemeName, getThemeTagline } = useI18n();

  return (
    <div
      role="group"
      aria-label={t.themePicker.groupAria}
      className="flex flex-wrap items-center gap-1.5"
    >
      <span
        className="text-xs font-bold uppercase tracking-wide mr-1"
        style={{ color: theme.inkMuted }}
      >
        {t.themePicker.paperLabel}
      </span>
      {THEME_LIST.map((option) => {
        const isSelected = option.id === activeTheme;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            title={getThemeTagline(option.id)}
            onClick={() => onSelectTheme(option.id)}
            className="sketch-pill inline-flex items-center gap-2 px-2.5 py-1 text-xs font-bold transition-transform cursor-pointer hover:-translate-y-0.5 active:translate-y-0"
            style={{
              backgroundColor: isSelected ? theme.centerBg : theme.cardBg,
              color: theme.ink,
              borderColor: isSelected ? theme.accent : theme.border,
              boxShadow: isSelected
                ? `2px 2px 0px ${theme.accent}`
                : '1px 1px 0px var(--ink-shadow)',
            }}
          >
            {/* Mini stationery paper + accent swatch */}
            <span
              aria-hidden="true"
              className="relative inline-flex items-center justify-center w-4 h-4 rounded-xs border overflow-hidden shrink-0"
              style={{
                backgroundColor: option.paperBg,
                borderColor: option.border,
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full"
                style={{ backgroundColor: option.ink }}
              />
              <span
                className="absolute bottom-0 right-0 w-2 h-1.5"
                style={{ backgroundColor: option.accent }}
              />
            </span>
            <span>
              {getThemeName(option.id)}
              {option.id === 'notebook' ? t.themePicker.sunriseSuffix : ''}
            </span>
          </button>
        );
      })}
    </div>
  );
}
