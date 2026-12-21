import { useState, type JSX } from 'react';
import { StickmanArt } from '../components/stickmen/StickmanArt';
import { ThemePicker } from '../components/ThemePicker';
import { SketchCard, SketchPill } from '../components/ui/SketchFrame';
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
  // Default preview highlights "Daily Habits & Luck" (index 7) for the Ohtani nod
  const [selectedPillarIndex, setSelectedPillarIndex] = useState<number>(7);

  const selectedPillar = EXAMPLE_CHART_2027.pillars[selectedPillarIndex];
  const selectedCategory = CATEGORY_BY_ID.get(selectedPillar.categoryId);
  const sampleHabits = selectedPillar.habits
    .map((habit) => habit.text.trim())
    .filter((text) => text.length > 0)
    .slice(0, 3);

  const primaryCtaLabel = hasDraft
    ? `Continue your chart (${totalHabits}/64) →`
    : 'Start my 2027 chart →';

  const accentTextColor = theme.isDark ? '#1E2226' : '#FFFFFF';

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-6 py-6 sm:py-10 space-y-8 sm:space-y-12">
      {/* Hero Section: Story + Interactive 3x3 Preview */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
        <div className="lg:col-span-6 space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <SketchPill theme={theme} tone="accent" active>
              Japanese 9×9 Method · Made Calm
            </SketchPill>
            <SketchPill theme={theme} tone="muted">
              No login · Free forever
            </SketchPill>
          </div>

          <h1
            className="font-hand text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.06] tracking-tight"
            style={{ color: theme.ink }}
          >
            Turn 2027 into{' '}
            <span className="sketch-underline" style={{ color: theme.accent }}>
              64 tiny habits
            </span>
            .
          </h1>

          <p
            className="text-base sm:text-lg leading-relaxed max-w-xl"
            style={{ color: theme.inkMuted }}
          >
            A hand-drawn New Year planner built around the{' '}
            <strong style={{ color: theme.ink }}>Mandala Chart</strong>. Instead
            of dumping you into 81 tiny boxes, we start calm with one{' '}
            <strong style={{ color: theme.ink }}>3×3 focus block</strong> at a
            time — auto-saved privately in your browser.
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
              Try the 2027 Example
            </button>
          </div>

          <div
            className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm font-semibold pt-1"
            style={{ color: theme.inkMuted }}
          >
            <span>✓ Auto-saved locally</span>
            <span>✓ Zero custom text sent</span>
            <span>✓ PNG, wallpaper &amp; A4 PDF</span>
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
                  Interactive 3×3 Preview
                </span>
                <SketchPill theme={theme} tone="sage">
                  Tap any tile
                </SketchPill>
              </div>
              <span
                className="text-xs font-semibold"
                style={{ color: theme.inkMuted }}
              >
                1 core · 8 life pillars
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
                        Steady Steps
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
                    aria-label={`Preview pillar ${slot + 1}: ${pillar.title}`}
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
                      {category?.shortLabel ?? pillar.title}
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
                    {selectedPillar.title}
                  </span>
                  {selectedCategory ? (
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: theme.inkMuted }}
                    >
                      · sample habits inside
                    </span>
                  ) : null}
                </div>
                <ul
                  className="text-xs leading-snug space-y-0.5"
                  style={{ color: theme.inkMuted }}
                >
                  {sampleHabits.map((habitText) => (
                    <li key={habitText} className="truncate">
                      • {habitText}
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
                Open this pillar in Builder →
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
                Designed to feel calm
              </SketchPill>
              <h2
                id="why-3x3-heading"
                className="font-hand text-2xl sm:text-3xl font-bold leading-tight"
                style={{ color: theme.ink }}
              >
                Why start with 3×3 instead of 9×9?
              </h2>
              <p
                className="text-sm leading-relaxed"
                style={{ color: theme.inkMuted }}
              >
                A blank 81-box grid looks intimidating on first load — so most
                people quit before writing habit #1. Our builder opens in{' '}
                <strong style={{ color: theme.ink }}>Focus 3×3</strong>: big,
                readable cards with stickman doodles and 1-click starter habits.
                Every cell mirrors automatically into the{' '}
                <strong style={{ color: theme.ink }}>Full 9×9 Grid</strong>,
                which is always one click away whenever you want the big
                picture.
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
                  Default: 3×3 Focus
                </div>
                <p
                  className="text-[11px] leading-snug"
                  style={{ color: theme.inkMuted }}
                >
                  Room to think. 1 pillar, 8 tiny steps.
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
                  Toggle: Full 9×9
                </div>
                <p
                  className="text-[11px] leading-snug"
                  style={{ color: theme.inkMuted }}
                >
                  Ready anytime for review &amp; export.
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
                  title="Stickman sweeping up tiny lucky habits"
                />
              </div>
            </div>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <SketchPill theme={theme} tone="accent" active>
                  The Shohei Ohtani Method
                </SketchPill>
                <span
                  className="text-xs font-semibold"
                  style={{ color: theme.inkMuted }}
                >
                  Mandalart · Open Window 64
                </span>
              </div>
              <h2
                id="ohtani-story-heading"
                className="font-hand text-2xl sm:text-3xl font-bold leading-tight"
                style={{ color: theme.ink }}
              >
                One high-school grid made famous worldwide
              </h2>
              <p
                className="text-sm sm:text-base leading-relaxed"
                style={{ color: theme.ink }}
              >
                Created in Japan by Yasuo Matsumura (and structured as{' '}
                <em>Open Window 64</em> by Takashi Harada), the Mandala Chart
                went viral because of <strong>Shohei Ohtani</strong>&apos;s high
                school chart. Instead of writing one vague wish, he split his
                goal into <strong>8 concrete pillars</strong> — and turned each
                pillar into <strong>8 daily habits</strong>.
              </p>
              <p
                className="text-sm leading-relaxed"
                style={{ color: theme.inkMuted }}
              >
                One of his pillars was literally{' '}
                <strong style={{ color: theme.ink }}>&ldquo;Luck&rdquo;</strong>
                , packed with tiny controllable actions like{' '}
                <strong style={{ color: theme.ink }}>
                  &ldquo;Pick up stray litter&rdquo;
                </strong>{' '}
                and{' '}
                <strong style={{ color: theme.ink }}>
                  &ldquo;Greet people warmly.&rdquo;
                </strong>{' '}
                You don&apos;t need to be a pro athlete to make 2027 clearer.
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
            How it works in 3 calm steps
          </h2>
          <p
            className="text-sm sm:text-base"
            style={{ color: theme.inkMuted }}
          >
            Go from fuzzy New Year&apos;s resolution to a printable wall chart
            in about 10 minutes.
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
                  1. Pick 8 pillars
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
                Fill the 8 boxes around <strong style={{ color: theme.ink }}>2027</strong>{' '}
                with themes like Sleep, Career, Finances, or Luck — pick a
                starter or write your own.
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
                  2. Focus one 3×3 block at a time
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
                Wake up empty pencil cells with your own habits or 1-click
                starter chips. Hit <strong style={{ color: theme.ink }}>8/8</strong>{' '}
                to stamp a vermilion seal on your core.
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
                  3. Export &amp; pin your chart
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
                Download a crisp{' '}
                <strong style={{ color: theme.ink }}>Square PNG</strong>, a{' '}
                <strong style={{ color: theme.ink }}>Phone Wallpaper</strong>{' '}
                (with lock-screen clock room), or a printable{' '}
                <strong style={{ color: theme.ink }}>A4 PDF</strong>.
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
            Pick your paper mood
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: theme.inkMuted }}>
            Every theme changes both the live app and your exported PNG/PDF. Try
            one right now:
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
              100% private by default
            </h2>
            <SketchPill theme={theme} tone="sage">
              Tag-only Trends
            </SketchPill>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: theme.inkMuted }}>
            No accounts, no passwords, and no tracking cookies. Your personal
            words stay strictly in your browser&apos;s{' '}
            <code className="font-mono text-xs">localStorage</code>. Sharing to{' '}
            <strong style={{ color: theme.ink }}>2027 Community Insights</strong>{' '}
            is unchecked by default and only counts anonymous category tags —{' '}
            <strong style={{ color: theme.ink }}>0 custom words</strong> are
            ever sent.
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
            Ready to sketch your 2027?
          </h2>
          <p
            className="text-sm sm:text-base max-w-xl mx-auto"
            style={{ color: theme.inkMuted }}
          >
            Start with one 3×3 block today, finish the rest at your own pace,
            and see which habits others are choosing for 2027.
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
              See 2027 Insights →
            </button>
          </div>
        </SketchCard>
      </section>
    </div>
  );
}
