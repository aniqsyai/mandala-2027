import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InsightsPage } from '../src/pages/InsightsPage';
import { PILLAR_CATEGORIES } from '../src/shared/catalog';
import { THEMES, THEME_LIST } from '../src/shared/themes';
import type { CategoryId, InsightsResponse, ThemeId } from '../src/shared/types';

function createEmptyPillars(): Record<CategoryId, number> {
  return {
    sleep: 0,
    body: 0,
    nutrition: 0,
    finances: 0,
    study_career: 0,
    mindset: 0,
    relationships: 0,
    hobbies: 0,
    digital_detox: 0,
    habits_luck: 0,
    travel_adventure: 0,
    other: 0,
  };
}

function createEmptyThemes(): Record<ThemeId, number> {
  return {
    notebook: 0,
    graph: 0,
    chalkboard: 0,
    zine: 0,
  };
}

function makeInsightsResponse(
  overrides: Partial<InsightsResponse> = {}
): InsightsResponse {
  return {
    totalCharts: 42,
    pillars: {
      ...createEmptyPillars(),
      sleep: 30,
      body: 21,
      finances: 14,
      habits_luck: 8,
    },
    presets: {
      sleep_in_bed_11pm: 19,
      sleep_no_phone_bed: 25,
      sleep_8_hours: 7,
      body_10k_steps: 15,
      luck_pick_up_trash: 6,
    },
    themes: {
      ...createEmptyThemes(),
      notebook: 24,
      graph: 9,
      chalkboard: 6,
      zine: 3,
    },
    updatedAt: '2026-12-21T12:00:00.000Z',
    ...overrides,
  };
}

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('InsightsPage', () => {
  it('shows a loading skeleton while GET /api/insights is pending', async () => {
    let resolveFetch!: (res: Response) => void;
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      () =>
        new Promise<Response>((resolve) => {
          resolveFetch = resolve;
        })
    );

    render(<InsightsPage theme={THEMES.notebook} onGoBuilder={vi.fn()} />);

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/insights',
      expect.objectContaining({ headers: expect.any(Object) })
    );
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');

    resolveFetch(mockJsonResponse(makeInsightsResponse()));

    expect(
      await screen.findByText(/42 people have mapped their 2027/i)
    ).toBeInTheDocument();
  });

  it('renders populated headline, privacy badge, ranked pillars, expandable habits, and theme breakdown', async () => {
    const onGoBuilder = vi.fn();
    const payload = makeInsightsResponse();

    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(mockJsonResponse(payload));

    const { container } = render(
      <InsightsPage theme={THEMES.notebook} onGoBuilder={onGoBuilder} />
    );

    // Celebratory headline banner + privacy badge
    expect(
      await screen.findByText(/42 people have mapped their 2027/i)
    ).toBeInTheDocument();
    expect(
      screen.getByText(/100% tag-based · zero personal text stored/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/early to the 2027 sketchbook/i)
    ).not.toBeInTheDocument();

    // Top 2027 Pillars section contains all 12 categories ranked by count
    const pillarRows = screen.getAllByTestId(/^pillar-row-/);
    expect(pillarRows).toHaveLength(PILLAR_CATEGORIES.length);
    expect(pillarRows[0]).toHaveAttribute('data-testid', 'pillar-row-sleep');
    expect(pillarRows[1]).toHaveAttribute('data-testid', 'pillar-row-body');
    expect(pillarRows[2]).toHaveAttribute('data-testid', 'pillar-row-finances');
    expect(pillarRows[3]).toHaveAttribute('data-testid', 'pillar-row-habits_luck');

    // Sleep row shows percentage (30/42 = 71%) and an SVG stickman
    const sleepRow = pillarRows[0];
    expect(sleepRow).toHaveTextContent('Better Sleep');
    expect(sleepRow).toHaveTextContent('71%');
    expect(sleepRow.querySelector('svg')).not.toBeNull();

    // Expanding Better Sleep reveals starter habits sorted by preset count
    const sleepToggle = within(sleepRow).getByRole('button');
    expect(sleepToggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByText('No phone in bed')).not.toBeInTheDocument();

    fireEvent.click(sleepToggle);
    expect(sleepToggle).toHaveAttribute('aria-expanded', 'true');

    const habitPanel = within(sleepRow).getByTestId('pillar-habits-sleep');
    const habitItems = within(habitPanel).getAllByTestId(/^habit-item-/);
    expect(habitItems[0]).toHaveTextContent('No phone in bed');
    expect(habitItems[0]).toHaveTextContent('25');
    expect(habitItems[1]).toHaveTextContent('In bed by 11pm');
    expect(habitItems[1]).toHaveTextContent('19');
    expect(habitItems[2]).toHaveTextContent('Get 8 hours of sleep');
    expect(habitItems[2]).toHaveTextContent('7');

    // Clicking again collapses the habits panel
    fireEvent.click(sleepToggle);
    expect(sleepToggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByTestId('pillar-habits-sleep')).not.toBeInTheDocument();

    // Favorite Visual Themes breakdown includes all 4 themes
    const themesSection = screen.getByTestId('themes-breakdown');
    for (const t of THEME_LIST) {
      expect(themesSection).toHaveTextContent(t.name);
    }
    expect(themesSection).toHaveTextContent('57%'); // 24 / 42

    // Celebratory goal2027 stickman is present in banner
    expect(container.textContent).toContain('2027!');

    // Clicking Build CTA calls onGoBuilder
    const ctaButtons = screen.getAllByRole('button', {
      name: /build.*2027|build.*chart/i,
    });
    fireEvent.click(ctaButtons[0]);
    expect(onGoBuilder).toHaveBeenCalledTimes(1);
  });

  it('re-fetches GET /api/insights when the manual Refresh button is clicked', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        mockJsonResponse(makeInsightsResponse({ totalCharts: 10 }))
      )
      .mockResolvedValueOnce(
        mockJsonResponse(makeInsightsResponse({ totalCharts: 15 }))
      );

    render(<InsightsPage theme={THEMES.graph} onGoBuilder={vi.fn()} />);

    expect(
      await screen.findByText(/10 people have mapped their 2027/i)
    ).toBeInTheDocument();

    const refreshBtn = screen.getByRole('button', { name: /refresh/i });
    fireEvent.click(refreshBtn);

    expect(
      await screen.findByText(/15 people have mapped their 2027/i)
    ).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('renders honest early-launch state with empty_wave stickman when totalCharts is 0', async () => {
    const onGoBuilder = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      mockJsonResponse({
        totalCharts: 0,
        pillars: createEmptyPillars(),
        presets: {},
        themes: createEmptyThemes(),
        updatedAt: '2026-12-21T12:00:00.000Z',
      })
    );

    render(<InsightsPage theme={THEMES.notebook} onGoBuilder={onGoBuilder} />);

    expect(
      await screen.findByText(/0 people have mapped their 2027/i)
    ).toBeInTheDocument();

    const earlyCard = screen.getByTestId('early-launch-banner');
    expect(earlyCard).toHaveTextContent(/0 charts shared so far/i);
    expect(
      within(earlyCard).getByRole('img', { name: /waving/i })
    ).toBeInTheDocument();

    const inviteBtn = within(earlyCard).getByRole('button');
    fireEvent.click(inviteBtn);
    expect(onGoBuilder).toHaveBeenCalledTimes(1);
  });

  it('renders honest live counts alongside early-launch banner when 0 < totalCharts < 5', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      mockJsonResponse({
        totalCharts: 3,
        pillars: { ...createEmptyPillars(), sleep: 2, mindset: 1 },
        presets: { sleep_8_hours: 2 },
        themes: { ...createEmptyThemes(), notebook: 2, chalkboard: 1 },
        updatedAt: '2026-12-21T12:00:00.000Z',
      })
    );

    render(<InsightsPage theme={THEMES.chalkboard} onGoBuilder={vi.fn()} />);

    expect(
      await screen.findByText(/3 people have mapped their 2027/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId('early-launch-banner')).toBeInTheDocument();

    const sleepRow = screen.getByTestId('pillar-row-sleep');
    expect(sleepRow).toHaveTextContent('67%');
    expect(sleepRow).toHaveTextContent('2');
  });

  it.each([429, 503])(
    'renders quota_tired stickman fallback with friendly midnight UTC message on HTTP %i',
    async (status) => {
      const onGoBuilder = vi.fn();
      vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
        mockJsonResponse({ error: 'rate limit or quota' }, status)
      );

      const { container } = render(
        <InsightsPage theme={THEMES.notebook} onGoBuilder={onGoBuilder} />
      );

      expect(
        await screen.findByText(
          /Too many people mapped 2027 today\. Check back after midnight UTC!/i
        )
      ).toBeInTheDocument();
      expect(container.textContent).toContain('999+');
      expect(
        screen.getByRole('img', { name: /tired|quota/i })
      ).toBeInTheDocument();

      const backBtn = screen.getByRole('button', { name: /builder|build/i });
      fireEvent.click(backBtn);
      expect(onGoBuilder).toHaveBeenCalledTimes(1);
    }
  );

  it('renders graceful offline fallback on network error and recovers on retry', async () => {
    const onGoBuilder = vi.fn();
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValueOnce(
        mockJsonResponse(makeInsightsResponse({ totalCharts: 12 }))
      );

    render(<InsightsPage theme={THEMES.zine} onGoBuilder={onGoBuilder} />);

    expect(await screen.findByTestId('insights-fallback')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /tired|offline|quota/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/locally/i)).toBeInTheDocument();

    const builderBtn = screen.getByRole('button', { name: /builder|build/i });
    fireEvent.click(builderBtn);
    expect(onGoBuilder).toHaveBeenCalledTimes(1);

    const retryBtn = screen.getByRole('button', { name: /try again/i });
    fireEvent.click(retryBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/12 people have mapped their 2027/i)
      ).toBeInTheDocument();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it('renders graceful fallback on unexpected non-OK status (e.g. HTTP 500)', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      mockJsonResponse({ error: 'internal error' }, 500)
    );

    render(<InsightsPage theme={THEMES.notebook} onGoBuilder={vi.fn()} />);

    expect(await screen.findByTestId('insights-fallback')).toBeInTheDocument();
    expect(
      screen.getByRole('img', { name: /tired|offline|quota/i })
    ).toBeInTheDocument();
  });

  it('shows honest zero-preset message when expanding a pillar with no starter habits logged', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      mockJsonResponse(makeInsightsResponse())
    );

    render(<InsightsPage theme={THEMES.notebook} onGoBuilder={vi.fn()} />);

    expect(
      await screen.findByText(/42 people have mapped their 2027/i)
    ).toBeInTheDocument();

    const financesRow = screen.getByTestId('pillar-row-finances');
    fireEvent.click(within(financesRow).getByRole('button'));

    const panel = within(financesRow).getByTestId('pillar-habits-finances');
    expect(panel).toHaveTextContent(
      /No starter habit chips logged under this pillar yet/i
    );
    expect(panel).toHaveTextContent('Track spending weekly');
  });

  it('uses singular grammar for 1 chart and handles malformed 200 JSON safely', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        mockJsonResponse({
          totalCharts: 1,
          pillars: { ...createEmptyPillars(), sleep: 1 },
          presets: {},
          themes: { ...createEmptyThemes(), notebook: 1 },
          updatedAt: '2026-12-21T12:00:00.000Z',
        })
      )
      .mockResolvedValueOnce(
        new Response('<html>broken proxy</html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html' },
        })
      );

    const { unmount } = render(
      <InsightsPage theme={THEMES.notebook} onGoBuilder={vi.fn()} />
    );
    expect(
      await screen.findByText(/1 person has mapped their 2027/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId('early-launch-banner')).toHaveTextContent(
      /Only 1 chart shared so far/i
    );
    unmount();

    render(<InsightsPage theme={THEMES.chalkboard} onGoBuilder={vi.fn()} />);
    expect(await screen.findByTestId('insights-fallback')).toBeInTheDocument();
  });
});
