import type { JSX } from 'react';
import { useI18n } from '../i18n/I18nContext';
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
  const { locale, setLocale, t } = useI18n();
  const emphasizeExport = activeRoute === 'builder' && totalHabits > 0;
  const accentTextColor = theme.isDark ? '#1E2226' : '#FFFFFF';

  const navItems: ReadonlyArray<{ route: AppRoute; label: string }> = [
    { route: 'home', label: t.header.navHome },
    { route: 'builder', label: t.header.navBuilder },
    { route: 'insights', label: t.header.navInsights },
  ];

  return (
    <header
      className="sticky top-0 z-30 border-b transition-colors"
      style={{
        backgroundColor: theme.paperBg,
        borderColor: theme.dashedBorder,
        color: theme.ink,
      }}
    >
      <div className="mx-auto max-w-6xl px-3 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Brand: Stickman + Hand-drawn title + Vermilion 2027 Stamp */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2 text-left cursor-pointer group"
          aria-label={t.header.brandAria}
        >
          <StickmanArt
            kind="goal2027"
            accent={theme.accent}
            gold={theme.gold}
            className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 transition-transform group-hover:-rotate-3"
          />
          <div className="flex items-center gap-2">
            <span
              className="font-hand text-2xl sm:text-[26px] font-bold leading-none tracking-tight"
              style={{ color: theme.ink }}
            >
              {t.header.brandTitle}
            </span>
            <span
              aria-hidden="true"
              className="font-hand inline-flex items-center justify-center px-1.5 py-0.5 text-[11px] font-bold leading-none tracking-wider select-none -rotate-6"
              style={{
                color: theme.accent,
                border: `1.75px solid ${theme.accent}`,
                borderRadius: '3px 5px 4px 3px',
                backgroundColor: theme.centerCellBg,
              }}
            >
              2027
            </span>
          </div>
        </button>

        {/* Clean borderless Nav Tabs */}
        <nav
          aria-label={t.header.navAria}
          className="flex items-center gap-1 sm:gap-2"
        >
          {navItems.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => onNavigate(item.route)}
                aria-current={isActive ? 'page' : undefined}
                className="px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-bold transition-colors cursor-pointer border-b-2"
                style={{
                  color: isActive ? theme.ink : theme.inkMuted,
                  borderColor: isActive ? theme.accent : 'transparent',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Quiet Utility Controls + Contextual Export CTA */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div
            role="group"
            aria-label={t.header.langToggleAria}
            className="inline-flex items-center rounded-full border p-0.5 text-[11px] font-bold"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.dashedBorder,
            }}
          >
            <button
              type="button"
              onClick={() => setLocale('en')}
              aria-pressed={locale === 'en'}
              className="rounded-full px-2 py-0.5 transition-colors cursor-pointer"
              style={{
                backgroundColor: locale === 'en' ? theme.accent : 'transparent',
                color: locale === 'en' ? accentTextColor : theme.inkMuted,
              }}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLocale('bm')}
              aria-pressed={locale === 'bm'}
              className="rounded-full px-2 py-0.5 transition-colors cursor-pointer"
              style={{
                backgroundColor: locale === 'bm' ? theme.accent : 'transparent',
                color: locale === 'bm' ? accentTextColor : theme.inkMuted,
              }}
            >
              BM
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenHowItWorks}
            className="px-2 py-1 text-xs sm:text-sm font-bold underline-offset-4 hover:underline cursor-pointer"
            style={{ color: theme.inkMuted }}
          >
            {t.header.howItWorks}
          </button>

          <button
            type="button"
            onClick={onOpenExport}
            className="sketch-btn px-3 sm:px-3.5 py-1.5 text-xs sm:text-sm font-bold"
            style={{
              backgroundColor: emphasizeExport ? theme.accent : theme.cardBg,
              color: emphasizeExport ? accentTextColor : theme.ink,
              borderColor: emphasizeExport ? theme.border : theme.dashedBorder,
            }}
          >
            {t.header.exportBtn}
          </button>
        </div>
      </div>
    </header>
  );
}
