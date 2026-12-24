import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type JSX } from 'react';
import { ExportModal } from './components/ExportModal';
import { Header, type AppRoute } from './components/Header';
import { HowItWorksModal } from './components/HowItWorksModal';
import type { ActiveBlockId } from './components/MiniMapNav';
import { I18nProvider, useI18n } from './i18n/I18nContext';
import { BuilderPage, type BuilderViewMode } from './pages/BuilderPage';
import { HomePage } from './pages/HomePage';
import { InsightsPage } from './pages/InsightsPage';
import { CATEGORY_BY_ID, EXAMPLE_CHART_2027 } from './shared/catalog';
import { buildOhtaniMandalaState, type OhtaniChartLang } from './shared/ohtaniChart';
import {
  applyStarterPreset,
  clearContributedReceipt,
  countBlockFilled,
  countTotalHabits,
  createEmptyChart,
  hasContributedReceipt,
  loadChartFromStorage,
  saveChartToStorage,
  setHabitText,
  setPillarCategory,
  syncPillarTitle,
} from './shared/chartState';
import { THEMES } from './shared/themes';
import type { CategoryId, MandalaChartState, ThemeId } from './shared/types';

function readRouteFromLocation(): AppRoute {
  if (typeof window === 'undefined') {
    return 'home';
  }
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  if (path === '/builder') {
    return 'builder';
  }
  if (path === '/insights') {
    return 'insights';
  }
  return 'home';
}

function hasAnyDraftContent(state: MandalaChartState): boolean {
  if (state.subtitle.trim().length > 0) {
    return true;
  }
  return state.pillars.some(
    (pillar) =>
      pillar.title.trim().length > 0 ||
      pillar.categoryId !== 'other' ||
      countBlockFilled(pillar) > 0
  );
}

function cloneExampleChart(theme: ThemeId): MandalaChartState {
  return {
    ...EXAMPLE_CHART_2027,
    theme,
    pillars: EXAMPLE_CHART_2027.pillars.map((pillar) => ({
      ...pillar,
      habits: pillar.habits.map((habit) => ({ ...habit })),
    })) as MandalaChartState['pillars'],
  };
}

