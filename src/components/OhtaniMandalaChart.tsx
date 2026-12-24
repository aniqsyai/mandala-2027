import { useEffect, useState, type JSX } from 'react';
import { useI18n } from '../i18n/I18nContext';
import {
  LUCK_PILLAR_INDEX,
  OHTANI_REAL_CHART,
  type LocalizedText,
  type OhtaniChartLang,
} from '../shared/ohtaniChart';
import type { ThemeSpec } from '../shared/themes';

export interface OhtaniMandalaChartProps {
  theme: ThemeSpec;
  hasDraft?: boolean;
  onLoadInBuilder?: (lang: OhtaniChartLang) => void;
}

type SheetViewMode = 'photo' | 'local' | 'ja';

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

export function OhtaniMandalaChart({
  theme,
  hasDraft = false,
  onLoadInBuilder,
}: OhtaniMandalaChartProps): JSX.Element {
  const { locale, t } = useI18n();
  const chartCopy = t.home.ohtaniChart;

  const [viewMode, setViewMode] = useState<SheetViewMode>('photo');
  const [selectedPillar, setSelectedPillar] = useState<number>(LUCK_PILLAR_INDEX);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);
  const [confirmLoad, setConfirmLoad] = useState<boolean>(false);

  // When viewing the photo, loading into Builder uses the active app locale (EN / BM)
  const currentLang: OhtaniChartLang = viewMode === 'ja' ? 'ja' : locale;
  const inspectorLang: OhtaniChartLang = viewMode === 'ja' ? 'ja' : locale;

  useEffect(() => {
    if (!isExpanded) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsExpanded(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isExpanded]);

  const handleRequestLoad = () => {
    if (!onLoadInBuilder) {
      return;
    }
    if (hasDraft) {
      setConfirmLoad(true);
      return;
    }
    setIsExpanded(false);
    onLoadInBuilder(currentLang);
  };

  const handleConfirmLoad = () => {
    setConfirmLoad(false);
    setIsExpanded(false);
    onLoadInBuilder?.(currentLang);
  };

  const pick = (text: LocalizedText, lang: OhtaniChartLang = inspectorLang): string =>
    text[lang];

  const accentText = theme.isDark ? '#1E2226' : '#FFFFFF';
  const activePillar = OHTANI_REAL_CHART.pillars[selectedPillar];

  // Authentic warm paper look for the worksheet frame, adapting cleanly to dark themes
  const sheetBg = theme.isDark ? '#262B2E' : '#FFFDF7';
  const cellBg = theme.isDark ? '#2E3438' : '#FFFFFF';
  const luckTint = theme.isDark ? 'rgba(242, 166, 90, 0.22)' : '#FFF3E4';
  const coreTint = theme.isDark ? 'rgba(242, 166, 90, 0.14)' : '#FBF2E6';

  const renderFullGrid = (large: boolean): JSX.Element => (
    <div
      className={`grid grid-cols-3 ${
        large ? 'gap-1.5 sm:gap-2' : 'gap-1 sm:gap-1.5'
      } w-full`}
      role="region"
      aria-label={chartCopy.fullGridAria}
    >
      {SLOTS.map((blockSlot) => {
        // Center 3x3 block (core goal + 8 pillar titles)
        if (blockSlot === 'center') {
          return (
            <div
              key="ohtani-block-center"
              className="grid grid-cols-3 gap-px border-2 overflow-hidden rounded-[3px]"
              style={{
                borderColor: theme.accent,
                backgroundColor: theme.accent,
              }}
            >
              {SLOTS.map((cellSlot) => {
                if (cellSlot === 'center') {
                  return (
                    <div
                      key="ohtani-core-goal"
                      className={`flex flex-col items-center justify-center text-center p-0.5 sm:p-1 ${
                        large ? 'min-h-[54px] sm:min-h-[68px]' : 'min-h-[34px] sm:min-h-[48px]'
                      }`}
                      style={{
                        backgroundColor: theme.accent,
                        color: accentText,
                      }}
                    >
                      <span
                        className={`font-bold leading-[1.08] ${
                          large
                            ? 'text-[9px] sm:text-xs font-hand'
                            : 'text-[6.5px] sm:text-[9.5px] font-hand'
                        }`}
                      >
                        {pick(OHTANI_REAL_CHART.centerGoal)}
                      </span>
                      {viewMode === 'local' ? (
                        <span
                          className={`opacity-90 leading-none mt-0.5 ${
                            large ? 'text-[7px] sm:text-[9px]' : 'hidden sm:inline text-[7px]'
                          }`}
                        >
                          {OHTANI_REAL_CHART.centerGoal.ja}
                        </span>
                      ) : null}
                    </div>
                  );
                }

                const pillar = OHTANI_REAL_CHART.pillars[cellSlot];
                const isSelected = selectedPillar === cellSlot;
                const isLuck = Boolean(pillar.isLuck);

                return (
                  <button
                    key={`ohtani-core-p-${pillar.id}`}
                    type="button"
                    onClick={() => setSelectedPillar(cellSlot)}
                    aria-pressed={isSelected}
                    className={`flex flex-col items-center justify-center text-center p-0.5 transition-colors cursor-pointer ${
                      large ? 'min-h-[54px] sm:min-h-[68px]' : 'min-h-[34px] sm:min-h-[48px]'
                    }`}
                    style={{
                      backgroundColor: isSelected
                        ? theme.gold
                        : isLuck
                        ? luckTint
                        : coreTint,
                      color: isSelected ? '#1E2226' : theme.ink,
                    }}
                  >
                    <span
                      className={`font-bold leading-[1.06] break-words ${
                        large
                          ? 'text-[8px] sm:text-[11px] font-hand'
                          : 'text-[5.5px] sm:text-[8.5px] font-hand'
                      }`}
                    >
                      {pick(pillar.title)}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        }

        // Outer 3x3 block for one pillar and its 8 real habits
        const pillar = OHTANI_REAL_CHART.pillars[blockSlot];
        const isSelected = selectedPillar === blockSlot;
        const isLuck = Boolean(pillar.isLuck);

        return (
          <div
            key={`ohtani-block-${pillar.id}`}
            onClick={() => setSelectedPillar(blockSlot)}
            className="grid grid-cols-3 gap-px border-[1.5px] overflow-hidden rounded-[3px] cursor-pointer transition-shadow"
            style={{
              borderColor: isSelected
                ? theme.accent
                : isLuck
                ? theme.gold
                : theme.border,
              backgroundColor: theme.dashedBorder,
              boxShadow: isSelected
                ? `0 0 0 2px ${theme.accent}`
                : undefined,
            }}
          >
            {SLOTS.map((cellSlot) => {
              if (cellSlot === 'center') {
                return (
                  <div
                    key={`ohtani-outer-center-${pillar.id}`}
                    className={`flex flex-col items-center justify-center text-center p-0.5 ${
                      large ? 'min-h-[54px] sm:min-h-[68px]' : 'min-h-[34px] sm:min-h-[48px]'
                    }`}
                    style={{
                      backgroundColor: isLuck
                        ? theme.accent
                        : isSelected
                        ? theme.gold
                        : coreTint,
                      color: isLuck
                        ? accentText
                        : isSelected
                        ? '#1E2226'
                        : theme.ink,
                    }}
                  >
                    <span
                      className={`font-bold leading-[1.06] break-words ${
                        large
                          ? 'text-[8px] sm:text-[11px] font-hand'
                          : 'text-[5.5px] sm:text-[8.5px] font-hand'
                      }`}
                    >
                      {pick(pillar.title)}
                    </span>
                  </div>
                );
              }

              const habit = pillar.habits[cellSlot];
              return (
                <div
                  key={`ohtani-h-${pillar.id}-${cellSlot}`}
                  className={`flex items-center justify-center text-center p-0.5 ${
                    large ? 'min-h-[54px] sm:min-h-[68px]' : 'min-h-[34px] sm:min-h-[48px]'
                  }`}
                  style={{
                    backgroundColor: isLuck ? luckTint : cellBg,
                    color: theme.ink,
                  }}
                >
                  <span
                    className={`leading-[1.06] font-medium break-words ${
                      large
                        ? 'text-[7px] sm:text-[10px]'
                        : 'text-[4.8px] sm:text-[7.2px]'
                    }`}
                  >
                    {pick(habit)}
                  </span>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );

  const renderViewToggle = () => (
    <div
      role="group"
      aria-label={chartCopy.langToggleAria}
      className="sketch-border inline-flex p-0.5 gap-0.5"
      style={{ backgroundColor: theme.paperBg, borderColor: theme.border }}
    >
      <button
        type="button"
        onClick={() => setViewMode('photo')}
        aria-pressed={viewMode === 'photo'}
        className="px-2.5 py-1 text-xs font-bold rounded cursor-pointer transition-colors whitespace-nowrap"
        style={{
          backgroundColor: viewMode === 'photo' ? theme.accent : 'transparent',
          color: viewMode === 'photo' ? accentText : theme.ink,
        }}
      >
        {chartCopy.photoTab}
      </button>
      <button
        type="button"
        onClick={() => setViewMode('local')}
        aria-pressed={viewMode === 'local'}
        className="px-2.5 py-1 text-xs font-bold rounded cursor-pointer transition-colors"
        style={{
          backgroundColor: viewMode === 'local' ? theme.accent : 'transparent',
          color: viewMode === 'local' ? accentText : theme.ink,
        }}
      >
        {locale === 'bm' ? 'BM' : 'EN'}
      </button>
      <button
        type="button"
        onClick={() => setViewMode('ja')}
        aria-pressed={viewMode === 'ja'}
        className="px-2.5 py-1 text-xs font-bold rounded cursor-pointer transition-colors"
        style={{
          backgroundColor: viewMode === 'ja' ? theme.accent : 'transparent',
          color: viewMode === 'ja' ? accentText : theme.ink,
        }}
      >
        日本語
      </button>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Header + View Switcher + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h3
            className="font-hand text-2xl sm:text-3xl font-bold leading-tight"
            style={{ color: theme.ink }}
          >
            {chartCopy.title}
          </h3>
          <p className="text-xs font-semibold" style={{ color: theme.inkMuted }}>
            {chartCopy.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {renderViewToggle()}

          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            className="sketch-btn px-3 py-1.5 text-xs font-bold"
            style={{
              backgroundColor: theme.cardBg,
              color: theme.ink,
              borderColor: theme.border,
            }}
          >
            {chartCopy.expandBtn}
          </button>

          {onLoadInBuilder ? (
            <button
              type="button"
              onClick={handleRequestLoad}
              className="sketch-btn px-3 py-1.5 text-xs font-bold"
              style={{
                backgroundColor: theme.accent,
                color: accentText,
                borderColor: theme.border,
              }}
            >
              {chartCopy.loadBtn}
            </button>
          ) : null}
        </div>
      </div>

      {confirmLoad ? (
        <div
          role="alert"
          className="sketch-border px-4 py-3 flex flex-wrap items-center justify-between gap-2.5"
          style={{
            backgroundColor: theme.centerCellBg,
            borderColor: theme.accent,
            color: theme.ink,
          }}
        >
          <span className="text-xs sm:text-sm font-semibold">
            {chartCopy.confirmReplaceMsg}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmLoad}
              className="sketch-btn px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: theme.accent,
                color: accentText,
                borderColor: theme.border,
              }}
            >
              {chartCopy.confirmReplaceYes}
            </button>
            <button
              type="button"
              onClick={() => setConfirmLoad(false)}
              className="sketch-btn px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: theme.cardBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
            >
              {t.builder.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {/* Worksheet Frame: Original Handwritten Photo OR Clean Translated 9×9 Grid */}
      <figure
        className="sketch-border sketch-shadow relative p-3 sm:p-5 space-y-3"
        style={{
          backgroundColor: sheetBg,
          borderColor: theme.border,
        }}
      >
        {/* Decorative masking tape strips at top corners */}
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -top-2.5 left-8 w-16 h-4 -rotate-3 opacity-75 rounded-xs z-10"
          style={{
            backgroundColor: theme.gold,
            border: `1px solid ${theme.dashedBorder}`,
          }}
        />
        <span
          aria-hidden="true"
          className="hidden sm:block absolute -top-2.5 right-8 w-16 h-4 rotate-3 opacity-75 rounded-xs z-10"
          style={{
            backgroundColor: theme.gold,
            border: `1px solid ${theme.dashedBorder}`,
          }}
        />

        {/* Worksheet top label line */}
        <div
          className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b"
          style={{ borderColor: theme.dashedBorder }}
        >
          <span
            className="font-hand text-base sm:text-lg font-bold"
            style={{ color: theme.ink }}
          >
            {pick(OHTANI_REAL_CHART.sheetTitle)}{' '}
            <span
              className="text-xs font-sans font-semibold opacity-75"
              style={{ color: theme.inkMuted }}
            >
              ({viewMode === 'ja' ? OHTANI_REAL_CHART.sheetTitle[locale] : OHTANI_REAL_CHART.sheetTitle.ja})
            </span>
          </span>
          <span
            className="text-[11px] font-semibold"
            style={{ color: theme.inkMuted }}
          >
            {pick(OHTANI_REAL_CHART.sheetMeta)}
          </span>
        </div>

        {viewMode === 'photo' ? (
          <button
            type="button"
            onClick={() => setIsExpanded(true)}
            aria-label={chartCopy.expandBtn}
            className="block w-full overflow-hidden rounded-[4px] border cursor-zoom-in transition-opacity hover:opacity-95"
            style={{
              borderColor: theme.dashedBorder,
              backgroundColor: '#FFFFFF',
            }}
          >
            <img
              src="/images/ohtani-mandala-original.jpg"
              alt={chartCopy.photoAlt}
              className="w-full h-auto block mx-auto"
            />
          </button>
        ) : (
          renderFullGrid(false)
        )}

        <figcaption
          className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] leading-relaxed"
          style={{ color: theme.inkMuted }}
        >
          <span>{viewMode === 'photo' ? chartCopy.photoCaption : chartCopy.caption}</span>
          <span className="font-semibold" style={{ color: theme.accent }}>
            {chartCopy.tapHint}
          </span>
        </figcaption>
      </figure>

      {/* Enlarged Inspector for whichever 3×3 block is selected (defaults to "Luck") */}
      <div
        className="sketch-dashed p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: theme.cardBg,
          borderColor: theme.border,
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <span
              className="font-hand text-xl sm:text-2xl font-bold leading-tight"
              style={{ color: activePillar.isLuck ? theme.accent : theme.ink }}
            >
              {pick(activePillar.title)}
            </span>
            <span
              className="text-xs font-semibold"
              style={{ color: theme.inkMuted }}
            >
              ({activePillar.title.ja}) · {chartCopy.inspectorLabel}
            </span>
          </div>

          {/* Quick pillar switcher pills */}
          <div className="flex flex-wrap gap-1.5">
            {OHTANI_REAL_CHART.pillars.map((pillar, idx) => {
              const isSelected = idx === selectedPillar;
              return (
                <button
                  key={`inspector-pill-${pillar.id}`}
                  type="button"
                  onClick={() => setSelectedPillar(idx)}
                  aria-pressed={isSelected}
                  className="px-2 py-0.5 text-[11px] font-bold rounded-full border cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? theme.accent
                      : pillar.isLuck
                      ? luckTint
                      : theme.paperBg,
                    color: isSelected ? accentText : theme.ink,
                    borderColor: isSelected ? theme.accent : theme.dashedBorder,
                  }}
                >
                  {pick(pillar.title)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {SLOTS.map((slot) => {
            if (slot === 'center') {
              return (
                <div
                  key={`inspector-center-${activePillar.id}`}
                  className="sketch-border-strong p-2 flex flex-col items-center justify-center text-center min-h-[62px]"
                  style={{
                    backgroundColor: theme.accent,
                    borderColor: theme.border,
                    color: accentText,
                  }}
                >
                  <span className="font-hand text-sm sm:text-base font-bold leading-tight">
                    {pick(activePillar.title)}
                  </span>
                  <span className="text-[10px] font-bold opacity-90 mt-0.5">
                    {activePillar.title.ja}
                  </span>
                </div>
              );
            }

            const habit = activePillar.habits[slot];
            return (
              <div
                key={`inspector-habit-${activePillar.id}-${slot}`}
                className="sketch-border p-2 flex flex-col items-center justify-center text-center min-h-[62px]"
                style={{
                  backgroundColor: activePillar.isLuck ? luckTint : theme.paperBg,
                  borderColor: theme.border,
                  color: theme.ink,
                }}
              >
                <span className="font-hand text-xs sm:text-sm font-bold leading-tight">
                  {pick(habit)}
                </span>
                {viewMode !== 'ja' ? (
                  <span
                    className="text-[10px] leading-tight mt-0.5 opacity-75"
                    style={{ color: theme.inkMuted }}
                  >
                    {habit.ja}
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal for zooming the photo or reading all 81 squares */}
      {isExpanded ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5"
          style={{ backgroundColor: 'rgba(18, 22, 20, 0.78)' }}
          onClick={() => setIsExpanded(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ohtani-full-sheet-title"
            className="w-full max-w-5xl max-h-[94vh] overflow-y-auto sketch-border-strong sketch-shadow p-3 sm:p-6 space-y-3"
            style={{
              backgroundColor: sheetBg,
              borderColor: theme.border,
            }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4
                  id="ohtani-full-sheet-title"
                  className="font-hand text-xl sm:text-2xl font-bold leading-tight"
                  style={{ color: theme.ink }}
                >
                  {pick(OHTANI_REAL_CHART.sheetTitle)} — {pick(OHTANI_REAL_CHART.centerGoal)}
                </h4>
                <p className="text-xs" style={{ color: theme.inkMuted }}>
                  {pick(OHTANI_REAL_CHART.sheetMeta)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {renderViewToggle()}
                {onLoadInBuilder ? (
                  <button
                    type="button"
                    onClick={handleRequestLoad}
                    className="sketch-btn px-3 py-1.5 text-xs font-bold"
                    style={{
                      backgroundColor: theme.accent,
                      color: accentText,
                      borderColor: theme.border,
                    }}
                  >
                    {chartCopy.loadBtn}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label={chartCopy.closeAria}
                  className="sketch-btn px-3 py-1.5 text-sm font-bold leading-none"
                  style={{
                    backgroundColor: theme.cardBg,
                    color: theme.ink,
                    borderColor: theme.border,
                  }}
                >
                  ×
                </button>
              </div>
            </div>

            {viewMode === 'photo' ? (
              <img
                src="/images/ohtani-mandala-original.jpg"
                alt={chartCopy.photoAlt}
                className="w-full h-auto rounded-[4px] border block mx-auto"
                style={{ borderColor: theme.dashedBorder, backgroundColor: '#FFFFFF' }}
              />
            ) : (
              renderFullGrid(true)
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
