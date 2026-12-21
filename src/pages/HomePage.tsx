import { useState, type JSX } from 'react';
import { StickmanArt } from '../components/stickmen/StickmanArt';
import { ThemePicker } from '../components/ThemePicker';
import { SketchCard, SketchPill } from '../components/ui/SketchFrame';
import { useI18n } from '../i18n/I18nContext';
import { CATEGORY_BY_ID, EXAMPLE_CHART_2027 } from '../shared/catalog';
import { countBlockFilled } from '../shared/chartState';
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
  activeTheme,
  totalHabits,
  hasDraft,
  onSelectTheme,
  onStartBuilder,
  onTryExample,
  onGoInsights,
}: HomePageProps): JSX.Element {
  const { t, getCategoryLabel, getCategoryShortLabel, translateExampleText } = useI18n();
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
    <div className="mx-auto max-w-6xl px-3 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-12">
      {/* Hero Section: Story + Interactive 3x3 Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <SketchPill theme={theme} tone="accent" active>
              {t.home.pillMethod}
            </SketchPill>
            <SketchPill theme={theme} tone="muted">
              {t.home.pillFree}
            </SketchPill>
          </div>

          <h1
            className="font-hand text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-tight"
            style={{ color: theme.ink }}
          >
            {t.home.heroTitleBefore}
            <span className="sketch-underline" style={{ color: theme.accent }}>
              {t.home.heroTitleAccent}
            </span>
            {t.home.heroTitleAfter}
          </h1>

          <p
            className="text-base sm:text-lg leading-relaxed max-w-xl"
            style={{ color: theme.inkMuted }}
          >
            {t.home.heroDescBefore}
            <strong style={{ color: theme.ink }}>{t.home.heroDescChart}</strong>
            {t.home.heroDescMiddle}
            <strong style={{ color: theme.ink }}>{t.home.heroDescBlock}</strong>
            {t.home.heroDescAfter}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onStartBuilder('center')}
              className="sketch-btn px-5 py-3 text-sm sm:text-base font-bold"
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
              className="sketch-btn px-4 py-3 text-sm sm:text-base font-bold"
              style={{
                backgroundColor: theme.cardBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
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
            variant="double"
            tint={theme.centerBg}
            className="p-3.5 sm:p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="font-hand text-lg sm:text-xl font-bold leading-none"
                  style={{ color: theme.ink }}
                >
                  {t.home.previewTitle}
                </span>
                <SketchPill theme={theme} tone="sage">
                  {t.home.previewTapPill}
                </SketchPill>
              </div>
              <span
                className="text-xs font-semibold"
                style={{ color: theme.inkMuted }}
              >
                {t.home.previewMeta}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {PREVIEW_SLOTS.map((slot) => {
                if (slot === 'center') {
                  return (
                    <div
                      key="preview-center"
                      className="sketch-border-strong p-2 flex flex-col items-center justify-center text-center min-h-[82px] sm:min-h-[96px]"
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
                    } p-2 flex flex-col items-center justify-between text-center min-h-[82px] sm:min-h-[96px] transition-transform cursor-pointer hover:-translate-y-0.5`}
                    style={{
                      backgroundColor: theme.blockTints[slot],
                      borderColor: isSelected ? theme.accent : theme.border,
                      boxShadow: isSelected
                        ? `0 0 0 2px ${theme.accent}`
                        : undefined,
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
                      {category ? getCategoryShortLabel(category.id) : pillar.title}
                    </span>
                    <span
                      className="text-[10px] font-bold leading-none"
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
              className="sketch-dashed p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{
                backgroundColor: theme.cardBg,
                borderColor: theme.dashedBorder,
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

      {/* Why 3x3 instead of 9x9 */}
      <section aria-labelledby="why-3x3-heading">
        <SketchCard
          theme={theme}
          variant="default"
          tint={theme.cardBg}
          className="p-5 sm:p-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-7 space-y-2">
              <SketchPill theme={theme} tone="gold" active>
                {t.home.whyPill}
              </SketchPill>
              <h2
                id="why-3x3-heading"
                className="font-hand text-2xl sm:text-3xl font-bold leading-tight"
                style={{ color: theme.ink }}
              >
                {t.home.whyHeading}
              </h2>
              <p
                className="text-sm leading-relaxed"
                style={{ color: theme.inkMuted }}
              >
                {t.home.whyBodyBefore}
                <strong style={{ color: theme.ink }}>{t.home.whyBodyFocus}</strong>
                {t.home.whyBodyMiddle}
                <strong style={{ color: theme.ink }}>{t.home.whyBodyFull}</strong>
                {t.home.whyBodyAfter}
              </p>
            </div>
            <div className="md:col-span-5 grid grid-cols-2 gap-3 text-center">
              <div
                className="sketch-border-strong p-3 space-y-2"
                style={{
                  backgroundColor: theme.centerBg,
                  borderColor: theme.accent,
                }}
              >
                <div className="grid grid-cols-3 gap-1 max-w-[78px] mx-auto">
                  {Array.from({ length: 9 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-5 rounded-[3px] border"
                      style={{
                        backgroundColor:
                          idx === 4 ? theme.accent : theme.cardBg,
                        borderColor: theme.border,
                      }}
                    />
                  ))}
                </div>
                <div
                  className="font-hand text-base font-bold leading-tight"
                  style={{ color: theme.ink }}
                >
                  {t.home.whyCardFocusTitle}
                </div>
                <p
                  className="text-[11px] leading-snug"
                  style={{ color: theme.inkMuted }}
                >
                  {t.home.whyCardFocusDesc}
                </p>
              </div>
              <div
                className="sketch-dashed p-3 space-y-2"
                style={{
                  backgroundColor: theme.paperBg,
                  borderColor: theme.dashedBorder,
                }}
              >
                <div className="grid grid-cols-9 gap-[2px] max-w-[78px] mx-auto opacity-75">
                  {Array.from({ length: 81 }).map((_, idx) => (
                    <span
                      key={idx}
                      className="h-[6px] rounded-[1px]"
                      style={{
                        backgroundColor:
                          idx === 40 ? theme.accent : theme.dashedBorder,
                      }}
                    />
                  ))}
                </div>
                <div
                  className="font-hand text-base font-bold leading-tight"
                  style={{ color: theme.ink }}
                >
                  {t.home.whyCardFullTitle}
                </div>
                <p
                  className="text-[11px] leading-snug"
                  style={{ color: theme.inkMuted }}
                >
                  {t.home.whyCardFullDesc}
                </p>
              </div>
            </div>
          </div>
        </SketchCard>
      </section>

      {/* The Shohei Ohtani Story */}
      <section aria-labelledby="ohtani-story-heading">
        <SketchCard
          theme={theme}
          variant="default"
          tint={theme.centerBg}
          className="p-5 sm:p-7"
        >
          <div className="flex flex-col md:flex-row md:items-center gap-5">
            <div className="flex items-center justify-center md:justify-start shrink-0">
              <div
                className="sketch-border p-3"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                }}
              >
                <StickmanArt
                  kind="habits_luck"
                  accent={theme.accent}
                  gold={theme.gold}
                  className="w-20 h-20 sm:w-24 sm:h-24"
                  title={t.home.ohtaniStickmanTitle}
                />
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <SketchPill theme={theme} tone="accent" active>
                  {t.home.ohtaniPill}
                </SketchPill>
                <span
                  className="text-xs font-semibold"
                  style={{ color: theme.inkMuted }}
                >
                  {t.home.ohtaniMeta}
                </span>
              </div>
              <h2
                id="ohtani-story-heading"
                className="font-hand text-2xl sm:text-3xl font-bold leading-tight"
                style={{ color: theme.ink }}
              >
                {t.home.ohtaniHeading}
              </h2>
              <p
                className="text-sm sm:text-base leading-relaxed"
                style={{ color: theme.ink }}
              >
                {t.home.ohtaniP1Before}
                <em>{t.home.ohtaniP1Name}</em>
                {t.home.ohtaniP1AfterName}
                <strong>Shohei Ohtani</strong>
                {t.home.ohtaniP1End}
                <strong>{t.home.ohtaniP1Pillars}</strong>
                {t.home.ohtaniP1Middle}
                <strong>{t.home.ohtaniP1Habits}</strong>.
              </p>
              <p
                className="text-sm leading-relaxed"
                style={{ color: theme.inkMuted }}
              >
                {t.home.ohtaniP2Before}
                <strong style={{ color: theme.ink }}>{t.home.ohtaniP2Luck}</strong>
                {t.home.ohtaniP2Mid1}
                <strong style={{ color: theme.ink }}>{t.home.ohtaniP2Trash}</strong>
                {t.home.ohtaniP2And}
                <strong style={{ color: theme.ink }}>{t.home.ohtaniP2Greet}</strong>
                {t.home.ohtaniP2End}
              </p>
            </div>
          </div>
        </SketchCard>
      </section>

      {/* 3 Quick Steps */}
      <section aria-labelledby="how-steps-heading" className="space-y-4">
        <div className="text-center space-y-1">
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

        <ol className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <li className="h-full">
            <SketchCard
              theme={theme}
              variant="default"
              tint={theme.cardBg}
              className="p-5 h-full space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-hand text-2xl font-bold"
                  style={{ color: theme.accent }}
                >
                  {t.home.step1Title}
                </span>
                <StickmanArt
                  kind="goal2027"
                  accent={theme.accent}
                  gold={theme.gold}
                  className="w-10 h-10 shrink-0"
                />
              </div>
              <p
                className="text-sm leading-relaxed"
                style={{ color: theme.inkMuted }}
              >
                {t.home.step1Before}
                <strong style={{ color: theme.ink }}>2027</strong>
                {t.home.step1After}
              </p>
            </SketchCard>
          </li>

          <li className="h-full">
            <SketchCard
              theme={theme}
              variant="default"
              tint={theme.cardBg}
              className="p-5 h-full space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-hand text-2xl font-bold"
                  style={{ color: theme.sage }}
                >
                  {t.home.step2Title}
                </span>
                <StickmanArt
                  kind="celebrate"
                  accent={theme.accent}
                  gold={theme.gold}
                  className="w-10 h-10 shrink-0"
                />
              </div>
              <p
                className="text-sm leading-relaxed"
                style={{ color: theme.inkMuted }}
              >
                {t.home.step2Before}
                <strong style={{ color: theme.ink }}>8/8</strong>
                {t.home.step2After}
              </p>
            </SketchCard>
          </li>

          <li className="h-full">
            <SketchCard
              theme={theme}
              variant="default"
              tint={theme.cardBg}
              className="p-5 h-full space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className="font-hand text-2xl font-bold"
                  style={{ color: theme.gold }}
                >
                  {t.home.step3Title}
                </span>
                <StickmanArt
                  kind="study_career"
                  accent={theme.accent}
                  gold={theme.gold}
                  className="w-10 h-10 shrink-0"
                />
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
            </SketchCard>
          </li>
        </ol>
      </section>

      {/* Theme Preview + Privacy Promise */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <SketchCard
          theme={theme}
          variant="default"
          tint={theme.cardBg}
          className="lg:col-span-6 p-5 space-y-3"
        >
          <h2
            className="font-hand text-2xl font-bold leading-tight"
            style={{ color: theme.ink }}
          >
            {t.home.themeHeading}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: theme.inkMuted }}>
            {t.home.themeSub}
          </p>
          <ThemePicker
            activeTheme={activeTheme}
            theme={theme}
            onSelectTheme={onSelectTheme}
          />
        </SketchCard>

        <SketchCard
          theme={theme}
          variant="dashed"
          tint={theme.paperBg}
          className="lg:col-span-6 p-5 space-y-2.5"
        >
          <div className="flex items-center gap-2 flex-wrap">
            <h2
              className="font-hand text-2xl font-bold leading-tight"
              style={{ color: theme.ink }}
            >
              {t.home.privacyHeading}
            </h2>
            <SketchPill theme={theme} tone="sage">
              {t.home.privacyPill}
            </SketchPill>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: theme.inkMuted }}>
            {t.home.privacyBodyBefore}
            <code className="font-mono text-xs">localStorage</code>
            {t.home.privacyBodyMid1}
            <strong style={{ color: theme.ink }}>{t.home.privacyBodyInsights}</strong>
            {t.home.privacyBodyMid2}
            <strong style={{ color: theme.ink }}>{t.home.privacyBodyZero}</strong>
            {t.home.privacyBodyEnd}
          </p>
        </SketchCard>
      </section>

      {/* Closing CTA */}
      <section>
        <SketchCard
          theme={theme}
          variant="strong"
          tint={theme.centerCellBg}
          className="p-6 sm:p-8 text-center space-y-4"
        >
          <h2
            className="font-hand text-3xl sm:text-4xl font-bold leading-tight"
            style={{ color: theme.ink }}
          >
            {t.home.closingHeading}
          </h2>
          <p
            className="text-sm sm:text-base max-w-xl mx-auto"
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
        </SketchCard>
      </section>
    </div>
  );
}
