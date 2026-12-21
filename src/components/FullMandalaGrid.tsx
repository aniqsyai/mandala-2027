import type { JSX } from 'react';
import { CATEGORY_BY_ID } from '../shared/catalog';
import { countBlockFilled } from '../shared/chartState';
import type { ThemeSpec } from '../shared/themes';
import type { MandalaChartState } from '../shared/types';

export interface FullMandalaGridProps {
  state: MandalaChartState;
  theme: ThemeSpec;
  onSubtitleChange: (subtitle: string) => void;
  onPillarTitleChange: (pillarIndex: number, title: string) => void;
  onHabitChange: (pillarIndex: number, habitIndex: number, text: string) => void;
  onZoomPillar: (pillarIndex: number) => void;
}

const GRID_ORDER: ReadonlyArray<number | 'center'> = [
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

export function FullMandalaGrid({
  state,
  theme,
  onSubtitleChange,
  onPillarTitleChange,
  onHabitChange,
  onZoomPillar,
}: FullMandalaGridProps): JSX.Element {
  return (
    <div className="w-full overflow-x-auto pb-2">
      <div
        className="min-w-[820px] grid grid-cols-3 gap-2.5 sm:gap-3"
        role="region"
        aria-label="Full 9 by 9 Mandala Chart"
      >
        {GRID_ORDER.map((blockSlot) => {
          // Center 3x3 Core Block (2027 + 8 mirrored pillar titles)
          if (blockSlot === 'center') {
            return (
              <div
                key="core-block"
                className="sketch-border-double sketch-shadow p-2 flex flex-col justify-between"
                style={{
                  backgroundColor: theme.centerBg,
                  borderColor: theme.border,
                  color: theme.ink,
                }}
              >
                <div className="flex items-center justify-between px-1 mb-1.5">
                  <span
                    className="font-hand text-xs font-bold tracking-wide uppercase"
                    style={{ color: theme.accent }}
                  >
                    ★ 2027 Core Block
                  </span>
                  <span
                    className="text-[10px] font-bold"
                    style={{ color: theme.inkMuted }}
                  >
                    Live-synced
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 flex-1">
                  {GRID_ORDER.map((cellSlot) => {
                    if (cellSlot === 'center') {
                      return (
                        <div
                          key="core-2027"
                          className="sketch-border-strong p-1.5 flex flex-col items-center justify-center text-center min-h-[76px]"
                          style={{
                            backgroundColor: theme.centerCellBg,
                            borderColor: theme.accent,
                          }}
                        >
                          <span
                            className="font-hand text-2xl font-bold leading-none"
                            style={{ color: theme.accent }}
                          >
                            {state.yearLabel || '2027'}
                          </span>
                          <input
                            type="text"
                            value={state.subtitle}
                            onChange={(event) =>
                              onSubtitleChange(event.target.value)
                            }
                            placeholder="Year of Focus"
                            aria-label="2027 private subtitle"
                            maxLength={42}
                            className="w-full mt-1 bg-transparent text-center text-[11px] font-semibold focus:outline-none border-b border-dashed"
                            style={{
                              color: theme.ink,
                              borderColor: theme.dashedBorder,
                            }}
                          />
                        </div>
                      );
                    }

                    const pillar = state.pillars[cellSlot];
                    const filled = countBlockFilled(pillar);
                    const isComplete = filled === 8;
                    const isAwake =
                      filled > 0 || pillar.title.trim().length > 0;

                    return (
                      <div
                        key={`core-pillar-${cellSlot}`}
                        className={`${
                          isComplete
                            ? 'sketch-border-strong'
                            : isAwake
                              ? 'sketch-border'
                              : 'sketch-dashed'
                        } relative p-1.5 flex flex-col justify-between min-h-[76px]`}
                        style={{
                          backgroundColor: isAwake
                            ? theme.blockTints[cellSlot]
                            : theme.paperBg,
                          borderColor: isComplete
                            ? theme.sage
                            : isAwake
                              ? theme.border
                              : theme.dashedBorder,
                        }}
                      >
                        <div className="flex items-center justify-between gap-0.5">
                          <span
                            className="text-[10px] font-bold leading-none"
                            style={{ color: theme.inkMuted }}
                          >
                            #{cellSlot + 1}
                          </span>
                          {isComplete ? (
                            <span
                              data-testid={`pillar-seal-${cellSlot}`}
                              aria-label={`Pillar ${cellSlot + 1} complete, 8 of 8 habits`}
                              title="8/8 Unlocked!"
                              className="font-hand inline-flex items-center justify-center w-4 h-4 rounded-full text-[10px] font-bold leading-none"
                              style={{
                                backgroundColor: theme.accent,
                                color: theme.isDark ? '#1E2226' : '#FFFFFF',
                              }}
                            >
                              ✓
                            </span>
                          ) : (
                            <span
                              className="text-[10px] font-bold leading-none"
                              style={{
                                color: filled > 0 ? theme.sage : theme.inkMuted,
                              }}
                            >
                              {filled}/8
                            </span>
                          )}
                        </div>

                        <textarea
                          rows={2}
                          value={pillar.title}
                          onChange={(event) =>
                            onPillarTitleChange(
                              cellSlot,
                              event.target.value.replace(/\r?\n/g, ' ')
                            )
                          }
                          placeholder={`Pillar ${cellSlot + 1}`}
                          aria-label={`Center pillar ${cellSlot + 1} title`}
                          maxLength={40}
                          className="w-full resize-none overflow-hidden bg-transparent text-center font-hand text-[13px] font-bold leading-tight focus:outline-none focus:underline"
                          style={{ color: theme.ink }}
                        />

                        <button
                          type="button"
                          onClick={() => onZoomPillar(cellSlot)}
                          aria-label={`Focus pillar ${cellSlot + 1} from core`}
                          className="text-[10px] font-bold text-center opacity-70 hover:opacity-100 cursor-pointer"
                          style={{ color: theme.accent }}
                        >
                          edit ↗
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          }

          // Outer 3x3 Pillar Block (0..7)
          const pillar = state.pillars[blockSlot];
          const filled = countBlockFilled(pillar);
          const isComplete = filled === 8;
          const tint = theme.blockTints[blockSlot];
          const categorySpec = CATEGORY_BY_ID.get(pillar.categoryId);

          return (
            <div
              key={`outer-block-${blockSlot}`}
              className={`${
                isComplete
                  ? 'sketch-border-strong sketch-shadow-gold'
                  : 'sketch-border sketch-shadow-sm'
              } p-2 flex flex-col justify-between transition-shadow`}
              style={{
                backgroundColor: theme.cardBg,
                borderColor: isComplete ? theme.gold : theme.border,
                color: theme.ink,
              }}
            >
              {/* Outer block micro-header with click-to-zoom */}
              <div className="flex items-center justify-between gap-1 px-1 mb-1.5">
                <span
                  className="text-[11px] font-bold truncate"
                  style={{ color: isComplete ? theme.accent : theme.inkMuted }}
                >
                  #{blockSlot + 1}{' '}
                  {pillar.categoryId !== 'other' && categorySpec
                    ? categorySpec.shortLabel
                    : 'Pillar'}
                  {' · '}
                  <span className="font-hand text-xs">
                    {filled}/8{isComplete ? ' ✓' : ''}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onZoomPillar(blockSlot)}
                  aria-label={`Zoom pillar ${blockSlot + 1}`}
                  className="sketch-pill px-2 py-0.5 text-[10px] font-bold cursor-pointer transition-transform hover:-translate-y-0.5"
                  style={{
                    backgroundColor: isComplete ? theme.gold : theme.paperBg,
                    color:
                      isComplete && theme.isDark
                        ? '#1E2226'
                        : isComplete
                          ? '#1F2421'
                          : theme.ink,
                    borderColor: theme.border,
                  }}
                >
                  Zoom ↗
                </button>
              </div>

              {/* 3x3 cells of this outer pillar block */}
              <div className="grid grid-cols-3 gap-1.5 flex-1">
                {GRID_ORDER.map((cellSlot) => {
                  if (cellSlot === 'center') {
                    const hasTitle = pillar.title.trim().length > 0;
                    return (
                      <div
                        key={`outer-center-${blockSlot}`}
                        className={`${
                          hasTitle || filled > 0
                            ? 'sketch-border'
                            : 'sketch-dashed'
                        } p-1.5 flex items-center justify-center min-h-[76px]`}
                        style={{
                          backgroundColor: tint,
                          borderColor: isComplete
                            ? theme.sage
                            : hasTitle || filled > 0
                              ? theme.border
                              : theme.dashedBorder,
                        }}
                      >
                        <textarea
                          rows={2}
                          value={pillar.title}
                          onChange={(event) =>
                            onPillarTitleChange(
                              blockSlot,
                              event.target.value.replace(/\r?\n/g, ' ')
                            )
                          }
                          placeholder={`Pillar ${blockSlot + 1}`}
                          aria-label={`Outer block ${blockSlot + 1} center title`}
                          maxLength={40}
                          className="w-full resize-none overflow-hidden bg-transparent text-center font-hand text-[13px] font-bold leading-tight focus:outline-none focus:underline"
                          style={{ color: theme.ink }}
                        />
                      </div>
                    );
                  }

                  const habit = pillar.habits[cellSlot];
                  const isAwake = habit.text.trim().length > 0;

                  return (
                    <div
                      key={`outer-${blockSlot}-habit-${cellSlot}`}
                      className={`${
                        isAwake ? 'sketch-border' : 'sketch-dashed'
                      } p-1 flex items-center min-h-[76px] transition-colors`}
                      style={{
                        backgroundColor: isAwake ? tint : theme.paperBg,
                        borderColor: isAwake
                          ? theme.border
                          : theme.dashedBorder,
                      }}
                    >
                      <textarea
                        rows={3}
                        value={habit.text}
                        onChange={(event) =>
                          onHabitChange(blockSlot, cellSlot, event.target.value)
                        }
                        placeholder="· · ·"
                        aria-label={`Outer block ${blockSlot + 1} habit ${cellSlot + 1}`}
                        maxLength={72}
                        className="w-full h-full resize-none bg-transparent text-center text-[11px] font-semibold leading-tight focus:outline-none"
                        style={{ color: theme.ink }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
