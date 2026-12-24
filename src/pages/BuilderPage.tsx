import { useEffect, useMemo, useRef, useState, type JSX } from 'react';
import { CenterBlock } from '../components/CenterBlock';
import { FocusedBlockEditor } from '../components/FocusedBlockEditor';
import { FullMandalaGrid } from '../components/FullMandalaGrid';
import { MiniMapNav, type ActiveBlockId } from '../components/MiniMapNav';
import { QuickStartPicker } from '../components/QuickStartPicker';
import { TRANSLATIONS, useI18n } from '../i18n/I18nContext';
import {
  buildAnonymousPayload,
  countBlockFilled,
  countTotalHabits,
  hasContributedReceipt,
  markContributedReceipt,
} from '../shared/chartState';
import { THEME_LIST, type ThemeSpec } from '../shared/themes';
import type { CategoryId, MandalaChartState, ThemeId } from '../shared/types';

export type BuilderViewMode = 'full' | 'focus';

export interface BuilderPageProps {
  state: MandalaChartState;
  theme: ThemeSpec;
  saveStatus: 'saved' | 'saving';
  hasContributed: boolean;
  initialBlock?: ActiveBlockId;
  initialViewMode?: BuilderViewMode;
  onSelectTheme: (themeId: ThemeId) => void;
  onSubtitleChange: (subtitle: string) => void;
  onPillarTitleChange: (pillarIndex: number, title: string) => void;
  onSelectCategory: (pillarIndex: number, categoryId: CategoryId) => void;
  onApplyCategories: (categories: CategoryId[]) => number;
  onHabitChange: (pillarIndex: number, habitIndex: number, text: string) => void;
  onApplyPreset: (pillarIndex: number, presetId: string) => void;
  onLoadExample: () => void;
  onLoadOhtaniExample?: () => void;
  onClearChart: () => void;
  onOpenExport: () => void;
  onGoInsights: () => void;
  onContributeSuccess: () => void;
}

type PendingConfirm = 'example' | 'ohtani' | 'clear' | null;
type OpenMenu = 'paper' | 'more' | null;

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

