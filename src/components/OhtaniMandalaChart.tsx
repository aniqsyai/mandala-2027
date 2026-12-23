import type { JSX } from 'react';
import { useI18n } from '../i18n/I18nContext';
import type { ThemeSpec } from '../shared/themes';

export interface OhtaniMandalaChartProps {
  theme: ThemeSpec;
}

const SLOTS: ReadonlyArray<number | 'center'> = [
  0,
  1,
  2,
  3,
  'center',
  4,
  5,
  6,
  7,
];

// Index 7 in the 8 surrounding slots is "Luck" (bottom-right)
const LUCK_SLOT_INDEX = 7;

export function OhtaniMandalaChart({
  theme,
}: OhtaniMandalaChartProps): JSX.Element {
  const { t } = useI18n();
  const chart = t.home.ohtaniChart;
  const accentText = theme.isDark ? '#1E2226' : '#FFFFFF';

  return (
    <div
      className="sketch-dashed p-4 sm:p-5 space-y-3"
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.border,
      }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3
          className="font-hand text-xl sm:text-2xl font-bold leading-tight"
          style={{ color: theme.ink }}
        >
          {chart.title}
        </h3>
        <span
          className="text-xs font-semibold"
          style={{ color: theme.inkMuted }}
        >
          {chart.subtitle}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-center">
        {/* Left: Core 3x3 (Draft #1 by 8 Teams + 8 Pillars) */}
        <div className="md:col-span-5 space-y-1.5">
          <div
            className="text-xs font-bold"
            style={{ color: theme.inkMuted }}
          >
            {chart.coreLabel}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {SLOTS.map((slot) => {
              if (slot === 'center') {
                return (
                  <div
                    key="ohtani-core-center"
                    className="sketch-border-strong p-1.5 flex flex-col items-center justify-center text-center min-h-[66px]"
                    style={{
                      backgroundColor: theme.centerCellBg,
                      borderColor: theme.accent,
                      color: theme.ink,
                    }}
                  >
                    <span
                      className="font-hand text-xs sm:text-[13px] font-bold leading-tight"
                      style={{ color: theme.accent }}
                    >
                      {chart.centerGoal}
                    </span>
                    <span
                      className="text-[10px] font-semibold mt-0.5"
                      style={{ color: theme.inkMuted }}
                    >
                      ドラ1 8球団
                    </span>
                  </div>
                );
              }

              const isLuck = slot === LUCK_SLOT_INDEX;
              return (
                <div
                  key={`ohtani-pillar-${slot}`}
                  className={`${
                    isLuck ? 'sketch-border-strong' : 'sketch-border'
                  } p-1.5 flex flex-col items-center justify-center text-center min-h-[66px]`}
                  style={{
                    backgroundColor: isLuck ? theme.accent : theme.paperBg,
                    borderColor: isLuck ? theme.border : theme.dashedBorder,
                    color: isLuck ? accentText : theme.ink,
                  }}
                >
                  <span className="font-hand text-xs sm:text-[13px] font-bold leading-tight">
                    {chart.pillars[slot]}
                  </span>
                  {isLuck ? (
                    <span className="text-[10px] font-bold opacity-90 mt-0.5">
                      運
                    </span>
                  ) : null}
                </div>
              );
            })}
          </div>
        </div>

        {/* Center Connector Arrow */}
        <div className="md:col-span-1 flex flex-row md:flex-col items-center justify-center gap-1 py-1">
          <svg
            viewBox="0 0 48 48"
            className="w-8 h-8 hidden md:block"
            aria-hidden="true"
            fill="none"
          >
            <path
              d="M6 26 Q22 14 40 24"
              stroke={theme.accent}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M33 17 L41 24 L32 29"
              stroke={theme.accent}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <svg
            viewBox="0 0 48 48"
            className="w-7 h-7 md:hidden"
            aria-hidden="true"
            fill="none"
          >
            <path
              d="M24 6 Q32 22 24 40"
              stroke={theme.accent}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <path
              d="M18 33 L24 41 L30 33"
              stroke={theme.accent}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="font-hand text-xs font-bold text-center leading-tight"
            style={{ color: theme.accent }}
          >
            {chart.arrowLabel}
          </span>
        </div>

        {/* Right: Expanded 3x3 "Luck" Square with all 8 real habits */}
        <div className="md:col-span-5 space-y-1.5">
          <div
            className="text-xs font-bold"
            style={{ color: theme.accent }}
          >
            {chart.luckLabel}
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {SLOTS.map((slot) => {
              if (slot === 'center') {
                return (
                  <div
                    key="ohtani-luck-center"
                    className="sketch-border-strong p-1.5 flex flex-col items-center justify-center text-center min-h-[66px]"
                    style={{
                      backgroundColor: theme.accent,
                      borderColor: theme.border,
                      color: accentText,
                    }}
                  >
                    <span className="font-hand text-sm sm:text-base font-bold leading-tight">
                      {chart.pillars[LUCK_SLOT_INDEX]}
                    </span>
                    <span className="text-[10px] font-bold opacity-90 mt-0.5">
                      運
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={`ohtani-luck-habit-${slot}`}
                  className="sketch-border p-1.5 flex items-center justify-center text-center min-h-[66px]"
                  style={{
                    backgroundColor: theme.blockTints[7],
                    borderColor: theme.border,
                    color: theme.ink,
                  }}
                >
                  <span className="font-hand text-xs sm:text-[13px] font-bold leading-tight">
                    {chart.luckHabits[slot]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <p
        className="text-xs leading-relaxed pt-1"
        style={{ color: theme.inkMuted }}
      >
        {chart.caption}
      </p>
    </div>
  );
}
