import { useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { CenterBlock } from '../components/CenterBlock';
import { FocusedBlockEditor } from '../components/FocusedBlockEditor';
import { FullMandalaGrid } from '../components/FullMandalaGrid';
import { MiniMapNav, type ActiveBlockId } from '../components/MiniMapNav';
import { StickmanArt } from '../components/stickmen/StickmanArt';
import { ThemePicker } from '../components/ThemePicker';
import { SketchCard, SketchPill } from '../components/ui/SketchFrame';
import {
  buildAnonymousPayload,
  countBlockFilled,
  countTotalHabits,
  hasContributedReceipt,
  markContributedReceipt,
} from '../shared/chartState';
import type { ThemeSpec } from '../shared/themes';
import type { CategoryId, MandalaChartState, ThemeId } from '../shared/types';

export interface BuilderPageProps {
  state: MandalaChartState;
  theme: ThemeSpec;
  saveStatus: 'saved' | 'saving';
  hasContributed: boolean;
  initialBlock?: ActiveBlockId;
  onSelectTheme: (themeId: ThemeId) => void;
  onSubtitleChange: (subtitle: string) => void;
  onPillarTitleChange: (pillarIndex: number, title: string) => void;
  onSelectCategory: (pillarIndex: number, categoryId: CategoryId) => void;
  onHabitChange: (pillarIndex: number, habitIndex: number, text: string) => void;
  onApplyPreset: (pillarIndex: number, presetId: string) => void;
  onLoadExample: () => void;
  onClearChart: () => void;
  onOpenExport: () => void;
  onGoInsights: () => void;
  onContributeSuccess: () => void;
}

type ViewMode = 'full' | 'focus';
type PendingConfirm = 'example' | 'clear' | null;

function hasAnyUserContent(state: MandalaChartState): boolean {
  if (state.subtitle.trim().length > 0) {
    return true;
  }
  for (const pillar of state.pillars) {
    if (
      pillar.title.trim().length > 0 ||
      pillar.categoryId !== 'other' ||
      countBlockFilled(pillar) > 0
    ) {
      return true;
    }
  }
  return false;
}

function getInitialViewMode(): ViewMode {
  return 'focus';
}

export function BuilderPage({
  state,
  theme,
  saveStatus,
  hasContributed,
  initialBlock = 'center',
  onSelectTheme,
  onSubtitleChange,
  onPillarTitleChange,
  onSelectCategory,
  onHabitChange,
  onApplyPreset,
  onLoadExample,
  onClearChart,
  onOpenExport,
  onGoInsights,
  onContributeSuccess,
}: BuilderPageProps): JSX.Element {
  const [viewMode, setViewMode] = useState<ViewMode>(getInitialViewMode);
  const [activeBlock, setActiveBlock] = useState<ActiveBlockId>(initialBlock);

  useEffect(() => {
    setActiveBlock(initialBlock);
  }, [initialBlock]);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);
  const [isContributing, setIsContributing] = useState(false);
  const [contributeError, setContributeError] = useState<string | null>(null);
  const submittingRef = useRef(false);

  const totalHabits = useMemo(() => countTotalHabits(state), [state]);
  const completedPillars = useMemo(
    () => state.pillars.filter((pillar) => countBlockFilled(pillar) === 8).length,
    [state.pillars]
  );
  const anonymousPayload = useMemo(() => buildAnonymousPayload(state), [state]);
  const userHasContent = useMemo(() => hasAnyUserContent(state), [state]);

  const handleZoomPillar = (pillarIndex: number) => {
    setActiveBlock(pillarIndex);
    setViewMode('focus');
  };

  const handleRequestLoadExample = () => {
    if (!userHasContent) {
      onLoadExample();
      setPendingConfirm(null);
      return;
    }
    setPendingConfirm('example');
  };

  const handleConfirmLoadExample = () => {
    onLoadExample();
    setPendingConfirm(null);
  };

  const handleRequestClear = () => {
    setPendingConfirm('clear');
  };

  const handleConfirmClear = () => {
    onClearChart();
    setActiveBlock('center');
    setPendingConfirm(null);
  };

  const handleStandaloneContribute = async () => {
    if (
      submittingRef.current ||
      hasContributed ||
      hasContributedReceipt() ||
      !anonymousPayload
    ) {
      return;
    }
    submittingRef.current = true;
    setIsContributing(true);
    setContributeError(null);

    try {
      const response = await fetch('/api/contribute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(anonymousPayload),
      });
      if (response.ok) {
        markContributedReceipt();
        onContributeSuccess();
      } else {
        setContributeError(
          '2027 Trends is taking a quick breather — your chart is safely saved locally.'
        );
      }
    } catch {
      setContributeError(
        'Looks like you are offline — your chart stays safely saved in this browser.'
      );
    } finally {
      submittingRef.current = false;
      setIsContributing(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3 sm:px-6 py-4 sm:py-6 space-y-4 sm:space-y-5">
      {/* Workspace Toolbar: Theme Picker, View Switcher, Utility Actions & Auto-Save Badge */}
      <SketchCard
        theme={theme}
        variant="default"
        tint={theme.cardBg}
        className="p-3 sm:p-4 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ThemePicker
            activeTheme={state.theme}
            theme={theme}
            onSelectTheme={onSelectTheme}
          />

          {/* Auto-save indicator + completion pills */}
          <div className="flex flex-wrap items-center gap-2">
            <SketchPill
              theme={theme}
              tone={completedPillars === 8 ? 'gold' : 'sage'}
              active={completedPillars === 8}
            >
              {totalHabits}/64 habits · {completedPillars}/8 seals
            </SketchPill>
            <span
              role="status"
              aria-live="polite"
              className="sketch-pill px-2.5 py-1 text-xs font-semibold"
              style={{
                backgroundColor: theme.paperBg,
                color: theme.inkMuted,
                borderColor: theme.dashedBorder,
              }}
            >
              {saveStatus === 'saving'
                ? 'Saving locally...'
                : 'Auto-saved locally ✓'}
            </span>
          </div>
        </div>

        {/* Second toolbar row: View Toggle + Example/Clear actions */}
        <div
          className="flex flex-wrap items-center justify-between gap-2.5 pt-2.5 border-t border-dashed"
          style={{ borderColor: theme.dashedBorder }}
        >
          {/* View Mode Toggle */}
          <div
            role="group"
            aria-label="Mandala view mode"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'focus'}
              onClick={() => setViewMode('focus')}
              className="sketch-btn px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor:
                  viewMode === 'focus' ? theme.centerBg : theme.paperBg,
                color: theme.ink,
                borderColor:
                  viewMode === 'focus' ? theme.accent : theme.border,
              }}
            >
              Focus 3×3
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'full'}
              onClick={() => setViewMode('full')}
              className="sketch-btn px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor:
                  viewMode === 'full' ? theme.centerBg : theme.paperBg,
                color: theme.ink,
                borderColor:
                  viewMode === 'full' ? theme.accent : theme.border,
              }}
            >
              <span className="hidden lg:inline">Full 9×9 Grid</span>
              <span className="lg:hidden">Preview Full 9×9</span>
            </button>
            <span
              className="text-xs font-semibold hidden md:inline ml-1"
              style={{ color: theme.inkMuted }}
            >
              {viewMode === 'full'
                ? 'Edit any box inline, or click Zoom ↗ on a block for starter chips.'
                : 'Big cozy 3×3 cards with stickmen & 1-click starter habits.'}
            </span>
          </div>

          {/* Example & Clear buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRequestLoadExample}
              className="sketch-btn px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: theme.paperBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
            >
              Load Example
            </button>
            <button
              type="button"
              onClick={handleRequestClear}
              className="sketch-btn px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: theme.paperBg,
                color: theme.inkMuted,
                borderColor: theme.dashedBorder,
              }}
            >
              Clear Chart
            </button>
          </div>
        </div>

        {/* Inline Confirmation Banner (no jarring browser popups) */}
        {pendingConfirm === 'example' ? (
          <div
            role="alert"
            className="sketch-border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
            style={{
              backgroundColor: theme.centerBg,
              borderColor: theme.accent,
              color: theme.ink,
            }}
          >
            <span className="text-xs sm:text-sm font-semibold">
              Replace your current draft with the 2027 Example Chart?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmLoadExample}
                className="sketch-btn px-3 py-1 text-xs font-bold"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.isDark ? '#1E2226' : '#FFFFFF',
                  borderColor: theme.border,
                }}
              >
                Yes, load example
              </button>
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="sketch-btn px-3 py-1 text-xs font-bold"
                style={{
                  backgroundColor: theme.cardBg,
                  color: theme.ink,
                  borderColor: theme.border,
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}

        {pendingConfirm === 'clear' ? (
          <div
            role="alert"
            className="sketch-border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
            style={{
              backgroundColor: theme.centerCellBg,
              borderColor: theme.accent,
              color: theme.ink,
            }}
          >
            <span className="text-xs sm:text-sm font-semibold">
              Clear all 81 cells and start with a blank 2027 sheet?
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleConfirmClear}
                className="sketch-btn px-3 py-1 text-xs font-bold"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.isDark ? '#1E2226' : '#FFFFFF',
                  borderColor: theme.border,
                }}
              >
                Yes, clear chart
              </button>
              <button
                type="button"
                onClick={() => setPendingConfirm(null)}
                className="sketch-btn px-3 py-1 text-xs font-bold"
                style={{
                  backgroundColor: theme.cardBg,
                  color: theme.ink,
                  borderColor: theme.border,
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : null}
      </SketchCard>

      {/* Main Canvas Area: Full 9x9 Grid OR Focused 3x3 + MiniMapNav */}
      {viewMode === 'full' ? (
        <FullMandalaGrid
          state={state}
          theme={theme}
          onSubtitleChange={onSubtitleChange}
          onPillarTitleChange={onPillarTitleChange}
          onHabitChange={onHabitChange}
          onZoomPillar={handleZoomPillar}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          {/* 3x3 Mini-Map Navigator (top on mobile, sticky sidebar on desktop) */}
          <div className="lg:col-span-4 lg:sticky lg:top-20 space-y-3">
            <MiniMapNav
              state={state}
              theme={theme}
              activeBlock={activeBlock}
              onSelectBlock={setActiveBlock}
            />
            <div className="hidden lg:block">
              <SketchCard
                theme={theme}
                variant="dashed"
                tint={theme.paperBg}
                className="p-3 text-xs leading-relaxed"
              >
                <strong style={{ color: theme.ink }}>Tip:</strong> Fill all 8
                habits in any block to unlock a celebrating stickman &amp; stamp
                a vermilion seal on your <strong>2027</strong> core!
              </SketchCard>
            </div>
          </div>

          {/* Focused 3x3 Editor OR Center 2027 Core */}
          <div className="lg:col-span-8">
            {activeBlock === 'center' ? (
              <CenterBlock
                state={state}
                theme={theme}
                onSubtitleChange={onSubtitleChange}
                onPillarTitleChange={onPillarTitleChange}
                onSelectPillar={(pillarIdx) => setActiveBlock(pillarIdx)}
              />
            ) : (
              <FocusedBlockEditor
                pillarIndex={activeBlock}
                pillar={state.pillars[activeBlock]}
                theme={theme}
                onTitleChange={onPillarTitleChange}
                onSelectCategory={onSelectCategory}
                onHabitChange={onHabitChange}
                onApplyPreset={onApplyPreset}
                onBackToCenter={() => setActiveBlock('center')}
                onNavigatePillar={(nextIdx) => setActiveBlock(nextIdx)}
              />
            )}
          </div>
        </div>
      )}

      {/* Standalone Strict Opt-In Banner for 2027 Community Trends */}
      <SketchCard
        theme={theme}
        variant={hasContributed ? 'celebrate' : 'default'}
        tint={hasContributed ? theme.centerBg : theme.cardBg}
        className="p-4 sm:p-5"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <StickmanArt
              kind={hasContributed ? 'celebrate' : 'goal2027'}
              accent={theme.accent}
              gold={theme.gold}
              className="w-14 h-14 shrink-0"
              title={
                hasContributed
                  ? 'Stickman celebrating your anonymous contribution to 2027 Trends'
                  : 'Stickman inviting you to optionally add your categories to 2027 Trends'
              }
            />
            <div className="space-y-1 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3
                  className="font-hand text-xl font-bold leading-tight"
                  style={{ color: theme.ink }}
                >
                  {hasContributed
                    ? 'Counted in 2027 Trends ✓'
                    : 'Optional: Add your anonymous tags to 2027 Trends'}
                </h3>
                <SketchPill theme={theme} tone="muted">
                  0 custom words sent
                </SketchPill>
              </div>
              <p
                className="text-xs sm:text-sm leading-relaxed"
                style={{ color: theme.inkMuted }}
              >
                {hasContributed ? (
                  <>
                    Thank you! Only your allowlisted pillar categories &amp;
                    starter presets were counted once. Your personal notes never
                    left your browser.
                  </>
                ) : anonymousPayload ? (
                  <>
                    Nothing is shared unless you click the button. Sends only:{' '}
                    <code
                      className="font-mono font-bold"
                      style={{ color: theme.accent }}
                    >
                      {anonymousPayload.pillars.join(', ')}
                    </code>
                    {anonymousPayload.presets.length > 0
                      ? ` + ${anonymousPayload.presets.length} starter preset${anonymousPayload.presets.length === 1 ? '' : 's'}`
                      : ''}{' '}
                    (theme: <code className="font-mono">{anonymousPayload.theme}</code>).
                  </>
                ) : (
                  <>
                    Name at least one pillar or wake up a habit to optionally
                    contribute your anonymous category tags to 2027 Community
                    Insights.
                  </>
                )}
              </p>
              {contributeError ? (
                <p
                  role="alert"
                  className="text-xs font-semibold"
                  style={{ color: theme.accent }}
                >
                  {contributeError}
                </p>
              ) : null}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {hasContributed ? (
              <button
                type="button"
                onClick={onGoInsights}
                className="sketch-btn px-4 py-2 text-xs sm:text-sm font-bold"
                style={{
                  backgroundColor: theme.sage,
                  color: theme.isDark ? '#1E2226' : '#FFFFFF',
                  borderColor: theme.border,
                }}
              >
                See 2027 Insights →
              </button>
            ) : (
              <button
                type="button"
                disabled={!anonymousPayload || isContributing}
                onClick={handleStandaloneContribute}
                className="sketch-btn px-4 py-2 text-xs sm:text-sm font-bold"
                style={{
                  backgroundColor: theme.sage,
                  color: theme.isDark ? '#1E2226' : '#FFFFFF',
                  borderColor: theme.border,
                }}
              >
                {isContributing
                  ? 'Sending tags...'
                  : 'Count me in for 2027 Trends'}
              </button>
            )}
            <button
              type="button"
              onClick={onOpenExport}
              className="sketch-btn px-3.5 py-2 text-xs sm:text-sm font-bold"
              style={{
                backgroundColor: theme.paperBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
            >
              Export PNG / PDF
            </button>
          </div>
        </div>
      </SketchCard>
    </div>
  );
}
