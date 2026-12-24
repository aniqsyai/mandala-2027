import { useState, type JSX } from 'react';
import { OhtaniMandalaChart } from '../components/OhtaniMandalaChart';
import { StickmanArt } from '../components/stickmen/StickmanArt';
import { StoryStickman } from '../components/stickmen/StoryStickmen';
import { SketchCard } from '../components/ui/SketchFrame';
import { useI18n } from '../i18n/I18nContext';
import { CATEGORY_BY_ID, EXAMPLE_CHART_2027 } from '../shared/catalog';
import { countBlockFilled } from '../shared/chartState';
import type { OhtaniChartLang } from '../shared/ohtaniChart';
import type { ThemeSpec } from '../shared/themes';
import type { ThemeId } from '../shared/types';

export interface HomePageProps {
  theme: ThemeSpec;
  activeTheme: ThemeId;
  totalHabits: number;
  hasDraft: boolean;
  onSelectTheme: (themeId: ThemeId) => void;
  onStartBuilder: (initialBlock?: 'center' | number) => void;
  onTryExample: () => void;
  onLoadOhtaniExample?: (lang: OhtaniChartLang) => void;
  onGoInsights: () => void;
}

const PREVIEW_SLOTS: ReadonlyArray<number | 'center'> = [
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

export function HomePage({
  theme,
  totalHabits,
  hasDraft,
  onStartBuilder,
  onTryExample,
  onLoadOhtaniExample,
  onGoInsights,
}: HomePageProps): JSX.Element {
  const { t, getCategoryLabel, getCategoryShortLabel, translateExampleText } =
    useI18n();
  // Default preview highlights "Daily Habits & Luck" (index 7) for the Ohtani nod
  const [selectedPillarIndex, setSelectedPillarIndex] = useState<number>(7);

  const selectedPillar = EXAMPLE_CHART_2027.pillars[selectedPillarIndex];
  const selectedCategory = CATEGORY_BY_ID.get(selectedPillar.categoryId);
  const sampleHabits = selectedPillar.habits
    .map((habit) => ({
      text: translateExampleText(habit.text.trim(), habit.presetId),
      raw: habit.text.trim(),
    }))
    .filter((item) => item.raw.length > 0)
    .slice(0, 3);

  const primaryCtaLabel = hasDraft
    ? t.home.ctaContinue(totalHabits)
    : t.home.ctaStart;

  const accentTextColor = theme.isDark ? '#1E2226' : '#FFFFFF';

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-6 py-8 sm:py-12 space-y-14 sm:space-y-20">
      {/* Hero Section: Human Hook + Interactive 3x3 Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-6 space-y-5">
          <h1
            className="font-hand text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.08] tracking-tight"
            style={{ color: theme.ink }}
          >
            {t.home.heroTitleBefore}
            <span className="sketch-underline" style={{ color: theme.accent }}>
              {t.home.heroTitleAccent}
            </span>
            {t.home.heroTitleAfter}
          </h1>

          <div
            className="space-y-3 text-base sm:text-lg leading-relaxed max-w-xl"
            style={{ color: theme.inkMuted }}
          >
            <p>{t.home.heroStoryP1}</p>
            <p>
              {t.home.heroDescBefore}
              <strong style={{ color: theme.ink }}>{t.home.heroDescChart}</strong>
              {t.home.heroDescMiddle}
              <strong style={{ color: theme.ink }}>{t.home.heroDescBlock}</strong>
              {t.home.heroDescAfter}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onStartBuilder('center')}
              className="sketch-btn px-6 py-3 text-sm sm:text-base font-bold"
              style={{
                backgroundColor: theme.accent,
                color: accentTextColor,
                borderColor: theme.border,
              }}
            >
              {primaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={onTryExample}
              className="px-3 py-3 text-sm sm:text-base font-bold underline-offset-4 hover:underline cursor-pointer"
              style={{ color: theme.ink }}
            >
              {t.home.ctaExample}
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-semibold pt-1"
            style={{ color: theme.inkMuted }}
          >
            <span>{t.home.trustLocal}</span>
            <span>{t.home.trustZero}</span>
            <span>{t.home.trustExport}</span>
          </div>
        </div>

        {/* Interactive 3x3 Preview Card */}
        <div className="lg:col-span-6">
          <SketchCard
            theme={theme}
            variant="strong"
            tint={theme.centerBg}
            className="p-4 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span
                className="font-hand text-lg sm:text-xl font-bold leading-none"
                style={{ color: theme.ink }}
              >
                {t.home.previewTitle}
              </span>
              <span
                className="text-xs font-semibold"
                style={{ color: theme.inkMuted }}
              >
                {t.home.previewTapPill}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {PREVIEW_SLOTS.map((slot) => {
                if (slot === 'center') {
                  return (
                    <div
                      key="preview-center"
                      className="sketch-border-strong p-2 flex flex-col items-center justify-center text-center min-h-[82px] sm:min-h-[94px]"
                      style={{
                        backgroundColor: theme.centerCellBg,
                        borderColor: theme.accent,
                      }}
                    >
                      <span
                        className="font-hand text-2xl sm:text-3xl font-bold leading-none"
                        style={{ color: theme.accent }}
                      >
                        2027
                      </span>
                      <span
                        className="mt-1 text-[10px] sm:text-xs font-semibold leading-tight"
                        style={{ color: theme.inkMuted }}
                      >
                        {t.home.previewCenterSub}
                      </span>
                    </div>
                  );
                }

                const pillar = EXAMPLE_CHART_2027.pillars[slot];
                const category = CATEGORY_BY_ID.get(pillar.categoryId);
                const filled = countBlockFilled(pillar);
                const isSelected = selectedPillarIndex === slot;

                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={t.home.previewPillarAria(
                      slot + 1,
                      getCategoryLabel(pillar.categoryId)
                    )}
                    onClick={() => setSelectedPillarIndex(slot)}
                    onMouseEnter={() => setSelectedPillarIndex(slot)}
                    className={`${
                      isSelected ? 'sketch-border-strong' : 'sketch-border'
                    } p-2 flex flex-col items-center justify-between text-center min-h-[82px] sm:min-h-[94px] transition-transform cursor-pointer hover:-translate-y-0.5`}
                    style={{
                      backgroundColor: theme.blockTints[slot],
                      borderColor: isSelected ? theme.accent : theme.border,
                    }}
                  >
                    <StickmanArt
                      kind={pillar.categoryId}
                      accent={theme.accent}
                      gold={theme.gold}
                      className="w-6 h-6 sm:w-7 sm:h-7 shrink-0"
                    />
                    <span
                      className="font-hand text-xs sm:text-sm font-bold leading-tight line-clamp-2"
                      style={{ color: theme.ink }}
                    >
                      {category
                        ? getCategoryShortLabel(category.id)
                        : pillar.title}
                    </span>
                    <span
                      className="text-[10px] font-bold leading-none tabular-nums"
                      style={{
                        color: filled === 8 ? theme.accent : theme.inkMuted,
                      }}
                    >
                      {filled}/8{filled === 8 ? ' ✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Sample Habits Callout for Selected Pillar */}
            <div
              className="rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{
                backgroundColor: theme.cardBg,
              }}
            >
              <div className="min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span
                    className="font-hand text-base sm:text-lg font-bold leading-tight"
                    style={{ color: theme.ink }}
                  >
                    {getCategoryLabel(selectedPillar.categoryId)}
                  </span>
                  {selectedCategory ? (
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: theme.inkMuted }}
                    >
                      {t.home.previewSampleInside}
                    </span>
                  ) : null}
                </div>
                <ul
                  className="text-xs leading-snug space-y-0.5"
                  style={{ color: theme.inkMuted }}
                >
                  {sampleHabits.map((item) => (
                    <li key={item.raw} className="truncate">
                      • {item.text}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onStartBuilder(selectedPillarIndex)}
                className="sketch-btn px-3 py-1.5 text-xs font-bold shrink-0 self-start sm:self-center"
                style={{
                  backgroundColor: theme.paperBg,
                  color: theme.ink,
                  borderColor: theme.border,
                }}
              >
                {t.home.previewOpenPillar}
              </button>
            </div>
          </SketchCard>
        </div>
      </section>

      {/* The Story: Shohei Ohtani Photo + Story + His Actual Mandala Chart */}
      <section aria-labelledby="ohtani-story-heading">
        <SketchCard
          theme={theme}
          variant="default"
          tint={theme.centerBg}
          className="p-6 sm:p-8 lg:p-10 space-y-8"
        >
          {/* Top: Taped Photo Print of Shohei Ohtani + Heartfelt Story */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            <div className="lg:col-span-4 flex justify-center">
              <figure
                className="sketch-border sketch-shadow relative w-full max-w-[260px] p-2.5 pb-3 -rotate-1"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                }}
              >
                {/* Decorative paper tape strip at top */}
                <span
                  aria-hidden="true"
                  className="absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 rotate-2 rounded-xs opacity-75"
                  style={{
                    backgroundColor: theme.gold,
                    border: `1px solid ${theme.dashedBorder}`,
                  }}
                />
                <div className="overflow-hidden rounded-md aspect-[4/5]">
                  <img
                    src="/images/shohei-ohtani.jpg"
                    alt={t.home.ohtaniPhotoAlt}
                    loading="lazy"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <figcaption className="mt-2.5 text-center space-y-0.5">
                  <div
                    className="font-hand text-lg font-bold leading-tight"
                    style={{ color: theme.ink }}
                  >
                    {t.home.ohtaniPhotoCaption}
                  </div>
                  <div
                    className="text-[10px] font-medium"
                    style={{ color: theme.inkMuted }}
                  >
                    {t.home.ohtaniPhotoCredit}
                  </div>
                </figcaption>
              </figure>
            </div>

            <div className="lg:col-span-8 space-y-4">
              <h2
                id="ohtani-story-heading"
                className="font-hand text-3xl sm:text-4xl font-bold leading-tight"
                style={{ color: theme.ink }}
              >
                {t.home.ohtaniHeading}
              </h2>
              <p
                className="text-sm sm:text-base leading-relaxed"
                style={{ color: theme.ink }}
              >
                {t.home.ohtaniStoryP1}
              </p>
              <p
                className="text-sm sm:text-base leading-relaxed"
                style={{ color: theme.ink }}
              >
                {t.home.ohtaniStoryP2Before}
                <strong>Shohei Ohtani</strong>
                {t.home.ohtaniStoryP2Mid}
                <strong style={{ color: theme.accent }}>
                  {t.home.ohtaniP2Luck}
                </strong>
                {t.home.ohtaniStoryP2End}
              </p>
              <p
                className="text-sm sm:text-base leading-relaxed"
                style={{ color: theme.inkMuted }}
              >
                {t.home.ohtaniStoryP3}
              </p>
            </div>
          </div>

          {/* Middle: Origin Timeline — Mandalart → Harada Method → Hanamaki Higashi */}
          <div className="space-y-3">
            <h3
              className="font-hand text-xl sm:text-2xl font-bold leading-tight"
              style={{ color: theme.ink }}
            >
              {t.home.ohtaniTimelineHeading}
            </h3>
            <ol className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
              {t.home.ohtaniTimeline.map((item, idx) => (
                <li
                  key={item.year}
                  className="sketch-dashed p-3.5 sm:p-4 space-y-1.5"
                  style={{
                    backgroundColor: theme.cardBg,
                    borderColor: idx === 1 ? theme.accent : theme.dashedBorder,
                  }}
                >
                  <div
                    className="text-[11px] font-bold uppercase tracking-wide"
                    style={{
                      color: idx === 1 ? theme.accent : theme.sage,
                    }}
                  >
                    {item.year}
                  </div>
                  <div
                    className="font-hand text-base sm:text-lg font-bold leading-snug"
                    style={{ color: theme.ink }}
                  >
                    {item.title}
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: theme.inkMuted }}
                  >
                    {item.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          {/* Bottom: Full 9×9 (81-square) Recreation of Ohtani's Real 2010 Mandala Chart */}
          <OhtaniMandalaChart
            theme={theme}
            hasDraft={hasDraft}
            onLoadInBuilder={onLoadOhtaniExample}
          />
        </SketchCard>
      </section>

      {/* Stickman Visual Comic: What This Sheet Actually Does */}
      <section aria-labelledby="how-steps-heading" className="space-y-6">
        <div className="space-y-1.5 max-w-xl">
          <h2
            id="how-steps-heading"
            className="font-hand text-3xl sm:text-4xl font-bold leading-tight"
            style={{ color: theme.ink }}
          >
            {t.home.stepsHeading}
          </h2>
          <p
            className="text-sm sm:text-base"
            style={{ color: theme.inkMuted }}
          >
            {t.home.stepsSub}
          </p>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <li
            className="sketch-border sketch-shadow-sm p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
            }}
          >
            <div
              className="rounded-xl p-3 flex items-center justify-center"
              style={{ backgroundColor: theme.blockTints[3] }}
            >
              <StoryStickman
                kind="fog"
                accent={theme.accent}
                gold={theme.gold}
                sage={theme.sage}
                className="w-full max-w-[190px] h-28"
                title={t.home.stickmanStepAlts[0]}
              />
            </div>
            <div
              className="font-hand text-2xl font-bold leading-tight"
              style={{ color: theme.accent }}
            >
              {t.home.step1Title}
            </div>
            <p
              className="text-sm leading-relaxed"
              style={{ color: theme.inkMuted }}
            >
              {t.home.step1Before}
              <strong style={{ color: theme.ink }}>2027</strong>
              {t.home.step1After}
            </p>
          </li>

          <li
            className="sketch-border sketch-shadow-sm p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
            }}
          >
            <div
              className="rounded-xl p-3 flex items-center justify-center"
              style={{ backgroundColor: theme.blockTints[1] }}
            >
              <StoryStickman
                kind="grid"
                accent={theme.accent}
                gold={theme.gold}
                sage={theme.sage}
                className="w-full max-w-[190px] h-28"
                title={t.home.stickmanStepAlts[1]}
              />
            </div>
            <div
              className="font-hand text-2xl font-bold leading-tight"
              style={{ color: theme.sage }}
            >
              {t.home.step2Title}
            </div>
            <p
              className="text-sm leading-relaxed"
              style={{ color: theme.inkMuted }}
            >
              {t.home.step2Before}
              <strong style={{ color: theme.ink }}>8/8</strong>
              {t.home.step2After}
            </p>
          </li>

          <li
            className="sketch-border sketch-shadow-sm p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.border,
            }}
          >
            <div
              className="rounded-xl p-3 flex items-center justify-center"
              style={{ backgroundColor: theme.blockTints[2] }}
            >
              <StoryStickman
                kind="daily"
                accent={theme.accent}
                gold={theme.gold}
                sage={theme.sage}
                className="w-full max-w-[190px] h-28"
                title={t.home.stickmanStepAlts[2]}
              />
            </div>
            <div
              className="font-hand text-2xl font-bold leading-tight"
              style={{ color: theme.ink }}
            >
              {t.home.step3Title}
            </div>
            <p
              className="text-sm leading-relaxed"
              style={{ color: theme.inkMuted }}
            >
              {t.home.step3Before}
              <strong style={{ color: theme.ink }}>{t.home.step3Square}</strong>
              {t.home.step3Mid1}
              <strong style={{ color: theme.ink }}>{t.home.step3Wall}</strong>
              {t.home.step3Mid2}
              <strong style={{ color: theme.ink }}>{t.home.step3Pdf}</strong>
              {t.home.step3End}
            </p>
          </li>
        </ol>
      </section>

      {/* Closing CTA + Honest Privacy Note */}
      <section>
        <SketchCard
          theme={theme}
          variant="strong"
          tint={theme.centerBg}
          className="p-7 sm:p-10 text-center space-y-4"
        >
          <h2
            className="font-hand text-3xl sm:text-4xl font-bold leading-tight"
            style={{ color: theme.ink }}
          >
            {t.home.closingHeading}
          </h2>
          <p
            className="text-sm sm:text-base max-w-xl mx-auto leading-relaxed"
            style={{ color: theme.inkMuted }}
          >
            {t.home.closingSub}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onStartBuilder('center')}
              className="sketch-btn px-6 py-3 text-sm sm:text-base font-bold"
              style={{
                backgroundColor: theme.accent,
                color: accentTextColor,
                borderColor: theme.border,
              }}
            >
              {primaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={onGoInsights}
              className="sketch-btn px-5 py-3 text-sm sm:text-base font-bold"
              style={{
                backgroundColor: theme.cardBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
            >
              {t.home.closingInsights}
            </button>
          </div>
          <p
            className="text-xs max-w-lg mx-auto pt-2 leading-relaxed"
            style={{ color: theme.inkMuted }}
          >
            <strong style={{ color: theme.ink }}>{t.home.privacyHeading}:</strong>{' '}
            {t.home.privacyBodyBefore}
            <code className="font-mono text-[11px]">localStorage</code>
            {t.home.privacyBodyMid1}
            {t.home.privacyBodyInsights}
            {t.home.privacyBodyMid2}
            <strong style={{ color: theme.ink }}>{t.home.privacyBodyZero}</strong>
            {t.home.privacyBodyEnd}
          </p>
        </SketchCard>
      </section>
    </div>
  );
}
