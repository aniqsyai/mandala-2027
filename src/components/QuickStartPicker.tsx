import { useState, type JSX } from 'react';
import { useI18n } from '../i18n/I18nContext';
import { PILLAR_CATEGORIES } from '../shared/catalog';
import type { ThemeSpec } from '../shared/themes';
import type { CategoryId } from '../shared/types';
import { StickmanArt } from './stickmen/StickmanArt';
import { SketchCard } from './ui/SketchFrame';

export interface QuickStartPickerProps {
  theme: ThemeSpec;
  maxSelectable?: number;
  isAddingMore?: boolean;
  existingCategories?: ReadonlySet<CategoryId>;
  onComplete: (selected: CategoryId[]) => void;
  onSkipBlank: () => void;
  onLoadExample?: () => void;
}

const PICKABLE_CATEGORIES = PILLAR_CATEGORIES.filter((cat) => cat.id !== 'other');

export function QuickStartPicker({
  theme,
  maxSelectable = 8,
  isAddingMore = false,
  existingCategories,
  onComplete,
  onSkipBlank,
  onLoadExample,
}: QuickStartPickerProps): JSX.Element {
  const { t, getCategoryLabel } = useI18n();
  const [selected, setSelected] = useState<CategoryId[]>([]);

  const toggleCategory = (id: CategoryId) => {
    setSelected((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= maxSelectable) {
        return prev;
      }
      return [...prev, id];
    });
  };

  const accentTextColor = theme.isDark ? '#1E2226' : '#FFFFFF';
  const remaining = Math.max(0, maxSelectable - selected.length);

  return (
    <div className="mx-auto max-w-3xl">
      <SketchCard
        theme={theme}
        variant="strong"
        tint={theme.cardBg}
        className="p-5 sm:p-8 space-y-6"
      >
        <div className="space-y-2 text-center max-w-xl mx-auto">
          <h1
            className="font-hand text-3xl sm:text-4xl font-bold leading-tight"
            style={{ color: theme.ink }}
          >
            {isAddingMore ? t.quickStart.addMoreHeading : t.quickStart.heading}
          </h1>
          <p
            className="text-sm sm:text-base leading-relaxed"
            style={{ color: theme.inkMuted }}
          >
            {isAddingMore
              ? t.quickStart.addMoreSub(maxSelectable)
              : t.quickStart.sub}
          </p>
        </div>

        <div
          role="group"
          aria-label={t.quickStart.gridAria}
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3"
        >
          {PICKABLE_CATEGORIES.map((category) => {
            const selectedIdx = selected.indexOf(category.id);
            const isSelected = selectedIdx !== -1;
            const alreadyInChart = Boolean(existingCategories?.has(category.id));
            const isDisabled =
              alreadyInChart || (!isSelected && selected.length >= maxSelectable);

            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                disabled={isDisabled}
                onClick={() => toggleCategory(category.id)}
                className={`${
                  isSelected ? 'sketch-border-strong' : 'sketch-border'
                } relative p-3 flex flex-col items-center justify-center gap-2 text-center transition-all cursor-pointer hover:-translate-y-0.5 disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:translate-y-0`}
                style={{
                  backgroundColor: isSelected
                    ? theme.centerBg
                    : alreadyInChart
                      ? theme.paperBg
                      : theme.cardBg,
                  borderColor: isSelected ? theme.accent : theme.border,
                  color: theme.ink,
                }}
              >
                {isSelected ? (
                  <span
                    className="font-hand absolute top-1.5 right-1.5 inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold tabular-nums"
                    style={{
                      backgroundColor: theme.accent,
                      color: accentTextColor,
                    }}
                  >
                    {selectedIdx + 1}
                  </span>
                ) : alreadyInChart ? (
                  <span
                    className="absolute top-1.5 right-2 text-[10px] font-bold"
                    style={{ color: theme.sage }}
                  >
                    ✓
                  </span>
                ) : null}

                <StickmanArt
                  kind={category.id}
                  accent={theme.accent}
                  gold={theme.gold}
                  className="w-10 h-10 sm:w-11 sm:h-11 shrink-0"
                />
                <span className="font-hand text-sm sm:text-base font-bold leading-tight">
                  {getCategoryLabel(category.id)}
                </span>
              </button>
            );
          })}
        </div>

        <div
          className="pt-4 border-t border-dashed flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{ borderColor: theme.dashedBorder }}
        >
          <div className="text-xs sm:text-sm font-semibold tabular-nums" style={{ color: theme.inkMuted }}>
            {selected.length === 0
              ? t.quickStart.countZero(maxSelectable)
              : t.quickStart.countPicked(selected.length, maxSelectable, remaining)}
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:justify-end">
            <button
              type="button"
              onClick={onSkipBlank}
              className="px-3 py-2 text-xs sm:text-sm font-bold underline-offset-4 hover:underline cursor-pointer"
              style={{ color: theme.inkMuted }}
            >
              {isAddingMore ? t.quickStart.cancelAddMore : t.quickStart.skipBlank}
            </button>

            {onLoadExample && !isAddingMore ? (
              <button
                type="button"
                onClick={onLoadExample}
                className="sketch-btn px-3.5 py-2 text-xs sm:text-sm font-bold"
                style={{
                  backgroundColor: theme.paperBg,
                  color: theme.ink,
                  borderColor: theme.border,
                }}
              >
                {t.quickStart.useExample}
              </button>
            ) : null}

            <button
              type="button"
              disabled={selected.length === 0}
              onClick={() => onComplete(selected)}
              className="sketch-btn px-5 py-2.5 text-sm font-bold"
              style={{
                backgroundColor: theme.accent,
                color: accentTextColor,
                borderColor: theme.border,
              }}
            >
              {isAddingMore
                ? t.quickStart.addSelectedCta(selected.length)
                : t.quickStart.startCta}
            </button>
          </div>
        </div>
      </SketchCard>
    </div>
  );
}
