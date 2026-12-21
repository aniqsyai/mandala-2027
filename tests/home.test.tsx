import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomePage } from '../src/pages/HomePage';
import { THEMES } from '../src/shared/themes';

describe('HomePage', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders the hero, 3x3 preview, Ohtani story, 3 steps, and privacy promise', () => {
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
      screen.getByRole('heading', { level: 1, name: /Turn 2027 into 64 tiny habits/i })
    ).toBeInTheDocument();
    expect(screen.getAllByText(/Shohei Ohtani/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText(/Pick up stray litter/i).length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(/1\. Pick 8 pillars/i)).toBeInTheDocument();
    expect(screen.getByText(/2\. Focus one 3×3 block at a time/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Export & pin your chart/i)).toBeInTheDocument();
    expect(screen.getByText(/100% private by default/i)).toBeInTheDocument();
    expect(screen.getByText(/Why start with 3×3 instead of 9×9\?/i)).toBeInTheDocument();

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

  it('calls onSelectTheme, onTryExample, and onGoInsights from interactive controls', () => {
    const onSelectTheme = vi.fn();
    const onTryExample = vi.fn();
    const onGoInsights = vi.fn();

    render(
      <HomePage
        theme={THEMES.chalkboard}
        activeTheme="chalkboard"
        totalHabits={0}
        hasDraft={false}
        onSelectTheme={onSelectTheme}
        onStartBuilder={vi.fn()}
        onTryExample={onTryExample}
        onGoInsights={onGoInsights}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Graph Paper/i }));
    expect(onSelectTheme).toHaveBeenCalledWith('graph');

    fireEvent.click(screen.getByRole('button', { name: /Try the 2027 Example/i }));
    expect(onTryExample).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getAllByRole('button', { name: /See 2027 Insights/i })[0]);
    expect(onGoInsights).toHaveBeenCalledTimes(1);
  });
});
