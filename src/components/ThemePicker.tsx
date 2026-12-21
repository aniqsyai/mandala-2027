import type { JSX } from 'react';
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
  return (
    <div
      role="group"
      aria-label="Paper visual theme"
      className="flex flex-wrap items-center gap-1.5"
    >
      <span
        className="text-xs font-bold uppercase tracking-wide mr-1"
        style={{ color: theme.inkMuted }}
      >
        Paper:
      </span>
      {THEME_LIST.map((option) => {
        const isSelected = option.id === activeTheme;
        return (
          <button
            key={option.id}
            type="button"
            aria-pressed={isSelected}
            title={option.tagline}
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
              {option.name}
              {option.id === 'notebook' ? ' — Sunrise' : ''}
            </span>
          </button>
        );
      })}
    </div>
  );
}