function AppShell(): JSX.Element {
  const { locale, t, getCategoryLabel, getPresetLabel } = useI18n();
  const [state, setState] = useState<MandalaChartState>(() =>
    loadChartFromStorage()
  );
  const [route, setRoute] = useState<AppRoute>(readRouteFromLocation);
  const [builderInitialBlock, setBuilderInitialBlock] = useState<ActiveBlockId>('center');
  const [builderInitialViewMode, setBuilderInitialViewMode] = useState<BuilderViewMode>('focus');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [exportOpen, setExportOpen] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [hasContributed, setHasContributed] = useState<boolean>(() =>
    hasContributedReceipt()
  );

  const isFirstRenderRef = useRef(true);
  const theme = THEMES[state.theme] ?? THEMES.notebook;
  const totalHabits = useMemo(() => countTotalHabits(state), [state]);
  const hasDraft = useMemo(() => hasAnyDraftContent(state), [state]);

  // Client-side SPA routing via popstate
  useEffect(() => {
    const handlePopState = () => {
      setRoute(readRouteFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetPath =
      nextRoute === 'insights'
        ? '/insights'
        : nextRoute === 'builder'
          ? '/builder'
          : '/';
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo(0, 0);
    }
  }, []);

  // Debounced (~300ms) localStorage persistence
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    setSaveStatus('saving');
    const timer = window.setTimeout(() => {
      saveChartToStorage(state);
      setSaveStatus('saved');
    }, 300);

    return () => window.clearTimeout(timer);
  }, [state]);

  const handleSelectTheme = useCallback((themeId: ThemeId) => {
    setState((prev) => ({ ...prev, theme: themeId }));
  }, []);

  const handleSubtitleChange = useCallback((subtitle: string) => {
    setState((prev) => ({ ...prev, subtitle }));
  }, []);

  const handlePillarTitleChange = useCallback(
    (pillarIndex: number, title: string) => {
      setState((prev) => syncPillarTitle(prev, pillarIndex, title));
    },
    []
  );

  const handleSelectCategory = useCallback(
    (pillarIndex: number, categoryId: CategoryId) => {
      setState((prev) => {
        const current = prev.pillars[pillarIndex];
        const prevCatSpec = CATEGORY_BY_ID.get(current.categoryId);
        const prevLocalizedLabel = getCategoryLabel(current.categoryId);
        const trimmedTitle = current.title.trim();
        const isDefaultTitle =
          trimmedTitle === '' ||
          (prevCatSpec && trimmedTitle === prevCatSpec.label) ||
          trimmedTitle === prevLocalizedLabel;

        let next = setPillarCategory(prev, pillarIndex, categoryId, false);
        if (isDefaultTitle && categoryId !== 'other') {
          next = syncPillarTitle(next, pillarIndex, getCategoryLabel(categoryId));
        }
        return next;
      });
    },
    [getCategoryLabel]
  );

  const handleApplyCategories = useCallback(
    (categories: CategoryId[]): number => {
      const firstEmptySlot = state.pillars.findIndex(
        (pillar) =>
          pillar.title.trim().length === 0 &&
          pillar.categoryId === 'other' &&
          countBlockFilled(pillar) === 0
      );
      setState((prev) => {
        let next = prev;
        let catCursor = 0;
        for (let slot = 0; slot < 8 && catCursor < categories.length; slot++) {
          const pillar = next.pillars[slot];
          const isSlotEmpty =
            pillar.title.trim().length === 0 &&
            pillar.categoryId === 'other' &&
            countBlockFilled(pillar) === 0;
          if (!isSlotEmpty) {
            continue;
          }
          const catId = categories[catCursor];
          catCursor += 1;
          next = setPillarCategory(next, slot, catId, false);
          next = syncPillarTitle(next, slot, getCategoryLabel(catId));
        }
        return next;
      });
      return firstEmptySlot === -1 ? 0 : firstEmptySlot;
    },
    [getCategoryLabel, state.pillars]
  );

  const handleHabitChange = useCallback(
    (pillarIndex: number, habitIndex: number, text: string) => {
      setState((prev) => setHabitText(prev, pillarIndex, habitIndex, text));
    },
    []
  );

  const handleApplyPreset = useCallback(
    (pillarIndex: number, presetId: string) => {
      setState((prev) =>
        applyStarterPreset(prev, pillarIndex, presetId, getPresetLabel(presetId))
      );
    },
    [getPresetLabel]
  );

  const handleLoadExample = useCallback(() => {
    setState((prev) => {
      const base = cloneExampleChart(prev.theme);
      const next: MandalaChartState =
        locale === 'bm'
          ? {
              ...base,
              subtitle: t.exampleSubtitle,
              pillars: base.pillars.map((pillar) => ({
                ...pillar,
                title: t.categories[pillar.categoryId]?.label ?? pillar.title,
                habits: pillar.habits.map((habit) => ({
                  ...habit,
                  text: habit.presetId
                    ? (t.presets[habit.presetId] ?? habit.text)
                    : (t.exampleCustom[habit.text] ?? habit.text),
                })),
              })) as MandalaChartState['pillars'],
            }
          : base;
      saveChartToStorage(next);
      return next;
    });
    setSaveStatus('saved');
  }, [locale, t]);

  const handleLoadOhtaniExample = useCallback(
    (lang?: OhtaniChartLang) => {
      const targetLang: OhtaniChartLang = lang ?? locale;
      setState((prev) => {
        const next = buildOhtaniMandalaState(prev.theme, targetLang);
        saveChartToStorage(next);
        return next;
      });
      setSaveStatus('saved');
    },
    [locale]
  );

  const handleLoadOhtaniFromHome = useCallback(
    (lang: OhtaniChartLang) => {
      handleLoadOhtaniExample(lang);
      setBuilderInitialBlock('center');
      setBuilderInitialViewMode('full');
      navigate('builder');
    },
    [handleLoadOhtaniExample, navigate]
  );

  const handleStartBuilder = useCallback(
    (initialBlock: ActiveBlockId = 'center') => {
      if (typeof initialBlock === 'number') {
        const samplePillar = EXAMPLE_CHART_2027.pillars[initialBlock];
        if (samplePillar) {
          setState((prev) => {
            const target = prev.pillars[initialBlock];
            const isTargetEmpty =
              target.title.trim().length === 0 &&
              target.categoryId === 'other' &&
              countBlockFilled(target) === 0;
            if (!isTargetEmpty) {
              return prev;
            }
            let next = setPillarCategory(
              prev,
              initialBlock,
              samplePillar.categoryId,
              false
            );
            next = syncPillarTitle(
              next,
              initialBlock,
              getCategoryLabel(samplePillar.categoryId)
            );
            return next;
          });
        }
      }
      setBuilderInitialBlock(initialBlock);
      setBuilderInitialViewMode('focus');
      navigate('builder');
    },
    [getCategoryLabel, navigate]
  );

  const handleTryExampleFromHome = useCallback(() => {
    if (!hasDraft) {
      handleLoadExample();
    }
    setBuilderInitialBlock('center');
    setBuilderInitialViewMode('focus');
    navigate('builder');
  }, [hasDraft, handleLoadExample, navigate]);

  const handleClearChart = useCallback(() => {
    clearContributedReceipt();
    setHasContributed(false);
    setState((prev) => {
      const next = createEmptyChart(prev.theme);
      saveChartToStorage(next);
      return next;
    });
    setSaveStatus('saved');
  }, []);

  const handleContributeSuccess = useCallback(() => {
    setHasContributed(true);
  }, []);

  const rootStyle: CSSProperties = {
    color: theme.ink,
    ['--paper-bg' as string]: theme.paperBg,
    ['--ink-color' as string]: theme.ink,
    ['--ink-muted' as string]: theme.inkMuted,
    ['--accent-primary' as string]: theme.accent,
    ['--accent-gold' as string]: theme.gold,
    ['--accent-sage' as string]: theme.sage,
    ['--ink-shadow' as string]: theme.isDark
      ? 'rgba(0, 0, 0, 0.45)'
      : 'rgba(22, 33, 62, 0.18)',
  };

  return (
    <div
      data-testid="app-root"
      className={`${theme.paperClass} min-h-screen flex flex-col transition-colors duration-200`}
      style={rootStyle}
    >
      <Header
        theme={theme}
        activeRoute={route}
        totalHabits={totalHabits}
        onNavigate={navigate}
        onOpenHowItWorks={() => setHowItWorksOpen(true)}
        onOpenExport={() => setExportOpen(true)}
      />

      <main className="flex-1">
        {route === 'home' ? (
          <HomePage
            theme={theme}
            activeTheme={state.theme}
            totalHabits={totalHabits}
            hasDraft={hasDraft}
            onSelectTheme={handleSelectTheme}
            onStartBuilder={handleStartBuilder}
            onTryExample={handleTryExampleFromHome}
            onLoadOhtaniExample={handleLoadOhtaniFromHome}
            onGoInsights={() => navigate('insights')}
          />
        ) : route === 'insights' ? (
          <InsightsPage
            theme={theme}
            onGoBuilder={() => handleStartBuilder('center')}
          />
        ) : (
          <BuilderPage
            state={state}
            theme={theme}
            saveStatus={saveStatus}
            hasContributed={hasContributed}
            initialBlock={builderInitialBlock}
            initialViewMode={builderInitialViewMode}
            onSelectTheme={handleSelectTheme}
            onSubtitleChange={handleSubtitleChange}
            onPillarTitleChange={handlePillarTitleChange}
            onSelectCategory={handleSelectCategory}
            onApplyCategories={handleApplyCategories}
            onHabitChange={handleHabitChange}
            onApplyPreset={handleApplyPreset}
            onLoadExample={handleLoadExample}
            onLoadOhtaniExample={() => handleLoadOhtaniExample()}
            onClearChart={handleClearChart}
            onOpenExport={() => setExportOpen(true)}
            onGoInsights={() => navigate('insights')}
            onContributeSuccess={handleContributeSuccess}
          />
        )}
      </main>

      <footer
        className="mt-8 border-t border-dashed py-4 px-4 text-center text-xs"
        style={{
          borderColor: theme.dashedBorder,
          color: theme.inkMuted,
        }}
      >
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span className="font-hand text-sm font-bold" style={{ color: theme.ink }}>
            {t.footer.title}
          </span>
          <span aria-hidden="true">·</span>
          <span>{t.footer.noLogin}</span>
          <span aria-hidden="true">·</span>
          <span>{t.footer.zeroText}</span>
        </div>
      </footer>

      <HowItWorksModal
        open={howItWorksOpen}
        onClose={() => setHowItWorksOpen(false)}
        theme={theme}
        onLoadExample={route === 'builder' ? handleLoadExample : undefined}
      />

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        state={state}
        onContributeSuccess={handleContributeSuccess}
      />
    </div>
  );
}

export default function App(): JSX.Element {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  );
}
