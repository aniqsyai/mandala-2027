import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from '../src/pages/HomePage';
import { THEMES } from '../src/shared/themes';

describe('HomePage', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the hero, 3x3 preview, 3 steps, Ohtani story, and privacy promise', () => {
    const onStartBuilder = vi.fn();
    const onTryExample = vi.fn();
    const onGoInsights = vi.fn();
    const onSelectTheme = vi.fn();

    render(
      <HomePage
        theme={THEMES.notebook}
        activeTheme="notebook"
        totalHabits={0}
        hasDraft={false}
        onSelectTheme={onSelectTheme}
        onStartBuilder={onStartBuilder}
        onTryExample={onTryExample}
        onGoInsights={onGoInsights}
      />
    );

    expect(
      screen.getByRole('heading', { level: 1, name: /Give 2027 more than a wish/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Shohei Ohtani/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Pick up stray litter/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/1\. Pick what matters to you/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Fill one 3×3 block at a time/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Keep it where you will see it/i)).toBeInTheDocument();
    expect(screen.getByText(/100% private by default/i)).toBeInTheDocument();

    const startButtons = screen.getAllByRole('button', {
      name: /Start my 2027 chart/i,
    });
    expect(startButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(startButtons[0]);
    expect(onStartBuilder).toHaveBeenCalledWith('center');
  });

  it('shows Continue your chart (X/64) for returning visitors with a saved draft', () => {
    const onStartBuilder = vi.fn();

    render(
      <HomePage
        theme={THEMES.notebook}
        activeTheme="notebook"
        totalHabits={17}
        hasDraft={true}
        onSelectTheme={vi.fn()}
        onStartBuilder={onStartBuilder}
        onTryExample={vi.fn()}
        onGoInsights={vi.fn()}
      />
    );

    const continueButtons = screen.getAllByRole('button', {
      name: /Continue your chart \(17\/64\)/i,
    });
    expect(continueButtons.length).toBeGreaterThanOrEqual(1);
    fireEvent.click(continueButtons[0]);
    expect(onStartBuilder).toHaveBeenCalledWith('center');
  });

  it('updates preview sample habits when selecting a pillar tile and opens that pillar in Builder', () => {
    const onStartBuilder = vi.fn();

    render(
      <HomePage
        theme={THEMES.notebook}
        activeTheme="notebook"
        totalHabits={0}
        hasDraft={false}
        onSelectTheme={vi.fn()}
        onStartBuilder={onStartBuilder}
        onTryExample={vi.fn()}
        onGoInsights={vi.fn()}
      />
    );

    // Click the "Better Sleep" preview tile (pillar index 0)
    fireEvent.click(screen.getByRole('button', { name: /Preview pillar 1: Better Sleep/i }));
    expect(screen.getByText(/In bed by 11pm/i)).toBeInTheDocument();
    expect(screen.getByText(/No phone in bed/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Open this pillar in Builder/i }));
    expect(onStartBuilder).toHaveBeenCalledWith(0);
  });

  it('calls onTryExample and onGoInsights from interactive controls', () => {
    const onTryExample = vi.fn();
    const onGoInsights = vi.fn();

    render(
      <HomePage
        theme={THEMES.chalkboard}
        activeTheme="chalkboard"
        totalHabits={0}
        hasDraft={false}
        onSelectTheme={vi.fn()}
        onStartBuilder={vi.fn()}
        onTryExample={onTryExample}
        onGoInsights={onGoInsights}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Try the 2027 Example/i }));
    expect(onTryExample).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByRole('button', { name: /See 2027 Insights/i })[0]);
    expect(onGoInsights).toHaveBeenCalledTimes(1);
  });

  it('renders the Harada Method origin timeline and interactive full 9x9 Ohtani chart', () => {
    render(
      <HomePage
        theme={THEMES.notebook}
        activeTheme="notebook"
        totalHabits={0}
        hasDraft={false}
        onSelectTheme={vi.fn()}
        onStartBuilder={vi.fn()}
        onTryExample={vi.fn()}
        onGoInsights={vi.fn()}
      />
    );

    // Harada Method origin timeline facts
    expect(screen.getByText(/1979 · Mandalart/i)).toBeInTheDocument();
    expect(screen.getByText(/1990s · Harada Method/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Takashi Harada/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/13 national titles in 7 years/i)).toBeInTheDocument();
    expect(screen.getAllByText(/Hiroshi Sasaki/i).length).toBeGreaterThanOrEqual(1);

    // Defaults to the actual original handwritten photo (2010.12.6)
    expect(
      screen.getByAltText(/Original handwritten 9 by 9 Mandala Chart by Shohei Ohtani/i)
    ).toBeInTheDocument();

    // Switch to translated 9x9 grid (EN)
    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(
      screen.getByRole('region', { name: /Full 9 by 9 Shohei Ohtani Mandala Chart/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Draft #1 by 8 Teams/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/FSQ 90 kg/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Master the forkball/i).length).toBeGreaterThanOrEqual(1);

    // Switch to Japanese original grid
    fireEvent.click(screen.getByRole('button', { name: '日本語' }));
    expect(screen.getAllByText(/ドラ1 8球団/).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/ゴミ拾い/).length).toBeGreaterThanOrEqual(1);

    // Expand full sheet lightbox and close with ×
    fireEvent.click(screen.getByRole('button', { name: /Zoom full sheet/i }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Close expanded chart/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('loads the Ohtani chart in the active chart language and confirms before overwriting a draft', () => {
    const onLoadOhtaniExample = vi.fn();

    const { rerender } = render(
      <HomePage
        theme={THEMES.notebook}
        activeTheme="notebook"
        totalHabits={0}
        hasDraft={false}
        onSelectTheme={vi.fn()}
        onStartBuilder={vi.fn()}
        onTryExample={vi.fn()}
        onLoadOhtaniExample={onLoadOhtaniExample}
        onGoInsights={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: '日本語' }));
    fireEvent.click(screen.getByRole('button', { name: /Load in Builder/i }));
    expect(onLoadOhtaniExample).toHaveBeenCalledWith('ja');

    // When a draft exists, ask confirmation before replacing
    onLoadOhtaniExample.mockClear();
    rerender(
      <HomePage
        theme={THEMES.notebook}
        activeTheme="notebook"
        totalHabits={12}
        hasDraft={true}
        onSelectTheme={vi.fn()}
        onStartBuilder={vi.fn()}
        onTryExample={vi.fn()}
        onLoadOhtaniExample={onLoadOhtaniExample}
        onGoInsights={vi.fn()}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Load in Builder/i }));
    expect(onLoadOhtaniExample).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Yes, load Ohtani chart/i }));
    expect(onLoadOhtaniExample).toHaveBeenCalledWith('ja');
  });
});
