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
  onOpenQuickPick?: () => void;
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
  onOpenQuickPick,
}: CenterBlockProps): JSX.Element {
  const { t, getCategoryShortLabel } = useI18n();

  const hasEmptySlot = state.pillars.some(
    (pillar) =>
      pillar.title.trim().length === 0 &&
      pillar.categoryId === 'other' &&
      countBlockFilled(pillar) === 0
  );

  return (
    <SketchCard
      theme={theme}
      variant="strong"
      tint={theme.centerBg}
      className="p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="space-y-0.5">
          <h2
            className="font-hand text-2xl sm:text-3xl font-bold leading-tight"
            style={{ color: theme.ink }}
          >
            {t.center.heading}
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: theme.inkMuted }}>
            {t.center.sub}
          </p>
        </div>

        {onOpenQuickPick && hasEmptySlot ? (
          <button
            type="button"
            onClick={onOpenQuickPick}
            className="sketch-btn px-3 py-1.5 text-xs font-bold shrink-0"
            style={{
              backgroundColor: theme.cardBg,
              color: theme.ink,
              borderColor: theme.border,
            }}
          >
            {t.center.pickAreasBtn}
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
        {CENTER_SLOTS.map((slot) => {
          if (slot === 'center') {
            return (
              <div
                key="center-2027"
                className="sketch-border-strong p-3 sm:p-4 flex flex-col items-center justify-center text-center min-h-[124px] sm:min-h-[146px]"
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
                  className="w-8 h-0.5 my-2 rounded-full"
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
                  className="mt-1.5 text-[10px] font-semibold"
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
              } relative p-2.5 sm:p-3 flex flex-col justify-between min-h-[124px] sm:min-h-[146px] transition-all`}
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
              {/* Top micro-row: Stickman badge + X/8 or Checkmark Seal */}
              <div className="flex items-center justify-between gap-1">
                <div className="flex items-center gap-1 min-w-0">
                  {isAwake ? (
                    <StickmanArt
                      kind={isComplete ? 'celebrate' : pillar.categoryId}
                      accent={theme.accent}
                      gold={theme.gold}
                      className="w-6 h-6 shrink-0"
                    />
                  ) : (
                    <span
                      className="font-hand text-xs font-bold tabular-nums"
                      style={{ color: theme.inkMuted }}
                    >
                      #{slot + 1}
                    </span>
                  )}
                  {isAwake && categorySpec && pillar.categoryId !== 'other' ? (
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
                    className="font-hand text-xs font-bold shrink-0 tabular-nums"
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
                className="w-full bg-transparent text-center font-hand text-sm sm:text-lg font-bold leading-tight my-1.5 focus:outline-none focus:underline"
                style={{
                  color: theme.ink,
                }}
              />

              {/* Clear, Plain Action Button */}
              <button
                type="button"
                onClick={() => onSelectPillar(slot)}
                aria-label={t.center.openHabitsAria(slot + 1)}
                className="w-full sketch-pill py-1 px-2 text-[11px] sm:text-xs font-bold transition-transform cursor-pointer hover:-translate-y-0.5"
                style={{
                  backgroundColor: isComplete
                    ? theme.gold
                    : isAwake
                      ? theme.cardBg
                      : theme.cardBg,
                  color: isComplete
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
