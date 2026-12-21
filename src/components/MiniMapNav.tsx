import type { JSX } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { CATEGORY_BY_ID } from '../shared/catalog';
import { countBlockFilled, countTotalHabits } from '../shared/chartState';
import type { ThemeSpec } from '../shared/themes';
import type { MandalaChartState } from '../shared/types';

export type ActiveBlockId = 'center' | number;

export interface MiniMapNavProps {
  state: MandalaChartState;
  theme: ThemeSpec;
  activeBlock: ActiveBlockId;
  onSelectBlock: (block: ActiveBlockId) => void;
  className?: string;
}

const MINI_GRID_ORDER: ReadonlyArray<ActiveBlockId> = [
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

export function MiniMapNav({
  state,
  theme,
  activeBlock,
  onSelectBlock,
  className = '',
}: MiniMapNavProps): JSX.Element {
  const { t, getCategoryShortLabel } = useI18n();
  const totalHabits = countTotalHabits(state);

  return (
    <nav
      aria-label={t.minimap.navAria}
      className={`sketch-border p-2.5 ${className}`.trim()}
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.border,
      }}
    >
      <div className="flex items-center justify-between gap-2 mb-2 px-0.5">
        <span
          className="font-hand text-sm font-bold"
          style={{ color: theme.ink }}
        >
          {t.minimap.heading}
        </span>
        <span
          className="text-[11px] font-bold"
          style={{ color: theme.inkMuted }}
        >
          {t.minimap.habitsCount(totalHabits)}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {MINI_GRID_ORDER.map((slot) => {
          const isSelected = activeBlock === slot;

          if (slot === 'center') {
            return (
              <button
                key="center"
                type="button"
                aria-pressed={isSelected}
                aria-label={t.minimap.centerAria}
                onClick={() => onSelectBlock('center')}
                className="sketch-border px-1.5 py-1.5 text-center transition-transform cursor-pointer hover:-translate-y-0.5"
                style={{
                  backgroundColor: theme.centerCellBg,
                  color: theme.ink,
                  borderColor: isSelected ? theme.accent : theme.border,
                  boxShadow: isSelected
                    ? `0 0 0 2px ${theme.accent}`
                    : undefined,
                }}
              >
                <div
                  className="font-hand text-sm font-bold leading-tight"
                  style={{ color: theme.accent }}
                >
                  {state.yearLabel || '2027'}
                </div>
                <div
                  className="text-[10px] font-bold leading-tight"
                  style={{ color: theme.inkMuted }}
                >
                  {t.minimap.centerLabel}
                </div>
              </button>
            );
          }

          const pillar = state.pillars[slot];
          const filled = countBlockFilled(pillar);
          const isComplete = filled === 8;
          const isAwake = filled > 0 || pillar.title.trim().length > 0;
          const categorySpec = CATEGORY_BY_ID.get(pillar.categoryId);
          const shortTitle =
            pillar.title.trim() ||
            (pillar.categoryId !== 'other' && categorySpec
              ? getCategoryShortLabel(categorySpec.id)
              : t.minimap.pillarFallback(slot + 1));

          return (
            <button
              key={slot}
              type="button"
              aria-pressed={isSelected}
              aria-label={t.minimap.pillarAria(slot + 1, shortTitle, filled)}
              onClick={() => onSelectBlock(slot)}
              className={`${
                isAwake ? 'sketch-border' : 'sketch-dashed'
              } relative px-1.5 py-1.5 text-center transition-transform cursor-pointer hover:-translate-y-0.5`}
              style={{
                backgroundColor: isAwake
                  ? theme.blockTints[slot]
                  : theme.paperBg,
                color: isAwake ? theme.ink : theme.inkMuted,
                borderColor: isSelected
                  ? theme.accent
                  : isComplete
                    ? theme.gold
                    : isAwake
                      ? theme.border
                      : theme.dashedBorder,
                boxShadow: isSelected
                  ? `0 0 0 2px ${theme.accent}`
                  : undefined,
              }}
            >
              <div className="truncate text-[11px] font-bold leading-tight">
                {shortTitle}
              </div>
              <div
                className="font-hand text-xs font-bold leading-tight flex items-center justify-center gap-0.5"
                style={{
                  color: isComplete
                    ? theme.accent
                    : isAwake
                      ? theme.sage
                      : theme.inkMuted,
                }}
              >
                <span>{filled}/8</span>
                {isComplete ? <span aria-hidden="true">✓</span> : null}
              </div>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
