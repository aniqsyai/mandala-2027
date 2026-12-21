import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type JSX } from 'react';
import { ExportModal } from './components/ExportModal';
import { Header, type AppRoute } from './components/Header';
import { HowItWorksModal } from './components/HowItWorksModal';
import { BuilderPage } from './pages/BuilderPage';
import { InsightsPage } from './pages/InsightsPage';
import { EXAMPLE_CHART_2027 } from './shared/catalog';
import {
  applyStarterPreset,
  clearContributedReceipt,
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
    return 'builder';
  }
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  return path === '/insights' ? 'insights' : 'builder';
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

export default function App(): JSX.Element {
  const [state, setState] = useState<MandalaChartState>(() =>
    loadChartFromStorage()
  );
  const [route, setRoute] = useState<AppRoute>(readRouteFromLocation);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving'>('saved');
  const [exportOpen, setExportOpen] = useState(false);
  const [howItWorksOpen, setHowItWorksOpen] = useState(false);
  const [hasContributed, setHasContributed] = useState<boolean>(() =>
    hasContributedReceipt()
  );

  const isFirstRenderRef = useRef(true);
  const theme = THEMES[state.theme] ?? THEMES.notebook;
  const totalHabits = useMemo(() => countTotalHabits(state), [state]);

  // Client-side SPA routing via popstate
  useEffect(() => {
    const handlePopState = () => {
      setRoute(readRouteFromLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetPath = nextRoute === 'insights' ? '/insights' : '/';
    if (typeof window !== 'undefined' && window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
      setState((prev) => setPillarCategory(prev, pillarIndex, categoryId, true));
    },
    []
  );

  const handleHabitChange = useCallback(
    (pillarIndex: number, habitIndex: number, text: string) => {
      setState((prev) => setHabitText(prev, pillarIndex, habitIndex, text));
    },
    []
  );

  const handleApplyPreset = useCallback(
    (pillarIndex: number, presetId: string) => {
      setState((prev) => applyStarterPreset(prev, pillarIndex, presetId));
    },
    []
  );

  const handleLoadExample = useCallback(() => {
    setState((prev) => {
      const next = cloneExampleChart(prev.theme);
      saveChartToStorage(next);
      return next;
    });
    setSaveStatus('saved');
  }, []);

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
      : 'rgba(31, 36, 33, 0.16)',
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
        {route === 'insights' ? (
          <InsightsPage
            theme={theme}
            onGoBuilder={() => navigate('builder')}
          />
        ) : (
          <BuilderPage
            state={state}
            theme={theme}
            saveStatus={saveStatus}
            hasContributed={hasContributed}
            onSelectTheme={handleSelectTheme}
            onSubtitleChange={handleSubtitleChange}
            onPillarTitleChange={handlePillarTitleChange}
            onSelectCategory={handleSelectCategory}
            onHabitChange={handleHabitChange}
            onApplyPreset={handleApplyPreset}
            onLoadExample={handleLoadExample}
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
            2027 Mandala Chart
          </span>
          <span aria-hidden="true">·</span>
          <span>No login · Auto-saved locally in your browser</span>
          <span aria-hidden="true">·</span>
          <span>Zero personal text ever sent</span>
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
