import { useEffect, useState, type JSX } from 'react';
import { useI18n } from '../i18n/I18nContext';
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
  const { t, getCategoryLabel, getPresetLabel } = useI18n();
  const filledCount = countBlockFilled(pillar);
  const isComplete = filledCount === 8;
  const tint = theme.blockTints[pillarIndex];
  const categorySpec =
    CATEGORY_BY_ID.get(pillar.categoryId) ??
    PILLAR_CATEGORIES[PILLAR_CATEGORIES.length - 1];

  const isUnsetEmptyPillar =
    pillar.categoryId === 'other' && filledCount === 0 && pillar.title.trim() === '';
  const [topicPickerOpen, setTopicPickerOpen] = useState(false);

  // Reset manual topic picker toggle when switching pillars
  useEffect(() => {
    setTopicPickerOpen(false);
  }, [pillarIndex]);

  const showTopicPicker = topicPickerOpen || isUnsetEmptyPillar;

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

  const handlePickCategory = (catId: CategoryId) => {
    onSelectCategory(pillarIndex, catId);
    setTopicPickerOpen(false);
  };

  return (
    <div className="space-y-4">
      <SketchCard
        theme={theme}
        variant={isComplete ? 'celebrate' : 'strong'}
        tint={isComplete ? theme.centerBg : theme.cardBg}
        className="p-4 sm:p-6 space-y-5"
      >
        {/* Clean Navigation Row */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToCenter}
            className="text-xs sm:text-sm font-bold underline-offset-4 hover:underline cursor-pointer"
            style={{ color: theme.ink }}
          >
            {t.focused.backTo2027}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigatePillar(prevIndex)}
              aria-label={t.focused.prevAria(prevIndex + 1)}
              className="px-2 py-1 text-xs font-bold rounded hover:underline underline-offset-4 cursor-pointer"
              style={{ color: theme.inkMuted }}
            >
              {t.focused.prev}
            </button>
            <span
              className="font-hand text-sm font-bold tabular-nums"
              style={{ color: theme.ink }}
            >
              {t.focused.blockOf8(pillarIndex + 1)}
            </span>
            <button
              type="button"
              onClick={() => onNavigatePillar(nextIndex)}
              aria-label={t.focused.nextAria(nextIndex + 1)}
              className="px-2 py-1 text-xs font-bold rounded hover:underline underline-offset-4 cursor-pointer"
              style={{ color: theme.inkMuted }}
            >
              {t.focused.next}
            </button>
          </div>
        </div>

        {/* 8/8 UNLOCKED Celebration Banner with direct Next Area CTA */}
        {isComplete ? (
          <div
            role="status"
            className="sketch-border-strong px-4 py-3 flex flex-wrap items-center justify-between gap-3 animate-ink-pop"
            style={{
              backgroundColor: theme.gold,
              color: '#1F2421',
              borderColor: theme.border,
            }}
          >
            <div className="flex items-center gap-2.5 flex-wrap">
              <span
                className="font-hand inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold shrink-0"
                style={{
                  backgroundColor: theme.accent,
                  color: '#FFFFFF',
                }}
              >
                ✓
              </span>
              <span className="font-hand text-lg sm:text-xl font-bold tracking-wide">
                {t.focused.unlockedBanner}
              </span>
              <span className="text-xs sm:text-sm font-bold">
                {t.focused.unlockedDesc}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigatePillar(nextIndex)}
              className="sketch-btn px-3 py-1 text-xs font-bold shrink-0"
              style={{
                backgroundColor: theme.cardBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
            >
              {t.focused.nextAreaBtn}
            </button>
          </div>
        ) : null}

        {/* Stickman + Pillar Title + Compact Topic Toggle + Progress */}
        <div className="flex items-start sm:items-center gap-3.5">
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
              className="w-14 h-14 sm:w-16 sm:h-16"
              title={
                isComplete
                  ? t.focused.celebrateTitle
                  : t.focused.doodleTitle(getCategoryLabel(categorySpec.id))
              }
            />
          </div>

          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2 min-w-0">
                <h2
                  className="font-hand text-2xl sm:text-3xl font-bold leading-tight truncate"
                  style={{ color: theme.ink }}
                >
                  {pillar.title.trim() || t.focused.pillarFallback(pillarIndex + 1)}
                </h2>

                <button
                  type="button"
                  aria-expanded={showTopicPicker}
                  onClick={() => setTopicPickerOpen((open) => !open)}
                  className="sketch-pill px-2.5 py-0.5 text-xs font-bold cursor-pointer transition-colors"
                  style={{
                    backgroundColor: showTopicPicker
                      ? theme.centerBg
                      : theme.paperBg,
                    color: theme.ink,
                    borderColor: showTopicPicker
                      ? theme.accent
                      : theme.dashedBorder,
                  }}
                >
                  {t.focused.topicBtnLabel(getCategoryLabel(categorySpec.id))}{' '}
                  <span aria-hidden="true">{showTopicPicker ? '▴' : '▾'}</span>
                </button>
              </div>

              <span
                data-testid="focused-block-count"
                className="font-hand text-lg font-bold tabular-nums shrink-0"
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
                  ? t.focused.allAwake
                  : t.focused.sleepingLeft(8 - filledCount)
              }
              color={isComplete ? theme.gold : theme.sage}
              height="sm"
            />
          </div>
        </div>

        {/* Collapsible Topic Picker (open by default only for unset empty pillars) */}
        {showTopicPicker ? (
          <div
            className="rounded-xl border border-dashed p-3 space-y-2"
            style={{
              backgroundColor: theme.paperBg,
              borderColor: theme.dashedBorder,
            }}
          >
            <span
              className="text-xs font-bold block"
              style={{ color: theme.inkMuted }}
            >
              {isUnsetEmptyPillar
                ? t.focused.pickTopicPrompt
                : t.focused.categoryLabel}
            </span>
            <div
              role="group"
              aria-label={t.focused.categoryAria}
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
                    onClick={() => handlePickCategory(cat.id)}
                  >
                    {getCategoryLabel(cat.id)}
                  </SketchPill>
                );
              })}
            </div>
          </div>
        ) : null}

        {/* 1-Click Starter Habit Chips RIGHT ABOVE the 3x3 grid for instant discovery */}
        <div
          className="rounded-xl p-3 sm:p-3.5 space-y-2"
          style={{
            backgroundColor: theme.paperBg,
          }}
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span
              className="font-hand text-base sm:text-lg font-bold leading-tight"
              style={{ color: theme.ink }}
            >
              {t.focused.starterHeading(getCategoryLabel(categorySpec.id))}
            </span>
            <span
              className="text-[11px] font-semibold"
              style={{ color: theme.inkMuted }}
            >
              {isComplete
                ? t.focused.starterFullHint
                : t.focused.starterTapHint}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {categorySpec.presets.map((preset) => {
              const displayLabel = getPresetLabel(preset.id);
              const alreadyUsed =
                existingPresetIds.has(preset.id) ||
                existingTexts.has(preset.label.toLowerCase()) ||
                existingTexts.has(displayLabel.toLowerCase());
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
                  <span>{displayLabel}</span>
                </SketchPill>
              );
            })}
          </div>
        </div>

        {/* Zoomed 3x3 Block Grid */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {BLOCK_SLOTS.map((slot) => {
            if (slot === 'center') {
              return (
                <div
                  key="pillar-center"
                  className="sketch-border-strong p-2.5 sm:p-3 flex flex-col items-center justify-center text-center min-h-[108px] sm:min-h-[124px]"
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
                    {t.focused.pillarBadge(pillarIndex + 1)}
                  </span>
                  <input
                    type="text"
                    value={pillar.title}
                    onChange={(event) =>
                      onTitleChange(pillarIndex, event.target.value)
                    }
                    placeholder={t.focused.pillarPlaceholder}
                    aria-label={t.focused.pillarAria(pillarIndex + 1)}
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
                    {t.focused.syncedCore}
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
                } relative p-2 sm:p-2.5 flex flex-col justify-between min-h-[108px] sm:min-h-[124px] transition-all`}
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
                    className="font-hand text-xs font-bold leading-none tabular-nums"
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
                      aria-label={t.focused.clearHabitAria(slot + 1)}
                      title={t.focused.clearTitle}
                      className="text-xs font-bold leading-none px-1 rounded opacity-65 hover:opacity-100 cursor-pointer"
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
                  placeholder={t.focused.habitPlaceholder}
                  aria-label={t.focused.habitAria(pillarIndex + 1, slot + 1)}
                  maxLength={72}
                  className="w-full flex-1 resize-none bg-transparent text-xs sm:text-sm font-semibold leading-snug focus:outline-none"
                  style={{ color: theme.ink }}
                />

                {habit.presetId ? (
                  <span
                    className="text-[10px] font-bold leading-none mt-1"
                    style={{ color: theme.inkMuted }}
                  >
                    {t.focused.starterTag}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </SketchCard>
    </div>
  );
}
