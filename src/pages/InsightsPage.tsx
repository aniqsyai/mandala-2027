import { useCallback, useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { StickmanArt } from '../components/stickmen/StickmanArt';
import {
  SketchCard,
  SketchPill,
  SketchProgressBar,
} from '../components/ui/SketchFrame';
import { PILLAR_CATEGORIES } from '../shared/catalog';
import { THEMES, THEME_LIST, type ThemeSpec } from '../shared/themes';
import type { CategoryId, InsightsResponse, ThemeId } from '../shared/types';

export interface InsightsPageProps {
  theme: ThemeSpec;
  onGoBuilder: () => void;
}

type LoadStatus = 'loading' | 'ready' | 'error';
type ErrorKind = 'quota' | 'offline';

const EARLY_LAUNCH_THRESHOLD = 5;

function isValidInsightsResponse(value: unknown): value is InsightsResponse {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.totalCharts === 'number' &&
    Number.isFinite(candidate.totalCharts) &&
    candidate.totalCharts >= 0 &&
    typeof candidate.pillars === 'object' &&
    candidate.pillars !== null &&
    typeof candidate.presets === 'object' &&
    candidate.presets !== null &&
    typeof candidate.themes === 'object' &&
    candidate.themes !== null
  );
}

function formatUpdatedAt(isoString: string | undefined): string | null {
  if (!isoString) {
    return null;
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  try {
    return new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    }).format(date);
  } catch {
    return null;
  }
}

function getSafeCount(record: Record<string, number>, key: string): number {
  const raw = record[key];
  if (typeof raw !== 'number' || !Number.isFinite(raw) || raw < 0) {
    return 0;
  }
  return Math.floor(raw);
}

function getPercentage(count: number, denominator: number): number {
  if (denominator <= 0 || count <= 0) {
    return 0;
  }
  return Math.min(100, Math.round((count / denominator) * 100));
}

