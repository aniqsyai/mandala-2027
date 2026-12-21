import type { JSX } from 'react';
import type { ThemeSpec } from '../shared/themes';
import { StickmanArt } from './stickmen/StickmanArt';

export type AppRoute = 'home' | 'builder' | 'insights';

export interface HeaderProps {
  theme: ThemeSpec;
  activeRoute: AppRoute;
  totalHabits: number;
  onNavigate: (route: AppRoute) => void;
  onOpenHowItWorks: () => void;
  onOpenExport: () => void;
}

export function Header({
  theme,
  activeRoute,
  totalHabits,
  onNavigate,
  onOpenHowItWorks,
  onOpenExport,
}: HeaderProps): JSX.Element {
  return (
    <header
      className="sticky top-0 z-30 border-b-2 transition-colors"
      style={{
        backgroundColor: theme.paperBg,
        borderColor: theme.border,
        color: theme.ink,
      }}
    >
      <div className="mx-auto max-w-7xl px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand: B+D Stickman + Hand-drawn title + Vermilion Hanko Stamp */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left cursor-pointer group focus:outline-none"
          aria-label="2027 Mandala home"
        >
          <StickmanArt
            kind="goal2027"
            accent={theme.accent}
            gold={theme.gold}
            className="w-10 h-10 sm:w-11 sm:h-11 shrink-0 transition-transform group-hover:-rotate-3"
          />
          <div className="flex items-center gap-2">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="font-hand text-2xl sm:text-3xl font-bold leading-none tracking-tight"
                  style={{ color: theme.ink }}
                >
                  2027 Mandala
                </span>
                {/* Japanese Vermilion Hanko Stamp */}
                <span
                  aria-hidden="true"
                  className="font-hand inline-flex items-center justify-center px-1.5 py-0.5 text-xs font-bold leading-none tracking-wider select-none -rotate-6"
                  style={{
                    color: theme.accent,
                    border: `2px solid ${theme.accent}`,
                    borderRadius: '3px 5px 4px 3px',
                    backgroundColor: theme.centerCellBg,
                    boxShadow: `inset 0 0 0 1px ${theme.paperBg}`,
                  }}
                >
                  2027
                </span>
              </div>
              <p
                className="text-[11px] sm:text-xs font-semibold leading-tight hidden sm:block"
                style={{ color: theme.inkMuted }}
              >
                8 pillars · 64 tiny habits · {totalHabits}/64 inked
              </p>
            </div>
          </div>
        </button>

        {/* Nav Tabs: Home / Builder / 2027 Insights */}
        <nav aria-label="Primary navigation" className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-current={activeRoute === 'home' ? 'page' : undefined}
            className="sketch-btn px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold"
            style={{
              backgroundColor:
                activeRoute === 'home' ? theme.centerBg : theme.cardBg,
              color: theme.ink,
              borderColor:
                activeRoute === 'home' ? theme.accent : theme.border,
            }}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => onNavigate('builder')}
            aria-current={activeRoute === 'builder' ? 'page' : undefined}
            className="sketch-btn px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold"
            style={{
              backgroundColor:
                activeRoute === 'builder' ? theme.centerBg : theme.cardBg,
              color: theme.ink,
              borderColor:
                activeRoute === 'builder' ? theme.accent : theme.border,
            }}
          >
            Builder
          </button>
          <button
            type="button"
            onClick={() => onNavigate('insights')}
            aria-current={activeRoute === 'insights' ? 'page' : undefined}
            className="sketch-btn px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold"
            style={{
              backgroundColor:
                activeRoute === 'insights' ? theme.centerBg : theme.cardBg,
              color: theme.ink,
              borderColor:
                activeRoute === 'insights' ? theme.accent : theme.border,
            }}
          >
            2027 Insights
          </button>
        </nav>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHowItWorks}
            className="sketch-btn px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-bold"
            style={{
              backgroundColor: theme.cardBg,
              color: theme.ink,
              borderColor: theme.border,
            }}
          >
            How it works?
          </button>
          <button
            type="button"
            onClick={onOpenExport}
            className="sketch-btn px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-bold"
            style={{
              backgroundColor: theme.accent,
              color: theme.isDark ? '#1E2226' : '#FFFFFF',
              borderColor: theme.border,
            }}
          >
            Export PNG / PDF
          </button>
        </div>
      </div>
    </header>
  );
}
