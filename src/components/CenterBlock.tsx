import type { JSX } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { CATEGORY_BY_ID } from '../shared/catalog';
import { countBlockFilled } from '../shared/chartState';
import type { ThemeSpec } from '../shared/themes';
import type { MandalaChartState } from '../shared/types';
import { StickmanArt } from './stickmen/StickmanArt';
import { SketchCard } from './ui/SketchFrame';

export interface CenterBlockProps {
  state: MandalaChartState;
  theme: ThemeSpec;
  onSubtitleChange: (subtitle: string) => void;
  onPillarTitleChange: (pillarIndex: number, title: string) => void;
  onSelectPillar: (pillarIndex: number) => void;
}

const CENTER_SLOTS: ReadonlyArray<number | 'center'> = [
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

export function CenterBlock({
  state,
  theme,
  onSubtitleChange,
  onPillarTitleChange,
  onSelectPillar,
}: CenterBlockProps): JSX.Element {
  const { t, getCategoryShortLabel } = useI18n();

  return (
    <SketchCard
      theme={theme}
      variant="double"
      tint={theme.centerBg}
      className="p-3.5 sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div>
          <h2
            className="font-hand text-xl sm:text-2xl font-bold leading-tight"
            style={{ color: theme.ink }}
          >
            {t.center.heading}
          </h2>
          <p className="text-xs" style={{ color: theme.inkMuted }}>
            {t.center.sub}
          </p>
        </div>
        <span
          className="text-xs font-semibold"
          style={{ color: theme.inkMuted }}
        >
          {t.center.zoomHint}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {CENTER_SLOTS.map((slot) => {
          if (slot === 'center') {
            return (
              <div
                key="center-2027"
                className="sketch-border-strong p-2.5 sm:p-3 flex flex-col items-center justify-center text-center min-h-[112px] sm:min-h-[132px]"
                style={{
                  backgroundColor: theme.centerCellBg,
                  borderColor: theme.accent,
                  color: theme.ink,
                }}
              >
                <span
                  className="font-hand text-3xl sm:text-4xl font-bold leading-none tracking-tight"
                  style={{ color: theme.accent }}
                >
                  {state.yearLabel || '2027'}
                </span>
                <div
                  className="w-8 h-0.5 my-1.5 rounded-full"
                  style={{ backgroundColor: theme.gold }}
                />
                <input
                  type="text"
                  value={state.subtitle}
                  onChange={(event) => onSubtitleChange(event.target.value)}
                  placeholder={t.center.subtitlePlaceholder}
                  aria-label={t.center.subtitleAria}
                  maxLength={42}
                  className="w-full bg-transparent text-center text-xs sm:text-sm font-semibold focus:outline-none border-b border-dashed pb-0.5"
                  style={{
                    color: theme.ink,
                    borderColor: theme.dashedBorder,
                  }}
                />
                <span
                  className="mt-1 text-[10px] font-semibold"
                  style={{ color: theme.inkMuted }}
                >
                  {t.center.privateLocalOnly}
                </span>
              </div>
            );
          }

          const pillar = state.pillars[slot];
          const filled = countBlockFilled(pillar);
          const isComplete = filled === 8;
          const isAwake =
            filled > 0 ||
            pillar.title.trim().length > 0 ||
            pillar.categoryId !== 'other';
          const categorySpec = CATEGORY_BY_ID.get(pillar.categoryId);

          return (
            <div
              key={slot}
              data-testid={`center-pillar-tile-${slot}`}
              className={`${
                isComplete
                  ? 'sketch-border-strong sketch-shadow-gold'
                  : isAwake
                    ? 'sketch-border sketch-shadow-sm animate-ink-pop'
                    : 'sketch-dashed'
              } relative p-2 sm:p-2.5 flex flex-col justify-between min-h-[112px] sm:min-h-[132px] transition-all`}
              style={{
                backgroundColor: isAwake
                  ? theme.blockTints[slot]
                  : theme.paperBg,
                borderColor: isComplete
                  ? theme.sage
                  : isAwake
                    ? theme.border
                    : theme.dashedBorder,
                color: theme.ink,
              }}
            >
              {/* Top micro-row: Stickman badge + X/8 or Vermilion Checkmark Seal */}
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1 min-w-0">
                  {isAwake ? (
                    <StickmanArt
                      kind={isComplete ? 'celebrate' : pillar.categoryId}
                      accent={theme.accent}
                      gold={theme.gold}
                      className="w-5 h-5 sm:w-6 sm:h-6 shrink-0"
                    />
                  ) : (
                    <span
                      className="font-hand text-xs font-bold"
                      style={{ color: theme.inkMuted }}
                    >
                      #{slot + 1}
                    </span>
                  )}
                  {isAwake && categorySpec ? (
                    <span
                      className="text-[10px] font-bold truncate hidden sm:inline"
                      style={{ color: theme.inkMuted }}
                    >
                      {getCategoryShortLabel(categorySpec.id)}
                    </span>
                  ) : null}
                </div>

                {isComplete ? (
                  <span
                    data-testid={`pillar-seal-${slot}`}
                    aria-label={t.center.pillarCompleteAria(slot + 1)}
                    title={t.center.unlockedTitle}
                    className="font-hand inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0 -rotate-6"
                    style={{
                      backgroundColor: theme.accent,
                      color: theme.isDark ? '#1E2226' : '#FFFFFF',
                      border: `1.5px solid ${theme.gold}`,
                    }}
                  >
                    ✓
                  </span>
                ) : (
                  <span
                    className="font-hand text-xs font-bold shrink-0"
                    style={{
                      color: filled > 0 ? theme.sage : theme.inkMuted,
                    }}
                  >
                    {filled}/8
                  </span>
                )}
              </div>

              {/* Editable Pillar Title */}
              <input
                type="text"
                value={pillar.title}
                onChange={(event) =>
                  onPillarTitleChange(slot, event.target.value)
                }
                placeholder={t.center.pillarPlaceholder(slot + 1)}
                aria-label={t.center.pillarAria(slot + 1)}
                maxLength={40}
                className="w-full bg-transparent text-center font-hand text-sm sm:text-base font-bold leading-tight my-1 focus:outline-none focus:underline"
                style={{
                  color: theme.ink,
                }}
              />

              {/* Zoom CTA */}
              <button
                type="button"
                onClick={() => onSelectPillar(slot)}
                aria-label={t.center.openHabitsAria(slot + 1)}
                className="w-full sketch-pill py-0.5 px-2 text-[11px] font-bold transition-transform cursor-pointer hover:-translate-y-0.5"
                style={{
                  backgroundColor: isComplete
                    ? theme.gold
                    : isAwake
                      ? theme.cardBg
                      : 'transparent',
                  color:
                    isComplete && theme.isDark
                      ? '#1E2226'
                      : isComplete
                        ? '#1F2421'
                        : isAwake
                          ? theme.ink
                          : theme.inkMuted,
                  borderColor: isComplete
                    ? theme.border
                    : isAwake
                      ? theme.border
                      : theme.dashedBorder,
                }}
              >
                {isComplete
                  ? t.center.btnEditComplete
                  : filled > 0
                    ? t.center.btnContinue
                    : t.center.btnWakeUp}
              </button>
            </div>
          );
        })}
      </div>
    </SketchCard>
  );
}