export function BuilderPage({
  state,
  theme,
  saveStatus,
  hasContributed,
  initialBlock = 'center',
  initialViewMode = 'focus',
  onSelectTheme,
  onSubtitleChange,
  onPillarTitleChange,
  onSelectCategory,
  onApplyCategories,
  onHabitChange,
  onApplyPreset,
  onLoadExample,
  onLoadOhtaniExample,
  onClearChart,
  onGoInsights,
  onContributeSuccess,
}: BuilderPageProps): JSX.Element {
  const { t, getThemeName, getThemeTagline } = useI18n();
  const [viewMode, setViewMode] = useState<BuilderViewMode>(initialViewMode);
  const [activeBlock, setActiveBlock] = useState<ActiveBlockId>(initialBlock);
  const [setupDismissed, setSetupDismissed] = useState<boolean>(
    () => initialBlock !== 'center' || initialViewMode === 'full'
  );
  const [pickingMoreAreas, setPickingMoreAreas] = useState(false);
  const [openMenu, setOpenMenu] = useState<OpenMenu>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm>(null);
  const [isContributing, setIsContributing] = useState(false);
  const [contributeError, setContributeError] = useState<string | null>(null);
  const submittingRef = useRef(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setActiveBlock(initialBlock);
    if (initialBlock !== 'center' || initialViewMode === 'full') {
      setSetupDismissed(true);
      setPickingMoreAreas(false);
    }
  }, [initialBlock, initialViewMode]);

  useEffect(() => {
    if (initialViewMode === 'full') {
      setViewMode('full');
    }
  }, [initialViewMode]);

  // Close toolbar dropdowns on outside click or Escape
  useEffect(() => {
    if (!openMenu) {
      return;
    }
    const handlePointerDown = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setOpenMenu(null);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenMenu(null);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openMenu]);

  const totalHabits = useMemo(() => countTotalHabits(state), [state]);
  const anonymousPayload = useMemo(
    () => buildAnonymousPayload(state, TRANSLATIONS.bm.presets),
    [state]
  );
  const userHasContent = useMemo(() => hasAnyUserContent(state), [state]);

  const emptySlotCount = useMemo(
    () =>
      state.pillars.filter(
        (pillar) =>
          pillar.title.trim().length === 0 &&
          pillar.categoryId === 'other' &&
          countBlockFilled(pillar) === 0
      ).length,
    [state.pillars]
  );

  const existingCategories = useMemo(() => {
    const set = new Set<CategoryId>();
    for (const pillar of state.pillars) {
      if (pillar.categoryId !== 'other') {
        set.add(pillar.categoryId);
      }
    }
    return set;
  }, [state.pillars]);

  const showInitialQuickStart =
    viewMode === 'focus' &&
    activeBlock === 'center' &&
    !userHasContent &&
    !setupDismissed;

  const showQuickStart = showInitialQuickStart || pickingMoreAreas;

  const handleZoomPillar = (pillarIndex: number) => {
    setSetupDismissed(true);
    setPickingMoreAreas(false);
    setActiveBlock(pillarIndex);
    setViewMode('focus');
  };

  const handleQuickStartComplete = (selected: CategoryId[]) => {
    const firstSlot = onApplyCategories(selected);
    setSetupDismissed(true);
    setPickingMoreAreas(false);
    if (firstSlot >= 0) {
      setActiveBlock(firstSlot);
    }
  };

  const handleRequestLoadExample = () => {
    setOpenMenu(null);
    if (!userHasContent) {
      onLoadExample();
      setSetupDismissed(true);
      setPickingMoreAreas(false);
      setPendingConfirm(null);
      return;
    }
    setPendingConfirm('example');
  };

  const handleConfirmLoadExample = () => {
    onLoadExample();
    setSetupDismissed(true);
    setPickingMoreAreas(false);
    setPendingConfirm(null);
  };

  const handleRequestLoadOhtani = () => {
    setOpenMenu(null);
    if (!onLoadOhtaniExample) {
      return;
    }
    if (!userHasContent) {
      onLoadOhtaniExample();
      setSetupDismissed(true);
      setPickingMoreAreas(false);
      setViewMode('full');
      setPendingConfirm(null);
      return;
    }
    setPendingConfirm('ohtani');
  };

  const handleConfirmLoadOhtani = () => {
    onLoadOhtaniExample?.();
    setSetupDismissed(true);
    setPickingMoreAreas(false);
    setViewMode('full');
    setPendingConfirm(null);
  };

  const handleRequestClear = () => {
    setOpenMenu(null);
    setPendingConfirm('clear');
  };

  const handleConfirmClear = () => {
    onClearChart();
    setActiveBlock('center');
    setSetupDismissed(true);
    setPickingMoreAreas(false);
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
        setContributeError(t.builder.contributeErrorBusy);
      }
    } catch {
      setContributeError(t.builder.contributeErrorOffline);
    } finally {
      submittingRef.current = false;
      setIsContributing(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-6 py-4 sm:py-6 space-y-5">
      {/* Slim Single-Row Workspace Bar */}
      <div
        ref={menuContainerRef}
        className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-dashed"
        style={{ borderColor: theme.dashedBorder }}
      >
        {/* Left: View Switcher (3x3 Focus vs Full 9x9) */}
        <div
          role="group"
          aria-label={t.builder.viewModeAria}
          className="inline-flex items-center gap-1 rounded-xl border p-1"
          style={{
            backgroundColor: theme.cardBg,
            borderColor: theme.dashedBorder,
          }}
        >
          <button
            type="button"
            aria-pressed={viewMode === 'focus'}
            onClick={() => setViewMode('focus')}
            className="rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer"
            style={{
              backgroundColor:
                viewMode === 'focus' ? theme.centerBg : 'transparent',
              color: viewMode === 'focus' ? theme.ink : theme.inkMuted,
            }}
          >
            {t.builder.focus3x3}
          </button>
          <button
            type="button"
            aria-pressed={viewMode === 'full'}
            onClick={() => {
              setSetupDismissed(true);
              setPickingMoreAreas(false);
              setViewMode('full');
            }}
            className="rounded-lg px-3 py-1 text-xs font-bold transition-colors cursor-pointer"
            style={{
              backgroundColor:
                viewMode === 'full' ? theme.centerBg : 'transparent',
              color: viewMode === 'full' ? theme.ink : theme.inkMuted,
            }}
          >
            <span className="hidden lg:inline">{t.builder.full9x9Desktop}</span>
            <span className="lg:hidden">{t.builder.full9x9Mobile}</span>
          </button>
        </div>

        {/* Right: Quiet Progress + Paper Style Popover + Options Popover */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold tabular-nums">
            <span style={{ color: theme.ink }}>
              {t.builder.habitsProgress(totalHabits)}
            </span>
            <span aria-hidden="true" style={{ color: theme.dashedBorder }}>
              ·
            </span>
            <span
              role="status"
              aria-live="polite"
              style={{ color: theme.inkMuted }}
            >
              {saveStatus === 'saving'
                ? t.builder.savingLocally
                : t.builder.autoSavedLocally}
            </span>
          </div>

          {/* Paper Style Dropdown */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'paper'}
              aria-haspopup="true"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'paper' ? null : 'paper'))
              }
              className="sketch-pill inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold cursor-pointer"
              style={{
                backgroundColor:
                  openMenu === 'paper' ? theme.centerBg : theme.cardBg,
                color: theme.ink,
                borderColor:
                  openMenu === 'paper' ? theme.accent : theme.dashedBorder,
              }}
            >
              <span
                aria-hidden="true"
                className="w-3 h-3 rounded-xs border shrink-0"
                style={{
                  backgroundColor: theme.paperBg,
                  borderColor: theme.border,
                }}
              />
              <span>{t.builder.paperStyleBtn}</span>
              <span aria-hidden="true">▾</span>
            </button>

            {openMenu === 'paper' ? (
              <div
                role="group"
                aria-label={t.themePicker.groupAria}
                className="sketch-border sketch-shadow absolute right-0 mt-2 w-64 p-2 z-40 space-y-1"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                }}
              >
                {THEME_LIST.map((option) => {
                  const isSelected = option.id === state.theme;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={isSelected}
                      title={getThemeTagline(option.id)}
                      onClick={() => {
                        onSelectTheme(option.id);
                        setOpenMenu(null);
                      }}
                      className="w-full rounded-lg px-2.5 py-2 text-left flex items-center gap-2.5 text-xs font-bold transition-colors cursor-pointer"
                      style={{
                        backgroundColor: isSelected
                          ? theme.centerBg
                          : 'transparent',
                        color: theme.ink,
                      }}
                    >
                      <span
                        aria-hidden="true"
                        className="relative inline-flex items-center justify-center w-4 h-4 rounded-xs border overflow-hidden shrink-0"
                        style={{
                          backgroundColor: option.paperBg,
                          borderColor: option.border,
                        }}
                      >
                        <span
                          className="w-1.5 h-1.5 rounded-full"
                          style={{ backgroundColor: option.ink }}
                        />
                        <span
                          className="absolute bottom-0 right-0 w-2 h-1.5"
                          style={{ backgroundColor: option.accent }}
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="truncate">{getThemeName(option.id)}</div>
                        <div
                          className="text-[11px] font-normal truncate"
                          style={{ color: theme.inkMuted }}
                        >
                          {getThemeTagline(option.id)}
                        </div>
                      </div>
                      {isSelected ? (
                        <span style={{ color: theme.accent }}>✓</span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ) : null}
          </div>

          {/* Options Dropdown (Load Example / Clear Chart) */}
          <div className="relative">
            <button
              type="button"
              aria-expanded={openMenu === 'more'}
              aria-haspopup="true"
              onClick={() =>
                setOpenMenu((prev) => (prev === 'more' ? null : 'more'))
              }
              className="sketch-pill inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold cursor-pointer"
              style={{
                backgroundColor:
                  openMenu === 'more' ? theme.centerBg : theme.cardBg,
                color: theme.ink,
                borderColor:
                  openMenu === 'more' ? theme.accent : theme.dashedBorder,
              }}
            >
              <span>{t.builder.moreMenuBtn}</span>
              <span aria-hidden="true">▾</span>
            </button>

            {openMenu === 'more' ? (
              <div
                className="sketch-border sketch-shadow absolute right-0 mt-2 w-48 p-1.5 z-40 space-y-1"
                style={{
                  backgroundColor: theme.cardBg,
                  borderColor: theme.border,
                }}
              >
                <button
                  type="button"
                  onClick={handleRequestLoadExample}
                  className="w-full rounded-lg px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer hover:opacity-85"
                  style={{ color: theme.ink }}
                >
                  {t.builder.loadExample}
                </button>
                {onLoadOhtaniExample ? (
                  <button
                    type="button"
                    onClick={handleRequestLoadOhtani}
                    className="w-full rounded-lg px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer hover:opacity-85"
                    style={{ color: theme.accent }}
                  >
                    {t.builder.loadOhtaniExample}
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={handleRequestClear}
                  className="w-full rounded-lg px-3 py-2 text-left text-xs font-bold transition-colors cursor-pointer hover:opacity-85"
                  style={{ color: theme.inkMuted }}
                >
                  {t.builder.clearChart}
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Inline Confirmation Banners */}
      {pendingConfirm === 'example' ? (
        <div
          role="alert"
          className="sketch-border px-4 py-3 flex flex-wrap items-center justify-between gap-2.5"
          style={{
            backgroundColor: theme.centerBg,
            borderColor: theme.accent,
            color: theme.ink,
          }}
        >
          <span className="text-xs sm:text-sm font-semibold">
            {t.builder.confirmExampleMsg}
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
              {t.builder.confirmExampleYes}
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
              {t.builder.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {pendingConfirm === 'ohtani' ? (
        <div
          role="alert"
          className="sketch-border px-4 py-3 flex flex-wrap items-center justify-between gap-2.5"
          style={{
            backgroundColor: theme.centerBg,
            borderColor: theme.accent,
            color: theme.ink,
          }}
        >
          <span className="text-xs sm:text-sm font-semibold">
            {t.builder.confirmOhtaniMsg}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleConfirmLoadOhtani}
              className="sketch-btn px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: theme.accent,
                color: theme.isDark ? '#1E2226' : '#FFFFFF',
                borderColor: theme.border,
              }}
            >
              {t.builder.confirmOhtaniYes}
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
              {t.builder.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {pendingConfirm === 'clear' ? (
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
            {t.builder.confirmClearMsg}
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
              {t.builder.confirmClearYes}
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
              {t.builder.cancel}
            </button>
          </div>
        </div>
      ) : null}

      {/* Main Canvas Area */}
      {showQuickStart ? (
        <QuickStartPicker
          theme={theme}
          maxSelectable={pickingMoreAreas ? Math.max(1, emptySlotCount) : 8}
          isAddingMore={pickingMoreAreas}
          existingCategories={pickingMoreAreas ? existingCategories : undefined}
          onComplete={handleQuickStartComplete}
          onSkipBlank={() => {
            setSetupDismissed(true);
            setPickingMoreAreas(false);
          }}
          onLoadExample={pickingMoreAreas ? undefined : handleRequestLoadExample}
        />
      ) : viewMode === 'full' ? (
        <FullMandalaGrid
          state={state}
          theme={theme}
          onSubtitleChange={onSubtitleChange}
          onPillarTitleChange={onPillarTitleChange}
          onHabitChange={onHabitChange}
          onZoomPillar={handleZoomPillar}
        />
      ) : activeBlock === 'center' ? (
        /* Centered 3x3 Overview without a duplicate MiniMapNav beside it */
        <div className="mx-auto max-w-3xl">
          <CenterBlock
            state={state}
            theme={theme}
            onSubtitleChange={onSubtitleChange}
            onPillarTitleChange={onPillarTitleChange}
            onSelectPillar={(pillarIdx) => setActiveBlock(pillarIdx)}
            onOpenQuickPick={() => setPickingMoreAreas(true)}
          />
        </div>
      ) : (
        /* Zoomed Pillar Editor + Sticky 3x3 MiniMap Navigator */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-20">
            <MiniMapNav
              state={state}
              theme={theme}
              activeBlock={activeBlock}
              onSelectBlock={setActiveBlock}
            />
          </div>

          <div className="lg:col-span-8">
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
          </div>
        </div>
      )}

      {/* Quiet Opt-In Trends Strip (only shown once the user has started their chart) */}
      {userHasContent && !showQuickStart ? (
        <div
          className="rounded-xl border border-dashed px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            backgroundColor: hasContributed ? theme.centerBg : theme.cardBg,
            borderColor: theme.dashedBorder,
          }}
        >
          <div className="space-y-0.5 min-w-0">
            <div className="text-xs sm:text-sm font-bold" style={{ color: theme.ink }}>
              {hasContributed
                ? t.builder.contributeDoneTitle
                : t.builder.contributeOptTitle}
            </div>
            <p className="text-xs leading-relaxed" style={{ color: theme.inkMuted }}>
              {hasContributed ? (
                t.builder.contributeDoneBody
              ) : anonymousPayload ? (
                <>
                  {t.builder.contributeSendingOnly}
                  <code className="font-mono font-bold" style={{ color: theme.accent }}>
                    {anonymousPayload.pillars.join(', ')}
                  </code>
                  {anonymousPayload.presets.length > 0
                    ? t.builder.contributeStarterPreset(anonymousPayload.presets.length)
                    : ''}
                  {' · '}
                  {t.builder.contributeZeroBadge}.
                </>
              ) : (
                t.builder.contributeEmptyBody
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

          <div className="shrink-0">
            {hasContributed ? (
              <button
                type="button"
                onClick={onGoInsights}
                className="sketch-btn px-3.5 py-1.5 text-xs font-bold"
                style={{
                  backgroundColor: theme.sage,
                  color: theme.isDark ? '#1E2226' : '#FFFFFF',
                  borderColor: theme.border,
                }}
              >
                {t.builder.contributeSeeInsights}
              </button>
            ) : (
              <button
                type="button"
                disabled={!anonymousPayload || isContributing}
                onClick={handleStandaloneContribute}
                className="sketch-btn px-3.5 py-1.5 text-xs font-bold"
                style={{
                  backgroundColor: theme.paperBg,
                  color: theme.ink,
                  borderColor: theme.border,
                }}
              >
                {isContributing
                  ? t.builder.contributeSending
                  : t.builder.contributeBtn}
              </button>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
