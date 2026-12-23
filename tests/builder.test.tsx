import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../src/App';
import { RECEIPT_KEY, STORAGE_KEY } from '../src/shared/chartState';

function skipQuickStartIfShown(): void {
  const skipBtn = screen.queryByRole('button', { name: /Skip and start blank/i });
  if (skipBtn) {
    fireEvent.click(skipBtn);
  }
}

describe('Mandala 2027 Builder UI & App Shell', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/builder');
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1280,
    });
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('guides first-time users through picking focus areas and opens their first pillar with starter ideas', () => {
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /What do you want to focus on in 2027\?/i })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Better Sleep/i }));
    fireEvent.click(screen.getByRole('button', { name: /Finances & Saving/i }));

    fireEvent.click(screen.getByRole('button', { name: /Start adding habits/i }));

    // Opens Pillar #1 (Better Sleep) directly with starter habits ready to tap
    expect((screen.getByLabelText('Pillar 1 title') as HTMLInputElement).value).toBe('Better Sleep');
    expect(screen.getByRole('button', { name: /In bed by 11pm/i })).toBeInTheDocument();
    expect(
      screen.getByRole('navigation', { name: /Mandala 3x3 block navigator/i })
    ).toBeInTheDocument();
  });

  it('switches themes via the Paper style dropdown and updates the root paper surface class', () => {
    render(<App />);

    const root = screen.getByTestId('app-root');
    expect(root.className).toContain('paper-notebook');

    fireEvent.click(screen.getByRole('button', { name: /Paper style/i }));
    fireEvent.click(screen.getByRole('button', { name: /Graph Paper/i }));
    expect(root.className).toContain('paper-graph');

    fireEvent.click(screen.getByRole('button', { name: /Paper style/i }));
    fireEvent.click(screen.getByRole('button', { name: /Chalkboard/i }));
    expect(root.className).toContain('paper-chalkboard');

    fireEvent.click(screen.getByRole('button', { name: /Paper style/i }));
    fireEvent.click(screen.getByRole('button', { name: /Newspaper Zine/i }));
    expect(root.className).toContain('paper-zine');

    fireEvent.click(screen.getByRole('button', { name: /Paper style/i }));
    fireEvent.click(screen.getByRole('button', { name: /Notebook Cream/i }));
    expect(root.className).toContain('paper-notebook');
  });

  it('shows clean single Center 3x3 overview without duplicate MiniMap, and supports Full 9x9 Grid', () => {
    render(<App />);
    skipQuickStartIfShown();

    expect(screen.getByText(/Your 2027 Core/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('navigation', { name: /Mandala 3x3 block navigator/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Full 9×9 Grid/i }));
    expect(
      screen.getByRole('region', { name: /Full 9 by 9 Mandala Chart/i })
    ).toBeInTheDocument();
  });

  it('mirrors pillar titles bidirectionally between the center block and outer 3x3 blocks in Full 9x9 Grid', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Full 9×9 Grid/i }));

    const centerPillar1 = screen.getByLabelText('Center pillar 1 title') as HTMLInputElement;
    const outerPillar1 = screen.getByLabelText('Outer block 1 center title') as HTMLInputElement;

    fireEvent.change(centerPillar1, { target: { value: 'Deep Sleep' } });
    expect(centerPillar1.value).toBe('Deep Sleep');
    expect(outerPillar1.value).toBe('Deep Sleep');

    fireEvent.change(outerPillar1, { target: { value: 'Restful Nights' } });
    expect(outerPillar1.value).toBe('Restful Nights');
    expect(centerPillar1.value).toBe('Restful Nights');
  });

  it('fills habits on starter chip click and triggers 8/8 UNLOCKED celebration + center seal', () => {
    render(<App />);
    skipQuickStartIfShown();

    // Open pillar 1 directly from the center overview
    fireEvent.click(screen.getByRole('button', { name: /Open pillar 1 habits/i }));

    // Select the Better Sleep topic (open by default on unset empty pillar)
    fireEvent.click(screen.getByRole('button', { name: /Better Sleep/i }));

    // First habit slot starts dashed
    const habit1 = screen.getByLabelText('Pillar 1 habit 1') as HTMLTextAreaElement;
    expect(habit1.closest('[data-testid="habit-slot-0"]')?.className).toContain('sketch-dashed');

    // Click the first starter habit chip ("In bed by 11pm")
    fireEvent.click(screen.getByRole('button', { name: /In bed by 11pm/i }));
    expect(habit1.value).toBe('In bed by 11pm');
    expect(habit1.closest('[data-testid="habit-slot-0"]')?.className).toContain('sketch-border');
    expect(screen.getByTestId('focused-block-count')).toHaveTextContent('1/8');

    // Fill the remaining 6 sleep presets via starter chips
    const remainingSleepPresets = [
      'No phone in bed',
      'Get 8 hours of sleep',
      'Wake up same time daily',
      'No caffeine after 2pm',
      '15-min wind-down routine',
      'Morning sunlight within 30m',
    ];
    for (const label of remainingSleepPresets) {
      fireEvent.click(screen.getByRole('button', { name: new RegExp(label, 'i') }));
    }
    expect(screen.getByTestId('focused-block-count')).toHaveTextContent('7/8');
    expect(screen.queryByText(/8\/8 UNLOCKED!/i)).not.toBeInTheDocument();

    // Fill the 8th habit with custom text to unlock 8/8
    const habit8 = screen.getByLabelText('Pillar 1 habit 8') as HTMLTextAreaElement;
    fireEvent.change(habit8, { target: { value: 'Keep room cool & dark' } });

    expect(screen.getByTestId('focused-block-count')).toHaveTextContent('8/8');
    expect(screen.getAllByText(/8\/8 UNLOCKED!/i).length).toBeGreaterThanOrEqual(1);
    expect(
      screen.getByRole('img', { name: /celebrating 8 of 8 habits unlocked/i })
    ).toBeInTheDocument();

    // Return to overview and verify the vermilion checkmark seal appears on pillar 1
    fireEvent.click(screen.getByRole('button', { name: /All 8 areas/i }));
    const seal = screen.getByTestId('pillar-seal-0');
    expect(seal).toBeInTheDocument();
    expect(seal).toHaveTextContent('✓');
  });

  it('loads the 2027 example chart into state & localStorage, and asks confirmation before overwriting existing content', () => {
    render(<App />);

    // On an empty chart, Load 2027 Example loads immediately from QuickStartPicker
    fireEvent.click(screen.getByRole('button', { name: /Load 2027 Example/i }));

    const centerPillar1 = screen.getByLabelText('Center pillar 1 title') as HTMLInputElement;
    expect(centerPillar1.value).toBe('Better Sleep');

    const storedRaw = window.localStorage.getItem(STORAGE_KEY);
    expect(storedRaw).not.toBeNull();
    expect(storedRaw).toContain('Better Sleep');
    expect(storedRaw).toContain('Daily Habits & Luck');

    // Modify pillar 1, then open Options -> Load Example -> requires confirmation
    fireEvent.change(centerPillar1, { target: { value: 'My Secret Custom Pillar' } });
    expect(centerPillar1.value).toBe('My Secret Custom Pillar');

    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Load Example$/i }));
    expect(screen.getByText(/Replace your current draft/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Yes, load example/i }));
    expect(
      (screen.getByLabelText('Center pillar 1 title') as HTMLInputElement).value
    ).toBe('Better Sleep');

    // Clear Chart via Options also prompts for confirmation before clearing
    fireEvent.click(screen.getByRole('button', { name: /Options/i }));
    fireEvent.click(screen.getByRole('button', { name: /^Clear Chart$/i }));
    expect(screen.getByText(/Clear all 81 cells/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Yes, clear chart/i }));
    expect(
      (screen.getByLabelText('Center pillar 1 title') as HTMLInputElement).value
    ).toBe('');
  });

  it('enforces strict opt-in on standalone "Count me in for 2027 Trends" and deduplicates via receipt', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<App />);
    skipQuickStartIfShown();

    // Type custom private text + pick a category
    fireEvent.click(screen.getByRole('button', { name: /Open pillar 1 habits/i }));
    fireEvent.click(screen.getByRole('button', { name: /Better Sleep/i }));
    fireEvent.change(screen.getByLabelText('Pillar 1 title'), {
      target: { value: 'TOP_SECRET_SLEEP_TITLE' },
    });
    fireEvent.change(screen.getByLabelText('Pillar 1 habit 1'), {
      target: { value: 'TOP_SECRET_CUSTOM_HABIT' },
    });

    // Strict opt-in: zero automatic network requests
    expect(fetchMock).not.toHaveBeenCalled();

    // Explicit click on standalone opt-in button
    const contributeBtn = screen.getByRole('button', {
      name: /Count me in for 2027 Trends/i,
    });
    fireEvent.click(contributeBtn);

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/contribute');
    expect(init.method).toBe('POST');
    const bodyString = String(init.body);
    expect(bodyString).toContain('"sleep"');
    expect(bodyString).not.toContain('TOP_SECRET_SLEEP_TITLE');
    expect(bodyString).not.toContain('TOP_SECRET_CUSTOM_HABIT');

    // Receipt saved & reflects counted state without duplicate POST
    expect(window.localStorage.getItem(RECEIPT_KEY)).not.toBeNull();
    expect(screen.getByText(/Counted in 2027 Trends/i)).toBeInTheDocument();
  });

  it('opens How It Works & Export modals and navigates between /, /builder, and /insights via pushState', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          totalCharts: 12,
          pillars: {
            sleep: 9,
            body: 7,
            nutrition: 5,
            finances: 6,
            study_career: 8,
            mindset: 4,
            relationships: 3,
            hobbies: 2,
            digital_detox: 5,
            habits_luck: 6,
            travel_adventure: 2,
            other: 1,
          },
          presets: { sleep_in_bed_11pm: 6 },
          themes: { notebook: 8, graph: 2, chalkboard: 1, zine: 1 },
          updatedAt: '2026-12-21T12:00:00Z',
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    window.history.replaceState({}, '', '/');
    render(<App />);

    // Home page loads on /
    expect(
      screen.getByRole('heading', { level: 1, name: /Give 2027 more than a wish/i })
    ).toBeInTheDocument();

    // Open & close How It Works modal
    fireEvent.click(screen.getByRole('button', { name: /How it works\?/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getAllByText(/Shohei Ohtani/i).length).toBeGreaterThanOrEqual(1);
    fireEvent.click(screen.getByRole('button', { name: /Close how it works/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    // Open & close Export modal (from Header button)
    fireEvent.click(
      screen.getAllByRole('button', { name: /Export PNG \/ PDF/i })[0]
    );
    expect(screen.getByText(/Export Your 2027 Mandala Chart/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close export modal/i }));

    // Navigate to /insights
    fireEvent.click(screen.getByRole('button', { name: /^2027 Insights$/i }));
    expect(window.location.pathname).toBe('/insights');
    await waitFor(() => {
      expect(screen.getByText(/12 people have mapped their 2027/i)).toBeInTheDocument();
    });

    // Navigate to /builder via popstate
    act(() => {
      window.history.pushState({}, '', '/builder');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(
      screen.getByRole('heading', { level: 1, name: /What do you want to focus on in 2027\?/i })
    ).toBeInTheDocument();

    // Navigate back to / via Home button
    fireEvent.click(screen.getByRole('button', { name: /^Home$/i }));
    expect(window.location.pathname).toBe('/');
    expect(
      screen.getByRole('heading', { level: 1, name: /Give 2027 more than a wish/i })
    ).toBeInTheDocument();
  });

  it('falls back to HomePage on unknown routes and pre-fills the chosen preview pillar in /builder', () => {
    window.history.replaceState({}, '', '/unknown-route');
    render(<App />);

    expect(
      screen.getByRole('heading', { level: 1, name: /Give 2027 more than a wish/i })
    ).toBeInTheDocument();

    // Pick pillar 1 ("Better Sleep") in the preview and open it in Builder
    fireEvent.click(screen.getByRole('button', { name: /Preview pillar 1: Better Sleep/i }));
    fireEvent.click(screen.getByRole('button', { name: /Open this pillar in Builder/i }));

    expect(window.location.pathname).toBe('/builder');
    expect((screen.getByLabelText('Pillar 1 title') as HTMLInputElement).value).toBe('Better Sleep');
    expect(screen.getByRole('button', { name: /In bed by 11pm/i })).toBeInTheDocument();
  });

  it('shows Continue your chart on HomePage when a draft exists and preserves it when clicking Try the 2027 Example', () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        yearLabel: '2027',
        subtitle: 'Saved Draft',
        theme: 'notebook',
        pillars: Array.from({ length: 8 }, (_, idx) => ({
          title: idx === 0 ? 'My Saved Pillar' : '',
          categoryId: idx === 0 ? 'sleep' : 'other',
          habits: Array.from({ length: 8 }, () => ({ text: '', presetId: null })),
        })),
      })
    );
    window.history.replaceState({}, '', '/');

    render(<App />);

    expect(
      screen.getAllByRole('button', { name: /Continue your chart \(0\/64\)/i }).length
    ).toBeGreaterThanOrEqual(1);

    // Clicking Try the 2027 Example should NOT wipe an existing draft
    fireEvent.click(screen.getByRole('button', { name: /Try the 2027 Example/i }));
    expect(window.location.pathname).toBe('/builder');
    expect(
      (screen.getByLabelText('Center pillar 1 title') as HTMLInputElement).value
    ).toBe('My Saved Pillar');
  });

  it('supports MiniMap navigation while zoomed into a pillar and toggling Full 9x9 on mobile', () => {
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 390,
    });

    render(<App />);
    skipQuickStartIfShown();

    expect(screen.getByText(/Your 2027 Core/i)).toBeInTheDocument();

    // Open pillar 1 -> MiniMapNav appears so user can jump between pillars
    fireEvent.click(screen.getByRole('button', { name: /Open pillar 1 habits/i }));
    expect(
      screen.getByRole('navigation', { name: /Mandala 3x3 block navigator/i })
    ).toBeInTheDocument();

    // Jump to pillar 2 via MiniMapNav
    fireEvent.click(screen.getByRole('button', { name: /Jump to pillar 2/i }));
    expect(screen.getByLabelText('Pillar 2 title')).toBeInTheDocument();

    // Toggle to Full 9x9
    fireEvent.click(screen.getByRole('button', { name: /Full 9×9/i }));
    expect(
      screen.getByRole('region', { name: /Full 9 by 9 Mandala Chart/i })
    ).toBeInTheDocument();
  });

  it('debounces localStorage auto-save (~300ms) after typing', () => {
    vi.useFakeTimers();
    render(<App />);
    skipQuickStartIfShown();

    const subtitle = screen.getByLabelText('2027 private subtitle');
    fireEvent.change(subtitle, { target: { value: 'Year of Calm Focus' } });

    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();

    act(() => {
      vi.advanceTimersByTime(350);
    });

    const saved = window.localStorage.getItem(STORAGE_KEY);
    expect(saved).not.toBeNull();
    expect(saved).toContain('Year of Calm Focus');
  });
});