export function InsightsPage({
  theme,
  onGoBuilder,
}: InsightsPageProps): JSX.Element {
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [data, setData] = useState<InsightsResponse | null>(null);
  const [errorKind, setErrorKind] = useState<ErrorKind | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Set<CategoryId>>(
    () => new Set()
  );

  const abortRef = useRef<AbortController | null>(null);

  const fetchInsights = useCallback(async (backgroundRefresh: boolean) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (backgroundRefresh) {
      setIsRefreshing(true);
    } else {
      setStatus('loading');
      setErrorKind(null);
    }

    try {
      const response = await fetch('/api/insights', {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });

      if (controller.signal.aborted) {
        return;
      }

      if (!response.ok) {
        setErrorKind(
          response.status === 429 || response.status === 503
            ? 'quota'
            : 'offline'
        );
        setStatus('error');
        return;
      }

      const parsed: unknown = await response.json();
      if (controller.signal.aborted) {
        return;
      }

      if (!isValidInsightsResponse(parsed)) {
        setErrorKind('offline');
        setStatus('error');
        return;
      }

      setData(parsed);
      setErrorKind(null);
      setStatus('ready');
    } catch {
      if (controller.signal.aborted) {
        return;
      }
      setErrorKind('offline');
      setStatus('error');
    } finally {
      if (!controller.signal.aborted) {
        setIsRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    void fetchInsights(false);
    return () => {
      abortRef.current?.abort();
    };
  }, [fetchInsights]);

  const toggleCategory = useCallback((categoryId: CategoryId) => {
    setExpandedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  }, []);

  const rankedPillars = useMemo(() => {
    const pillarsMap = data?.pillars ?? ({} as Record<CategoryId, number>);
    const total = data?.totalCharts ?? 0;

    return PILLAR_CATEGORIES.map((category, originalIndex) => {
      const count = getSafeCount(pillarsMap, category.id);
      const percent = getPercentage(count, total);
      return {
        category,
        originalIndex,
        count,
        percent,
      };
    }).sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return a.originalIndex - b.originalIndex;
    });
  }, [data]);

  const rankedThemes = useMemo(() => {
    const themesMap = data?.themes ?? ({} as Record<ThemeId, number>);
    const counts = THEME_LIST.map((spec, originalIndex) => ({
      spec: THEMES[spec.id],
      originalIndex,
      count: getSafeCount(themesMap, spec.id),
    }));

    const themeTotal = counts.reduce((sum, item) => sum + item.count, 0);
    const denominator = themeTotal > 0 ? themeTotal : (data?.totalCharts ?? 0);

    return counts
      .map((item) => ({
        ...item,
        percent: getPercentage(item.count, denominator),
      }))
      .sort((a, b) => {
        if (b.count !== a.count) {
          return b.count - a.count;
        }
        return a.originalIndex - b.originalIndex;
      });
  }, [data]);

  const primaryButtonStyle = {
    backgroundColor: theme.accent,
    color: theme.isDark ? '#1E2226' : '#FFFFFF',
    borderColor: theme.border,
  };

  const secondaryButtonStyle = {
    backgroundColor: theme.cardBg,
    color: theme.ink,
    borderColor: theme.border,
  };

  if (status === 'loading') {
    return (
      <div
        role="status"
        aria-busy="true"
        aria-live="polite"
        className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8"
      >
        <SketchCard
          theme={theme}
          variant="double"
          tint={theme.centerBg}
          className="p-6"
        >
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div
              className="sketch-dashed h-24 w-24 shrink-0 animate-pulse"
              style={{
                borderColor: theme.dashedBorder,
                backgroundColor: theme.cardBg,
              }}
            />
            <div className="w-full space-y-3">
              <p
                className="font-hand text-2xl font-bold"
                style={{ color: theme.ink }}
              >
                Sketching live 2027 community trends...
              </p>
              <div
                className="sketch-pill h-4 w-2/3 animate-pulse"
                style={{
                  borderColor: theme.dashedBorder,
                  backgroundColor: theme.cardBg,
                }}
              />
              <div
                className="sketch-pill h-3.5 w-1/2 animate-pulse"
                style={{
                  borderColor: theme.dashedBorder,
                  backgroundColor: theme.cardBg,
                }}
              />
            </div>
          </div>
        </SketchCard>

        <div className="grid items-start gap-6 lg:grid-cols-12">
          <SketchCard
            theme={theme}
            variant="default"
            className="space-y-4 p-5 lg:col-span-8"
          >
            {[0, 1, 2, 3, 4].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <div
                  className="sketch-dashed h-11 w-11 shrink-0 animate-pulse"
                  style={{
                    borderColor: theme.dashedBorder,
                    backgroundColor: theme.paperBg,
                  }}
                />
                <div className="flex-1 space-y-2">
                  <div
                    className="h-3.5 w-40 animate-pulse rounded"
                    style={{ backgroundColor: theme.centerBg }}
                  />
                  <div
                    className="sketch-pill h-3.5 w-full animate-pulse"
                    style={{
                      borderColor: theme.dashedBorder,
                      backgroundColor: theme.paperBg,
                    }}
                  />
                </div>
              </div>
            ))}
          </SketchCard>

          <SketchCard
            theme={theme}
            variant="default"
            className="space-y-4 p-5 lg:col-span-4"
          >
            {[0, 1, 2, 3].map((row) => (
              <div key={row} className="flex items-center gap-3">
                <div
                  className="sketch-dashed h-8 w-8 shrink-0 animate-pulse"
                  style={{
                    borderColor: theme.dashedBorder,
                    backgroundColor: theme.paperBg,
                  }}
                />
                <div
                  className="sketch-pill h-3.5 flex-1 animate-pulse"
                  style={{
                    borderColor: theme.dashedBorder,
                    backgroundColor: theme.paperBg,
                  }}
                />
              </div>
            ))}
          </SketchCard>
        </div>
      </div>
    );
  }

  if (status === 'error' || !data) {
    const isQuota = errorKind === 'quota';

    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <SketchCard
          theme={theme}
          variant="strong"
          tint={theme.centerBg}
          as="section"
          data-testid="insights-fallback"
          className="p-6 sm:p-8"
        >
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
            <StickmanArt
              kind="quota_tired"
              accent={theme.accent}
              gold={theme.gold}
              className="h-32 w-32 shrink-0 sm:h-36 sm:w-36"
              title="Tired stickman beside an overheating counter"
            />
            <div className="space-y-3">
              <SketchPill theme={theme} tone="gold">
                {isQuota ? 'Daily counter limit reached' : 'Insights temporarily offline'}
              </SketchPill>

              <h1
                className="font-hand text-3xl font-bold leading-tight sm:text-4xl"
                style={{ color: theme.ink }}
              >
                {isQuota
                  ? 'Too many 2027 dreamers today—check back after midnight UTC!'
                  : 'Community Insights is catching its breath'}
              </h1>

              <p
                className="text-sm leading-relaxed sm:text-base"
                style={{ color: theme.inkMuted }}
              >
                {isQuota
                  ? 'Our free community counter hit its daily capacity for now. Good news: your 9×9 Mandala Builder and PNG / Wallpaper / A4 PDF exports work 100% locally in your browser.'
                  : "We couldn't reach the live 2027 trends right now—you may be offline or the counter is briefly unavailable. Your Mandala Builder and exports still work 100% locally!"}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2 sm:justify-start">
                <button
                  type="button"
                  onClick={onGoBuilder}
                  className="sketch-btn font-hand px-5 py-2 text-lg font-bold"
                  style={primaryButtonStyle}
                >
                  Build My 2027 Chart
                </button>
                <button
                  type="button"
                  onClick={() => void fetchInsights(false)}
                  className="sketch-btn px-4 py-2 text-sm font-semibold"
                  style={secondaryButtonStyle}
                >
                  Try Again
                </button>
              </div>
            </div>
          </div>
        </SketchCard>
      </div>
    );
  }

  const totalCharts = data.totalCharts;
  const isEarlyLaunch = totalCharts < EARLY_LAUNCH_THRESHOLD;
  const formattedUpdated = formatUpdatedAt(data.updatedAt);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      {/* Celebratory Headline Banner */}
      <SketchCard
        theme={theme}
        variant="double"
        tint={theme.centerBg}
        as="section"
        className="p-5 sm:p-7"
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <StickmanArt
              kind="goal2027"
              accent={theme.accent}
              gold={theme.gold}
              className="h-24 w-24 shrink-0 sm:h-28 sm:w-28"
              title="Stickman planting a 2027 flag on a mountain peak"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <SketchPill theme={theme} tone="sage">
                  100% tag-based · zero personal text stored
                </SketchPill>
                {formattedUpdated ? (
                  <SketchPill theme={theme} tone="muted">
                    Updated {formattedUpdated}
                  </SketchPill>
                ) : null}
              </div>

              <h1
                className="font-hand text-3xl font-bold leading-tight sm:text-4xl"
                style={{ color: theme.ink }}
              >
                {totalCharts.toLocaleString()}{' '}
                {totalCharts === 1 ? 'person has' : 'people have'} mapped their
                2027
              </h1>

              <p
                className="max-w-xl text-sm leading-relaxed"
                style={{ color: theme.inkMuted }}
              >
                Anonymous community trends from visitors who opted in while
                building their 9×9 Mandala Chart. Custom resolutions stay
                strictly private on each person&apos;s device.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 sm:flex-col sm:items-end">
            <button
              type="button"
              onClick={onGoBuilder}
              className="sketch-btn font-hand px-4 py-2 text-lg font-bold"
              style={primaryButtonStyle}
            >
              Build Your 2027 Chart
            </button>
            <button
              type="button"
              onClick={() => void fetchInsights(true)}
              disabled={isRefreshing}
              className="sketch-btn px-3.5 py-1.5 text-xs font-semibold"
              style={secondaryButtonStyle}
            >
              {isRefreshing ? 'Refreshing...' : '↻ Refresh'}
            </button>
          </div>
        </div>
      </SketchCard>

      {/* Honest Early-Launch / Empty State Callout (totalCharts < 5) */}
      {isEarlyLaunch ? (
        <SketchCard
          theme={theme}
          variant="dashed"
          tint={theme.centerCellBg}
          as="section"
          data-testid="early-launch-banner"
          className="p-5 sm:p-6"
        >
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <StickmanArt
                kind="empty_wave"
                accent={theme.accent}
                gold={theme.gold}
                className="h-24 w-24 shrink-0"
                title="Friendly stickman waving beside a blank 2027 grid"
              />
              <div className="space-y-1.5">
                <h2
                  className="font-hand text-2xl font-bold leading-snug"
                  style={{ color: theme.ink }}
                >
                  You&apos;re early to the 2027 sketchbook!
                </h2>
                <p
                  className="max-w-lg text-sm leading-relaxed"
                  style={{ color: theme.inkMuted }}
                >
                  {totalCharts === 0
                    ? '0 charts shared so far — we never fake numbers. Map your 2027 pillars and opt in to become contributor #1!'
                    : `Only ${totalCharts} ${totalCharts === 1 ? 'chart' : 'charts'} shared so far — every bar below is a real live count, never faked. Add your anonymous tags to help shape 2027 trends!`}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onGoBuilder}
              className="sketch-btn font-hand shrink-0 px-4 py-2 text-lg font-bold"
              style={primaryButtonStyle}
            >
              Be Among the First
            </button>
          </div>
        </SketchCard>
      ) : null}

      {/* Main Dashboard Grid: Top Pillars + Visual Themes */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Top 2027 Pillars (Hand-Drawn Horizontal Bar Chart) */}
        <SketchCard
          theme={theme}
          variant="default"
          as="section"
          className="p-5 sm:p-6 lg:col-span-8"
        >
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <h2
                className="font-hand text-2xl font-bold sm:text-3xl"
                style={{ color: theme.ink }}
              >
                Top 2027 Pillars
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: theme.inkMuted }}>
                Click any pillar to expand the most-picked starter habits under
                it.
              </p>
            </div>
            <SketchPill theme={theme} tone="muted">
              {PILLAR_CATEGORIES.length} categories
            </SketchPill>
          </div>

          <div className="space-y-3">
            {rankedPillars.map((entry, rankIndex) => {
              const { category, count, percent } = entry;
              const isExpanded = expandedCategories.has(category.id);
              const panelId = `pillar-habits-panel-${category.id}`;

              const barColor =
                count === 0
                  ? theme.dashedBorder
                  : rankIndex === 0
                    ? theme.accent
                    : rankIndex === 1
                      ? theme.gold
                      : rankIndex === 2
                        ? theme.sage
                        : theme.border;

              const rankedPresets = category.presets
                .map((preset, presetIndex) => ({
                  preset,
                  presetIndex,
                  count: getSafeCount(data.presets, preset.id),
                }))
                .sort((a, b) => {
                  if (b.count !== a.count) {
                    return b.count - a.count;
                  }
                  return a.presetIndex - b.presetIndex;
                });

              const chosenPresets = rankedPresets.filter((p) => p.count > 0);
              const maxPresetCount = chosenPresets[0]?.count ?? 0;

              return (
                <div
                  key={category.id}
                  data-testid={`pillar-row-${category.id}`}
                  className="sketch-border overflow-hidden transition-colors"
                  style={{
                    borderColor: isExpanded ? theme.accent : theme.border,
                    backgroundColor: isExpanded
                      ? theme.paperBg
                      : theme.cardBg,
                  }}
                >
                  <button
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => toggleCategory(category.id)}
                    className="flex w-full cursor-pointer items-center gap-3 px-3 py-2.5 text-left transition-colors hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-[-2px]"
                    style={{ color: theme.ink }}
                  >
                    <span
                      className="font-hand w-6 shrink-0 text-center text-base font-bold"
                      style={{
                        color:
                          count > 0 && rankIndex < 3
                            ? theme.accent
                            : theme.inkMuted,
                      }}
                    >
                      #{rankIndex + 1}
                    </span>

                    <StickmanArt
                      kind={category.id}
                      accent={theme.accent}
                      gold={theme.gold}
                      className="h-11 w-11 shrink-0 sm:h-12 sm:w-12"
                    />

                    <div className="min-w-0 flex-1">
                      <SketchProgressBar
                        theme={theme}
                        value={percent}
                        max={100}
                        label={category.label}
                        showValueText={`${percent}% · ${count.toLocaleString()}`}
                        color={barColor}
                        height="md"
                      />
                    </div>

                    <span
                      className="sketch-pill shrink-0 px-2.5 py-0.5 text-[11px] font-semibold"
                      style={{
                        borderColor: isExpanded
                          ? theme.accent
                          : theme.dashedBorder,
                        backgroundColor: isExpanded
                          ? theme.centerCellBg
                          : theme.paperBg,
                        color: isExpanded ? theme.ink : theme.inkMuted,
                      }}
                    >
                      {isExpanded ? 'Hide ▴' : 'Habits ▾'}
                    </span>
                  </button>

                  {isExpanded ? (
                    <div
                      id={panelId}
                      data-testid={`pillar-habits-${category.id}`}
                      className="border-t border-dashed px-4 py-3.5"
                      style={{
                        borderColor: theme.dashedBorder,
                        backgroundColor:
                          theme.blockTints[rankIndex % theme.blockTints.length],
                      }}
                    >
                      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                        <h3
                          className="font-hand text-lg font-bold"
                          style={{ color: theme.ink }}
                        >
                          Top starter habits in {category.label}
                        </h3>
                        <span
                          className="text-xs font-medium"
                          style={{ color: theme.inkMuted }}
                        >
                          {chosenPresets.length > 0
                            ? `${chosenPresets.length} of ${category.presets.length} starter chips picked`
                            : 'Starter chip tallies'}
                        </span>
                      </div>

                      {chosenPresets.length > 0 ? (
                        <ul className="space-y-2.5">
                          {chosenPresets.map((item) => {
                            const presetPctOfCharts = getPercentage(
                              item.count,
                              totalCharts
                            );
                            return (
                              <li
                                key={item.preset.id}
                                data-testid={`habit-item-${item.preset.id}`}
                                className="space-y-1"
                              >
                                <SketchProgressBar
                                  theme={theme}
                                  value={item.count}
                                  max={Math.max(1, maxPresetCount)}
                                  label={item.preset.label}
                                  showValueText={`${item.count.toLocaleString()} (${presetPctOfCharts}%)`}
                                  color={theme.sage}
                                  height="sm"
                                />
                              </li>
                            );
                          })}
                        </ul>
                      ) : (
                        <div className="space-y-2.5">
                          <p
                            className="text-xs leading-relaxed"
                            style={{ color: theme.inkMuted }}
                          >
                            No starter habit chips logged under this pillar yet
                            — visitors may have written private custom habits
                            (which stay strictly on their device).
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {category.presets.map((preset) => (
                              <SketchPill
                                key={preset.id}
                                theme={theme}
                                tone="muted"
                              >
                                {preset.label}
                              </SketchPill>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </SketchCard>

        {/* Right Rail: Favorite Visual Themes + Privacy Card */}
        <div className="space-y-6 lg:col-span-4">
          <SketchCard
            theme={theme}
            variant="default"
            as="section"
            data-testid="themes-breakdown"
            className="p-5 sm:p-6"
          >
            <div className="mb-4">
              <h2
                className="font-hand text-2xl font-bold"
                style={{ color: theme.ink }}
              >
                Favorite Visual Themes
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: theme.inkMuted }}>
                Which sketchbook style people picked for 2027.
              </p>
            </div>

            <div className="space-y-4">
              {rankedThemes.map(({ spec, count, percent }) => {
                const barColor =
                  count === 0
                    ? theme.dashedBorder
                    : spec.id === 'zine'
                      ? theme.ink
                      : spec.accent;

                return (
                  <div
                    key={spec.id}
                    data-testid={`theme-row-${spec.id}`}
                    className="flex items-start gap-3"
                  >
                    {/* Miniature paper swatch */}
                    <div
                      aria-hidden="true"
                      className="sketch-border relative mt-0.5 flex h-9 w-9 shrink-0 flex-col items-center justify-center gap-1"
                      style={{
                        backgroundColor: spec.paperBg,
                        borderColor: spec.border,
                      }}
                    >
                      <span
                        className="h-1 w-4 rounded-full"
                        style={{ backgroundColor: spec.ink }}
                      />
                      <span
                        className="h-1.5 w-3 rounded-full"
                        style={{ backgroundColor: spec.accent }}
                      />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <SketchProgressBar
                        theme={theme}
                        value={percent}
                        max={100}
                        label={spec.name}
                        showValueText={`${percent}% · ${count.toLocaleString()}`}
                        color={barColor}
                        height="sm"
                      />
                      <p
                        className="text-[11px] leading-snug"
                        style={{ color: theme.inkMuted }}
                      >
                        {spec.tagline}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </SketchCard>

          <SketchCard
            theme={theme}
            variant="dashed"
            as="aside"
            className="space-y-3 p-5"
          >
            <h3
              className="font-hand text-xl font-bold"
              style={{ color: theme.ink }}
            >
              Why these trends stay private
            </h3>
            <ul
              className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed"
              style={{ color: theme.inkMuted }}
            >
              <li>
                Only opt-in allowlisted pillar tags, starter habit IDs, and
                theme choices are tallied.
              </li>
              <li>
                Anything custom you type stays 100% in your own browser&apos;s
                localStorage.
              </li>
              <li>
                Counts refresh every 60 seconds so the free counter stays fast
                for everyone.
              </li>
            </ul>
            <button
              type="button"
              onClick={onGoBuilder}
              className="sketch-btn w-full py-2 text-xs font-semibold"
              style={secondaryButtonStyle}
            >
              Open 9×9 Mandala Builder →
            </button>
          </SketchCard>
        </div>
      </div>
    </div>
  );
}
