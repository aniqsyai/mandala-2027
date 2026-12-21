import type { JSX } from 'react';
import { CATEGORY_BY_ID, PILLAR_CATEGORIES } from '../shared/catalog';
import { countBlockFilled } from '../shared/chartState';
import type { ThemeSpec } from '../shared/themes';
import type { CategoryId, PillarBlock } from '../shared/types';
import { StickmanArt } from './stickmen/StickmanArt';
import { SketchCard, SketchPill, SketchProgressBar } from './ui/SketchFrame';

export interface FocusedBlockEditorProps {
  pillarIndex: number;
  pillar: PillarBlock;
  theme: ThemeSpec;
  onTitleChange: (pillarIndex: number, title: string) => void;
  onSelectCategory: (pillarIndex: number, categoryId: CategoryId) => void;
  onHabitChange: (pillarIndex: number, habitIndex: number, text: string) => void;
  onApplyPreset: (pillarIndex: number, presetId: string) => void;
  onBackToCenter: () => void;
  onNavigatePillar: (nextIndex: number) => void;
}

const BLOCK_SLOTS: ReadonlyArray<number | 'center'> = [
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

export function FocusedBlockEditor({
  pillarIndex,
  pillar,
  theme,
  onTitleChange,
  onSelectCategory,
  onHabitChange,
  onApplyPreset,
  onBackToCenter,
  onNavigatePillar,
}: FocusedBlockEditorProps): JSX.Element {
  const filledCount = countBlockFilled(pillar);
  const isComplete = filledCount === 8;
  const tint = theme.blockTints[pillarIndex];
  const categorySpec =
    CATEGORY_BY_ID.get(pillar.categoryId) ?? PILLAR_CATEGORIES[PILLAR_CATEGORIES.length - 1];

  const existingPresetIds = new Set(
    pillar.habits
      .map((habit) => habit.presetId)
      .filter((id): id is string => id !== null)
  );
  const existingTexts = new Set(
    pillar.habits.map((habit) => habit.text.trim().toLowerCase())
  );

  const prevIndex = (pillarIndex + 7) % 8;
  const nextIndex = (pillarIndex + 1) % 8;

  return (
    <div className="space-y-4">
      {/* Top celebration / header card */}
      <SketchCard
        theme={theme}
        variant={isComplete ? 'celebrate' : 'strong'}
        tint={isComplete ? theme.centerBg : theme.cardBg}
        className="p-4 sm:p-5 space-y-4"
      >
        {/* Navigation row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToCenter}
            className="sketch-btn px-3 py-1 text-xs font-bold"
            style={{
              backgroundColor: theme.paperBg,
              color: theme.ink,
              borderColor: theme.border,
            }}
          >
            ← Back to 2027
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onNavigatePillar(prevIndex)}
              aria-label={`Previous pillar (${prevIndex + 1})`}
              className="sketch-btn px-2.5 py-1 text-xs font-bold"
              style={{
                backgroundColor: theme.paperBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
            >
              ← Prev
            </button>
            <span
              className="font-hand text-sm font-bold px-1.5"
              style={{ color: theme.inkMuted }}
            >
              Block {pillarIndex + 1} of 8
            </span>
            <button
              type="button"
              onClick={() => onNavigatePillar(nextIndex)}
              aria-label={`Next pillar (${nextIndex + 1})`}
              className="sketch-btn px-2.5 py-1 text-xs font-bold"
              style={{
                backgroundColor: theme.paperBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
            >
              Next →
            </button>
          </div>
        </div>

        {/* 8/8 UNLOCKED! Warm Gold Celebration Banner */}
        {isComplete ? (
          <div
            role="status"
            className="sketch-border-strong px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 animate-ink-pop"
            style={{
              backgroundColor: theme.gold,
              color: '#1F2421',
              borderColor: theme.border,
            }}
          >
            <div className="flex items-center gap-2">
              <span
                className="font-hand inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold"
                style={{
                  backgroundColor: theme.accent,
                  color: '#FFFFFF',
                }}
              >
                ✓
              </span>
              <span className="font-hand text-lg sm:text-xl font-bold tracking-wide">
                8/8 UNLOCKED!
              </span>
              <span className="text-xs sm:text-sm font-bold">
                Vermilion seal stamped on your 2027 core.
              </span>
            </div>
          </div>
        ) : null}

        {/* Stickman mascot + progress bar */}
        <div className="flex items-center gap-3.5">
          <div
            className="sketch-border p-1.5 shrink-0"
            style={{
              backgroundColor: tint,
              borderColor: isComplete ? theme.gold : theme.border,
            }}
          >
            <StickmanArt
              kind={isComplete ? 'celebrate' : pillar.categoryId}
              accent={theme.accent}
              gold={theme.gold}
              className="w-16 h-16 sm:w-20 sm:h-20"
              title={
                isComplete
                  ? 'Stickman celebrating 8 of 8 habits unlocked'
                  : `${categorySpec.label} stickman doodle`
              }
            />
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2
                className="font-hand text-2xl sm:text-3xl font-bold leading-tight truncate"
                style={{ color: theme.ink }}
              >
                {pillar.title.trim() || `Pillar ${pillarIndex + 1}`}
              </h2>
              <span
                data-testid="focused-block-count"
                className="font-hand text-lg font-bold"
                style={{
                  color: isComplete ? theme.accent : theme.sage,
                }}
              >
                {filledCount}/8
              </span>
            </div>

            <SketchProgressBar
              theme={theme}
              value={filledCount}
              max={8}
              label={
                isComplete
                  ? 'All 8 habits awake!'
                  : `${8 - filledCount} sleeping ${8 - filledCount === 1 ? 'box' : 'boxes'} left to wake up`
              }
              color={isComplete ? theme.gold : theme.sage}
              height="md"
            />
          </div>
        </div>

        {/* Quick Category Tag Picker (12 categories) */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-xs font-bold uppercase tracking-wide"
              style={{ color: theme.inkMuted }}
            >
              Category tag (for stickman &amp; starter ideas)
            </span>
          </div>
          <div
            role="group"
            aria-label="Pillar category tags"
            className="flex flex-wrap gap-1.5"
          >
            {PILLAR_CATEGORIES.map((cat) => {
              const active = pillar.categoryId === cat.id;
              return (
                <SketchPill
                  key={cat.id}
                  theme={theme}
                  active={active}
                  tone={active ? 'accent' : 'default'}
                  onClick={() => onSelectCategory(pillarIndex, cat.id)}
                >
                  {cat.label}
                </SketchPill>
              );
            })}
          </div>
        </div>

        {/* Zoomed 3x3 Block Grid */}
        <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-1">
          {BLOCK_SLOTS.map((slot) => {
            if (slot === 'center') {
              return (
                <div
                  key="pillar-center"
                  className="sketch-border-strong p-2.5 sm:p-3 flex flex-col items-center justify-center text-center min-h-[104px] sm:min-h-[120px]"
                  style={{
                    backgroundColor: tint,
                    borderColor: isComplete ? theme.gold : theme.accent,
                    color: theme.ink,
                  }}
                >
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider mb-1"
                    style={{ color: theme.accent }}
                  >
                    Pillar #{pillarIndex + 1}
                  </span>
                  <input
                    type="text"
                    value={pillar.title}
                    onChange={(event) =>
                      onTitleChange(pillarIndex, event.target.value)
                    }
                    placeholder="Name this pillar..."
                    aria-label={`Pillar ${pillarIndex + 1} title`}
                    maxLength={40}
                    className="w-full bg-transparent text-center font-hand text-base sm:text-xl font-bold leading-snug focus:outline-none border-b border-dashed pb-0.5"
                    style={{
                      color: theme.ink,
                      borderColor: theme.border,
                    }}
                  />
                  <span
                    className="mt-1 text-[10px] font-semibold"
                    style={{ color: theme.inkMuted }}
                  >
                    synced with 2027 core
                  </span>
                </div>
              );
            }

            const habit = pillar.habits[slot];
            const isAwake = habit.text.trim().length > 0;

            return (
              <div
                key={slot}
                data-testid={`habit-slot-${slot}`}
                className={`${
                  isAwake
                    ? 'sketch-border sketch-shadow-sm animate-ink-pop'
                    : 'sketch-dashed'
                } relative p-2 sm:p-2.5 flex flex-col justify-between min-h-[104px] sm:min-h-[120px] transition-all`}
                style={{
                  backgroundColor: isAwake ? tint : theme.paperBg,
                  borderColor: isAwake
                    ? isComplete
                      ? theme.sage
                      : theme.border
                    : theme.dashedBorder,
                  color: theme.ink,
                }}
              >
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span
                    className="font-hand text-xs font-bold leading-none"
                    style={{
                      color: isAwake ? theme.sage : theme.inkMuted,
                    }}
                  >
                    {isAwake ? `✓ #${slot + 1}` : `#${slot + 1}`}
                  </span>
                  {isAwake ? (
                    <button
                      type="button"
                      onClick={() => onHabitChange(pillarIndex, slot, '')}
                      aria-label={`Clear habit ${slot + 1}`}
                      title="Clear cell"
                      className="text-xs font-bold leading-none px-1 rounded opacity-60 hover:opacity-100 cursor-pointer"
                      style={{ color: theme.inkMuted }}
                    >
                      ×
                    </button>
                  ) : null}
                </div>

                <textarea
                  rows={2}
                  value={habit.text}
                  onChange={(event) =>
                    onHabitChange(pillarIndex, slot, event.target.value)
                  }
                  placeholder="Write a tiny habit..."
                  aria-label={`Pillar ${pillarIndex + 1} habit ${slot + 1}`}
                  maxLength={72}
                  className="w-full flex-1 resize-none bg-transparent text-xs sm:text-sm font-semibold leading-snug focus:outline-none"
                  style={{ color: theme.ink }}
                />

                {habit.presetId ? (
                  <span
                    className="text-[10px] font-bold leading-none mt-1"
                    style={{ color: theme.inkMuted }}
                  >
                    starter tag
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>

        {/* Clickable Starter Habit Chips */}
        <div
          className="sketch-dashed p-3 sm:p-3.5 space-y-2"
          style={{
            backgroundColor: theme.paperBg,
            borderColor: theme.dashedBorder,
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              className="font-hand text-base font-bold"
              style={{ color: theme.ink }}
            >
              1-click starter ideas for {categorySpec.label}
            </span>
            <span
              className="text-[11px] font-semibold"
              style={{ color: theme.inkMuted }}
            >
              {isComplete
                ? 'Block full (8/8) — edit any box above'
                : 'Tap a chip to fill the next empty box'}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categorySpec.presets.map((preset) => {
              const alreadyUsed =
                existingPresetIds.has(preset.id) ||
                existingTexts.has(preset.label.toLowerCase());
              const disabled = alreadyUsed || isComplete;

              return (
                <SketchPill
                  key={preset.id}
                  theme={theme}
                  tone={alreadyUsed ? 'sage' : 'default'}
                  active={alreadyUsed}
                  disabled={disabled}
                  onClick={() => onApplyPreset(pillarIndex, preset.id)}
                >
                  <span>{alreadyUsed ? '✓' : '+'}</span>
                  <span>{preset.label}</span>
                </SketchPill>
              );
            })}
          </div>
        </div>
      </SketchCard>
    </div>
  );
}
