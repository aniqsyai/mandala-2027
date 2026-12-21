import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { PILLAR_CATEGORIES } from '../src/shared/catalog';
import { THEMES, THEME_LIST } from '../src/shared/themes';
import {
  ALL_STICKMAN_KINDS,
  StickmanArt,
  type StickmanKind,
} from '../src/components/stickmen/StickmanArt';
import {
  SketchCard,
  SketchPill,
  SketchProgressBar,
} from '../src/components/ui/SketchFrame';

const SPECIAL_KINDS: ReadonlyArray<StickmanKind> = [
  'goal2027',
  'celebrate',
  'quota_tired',
  'empty_wave',
];

const ALL_EXPECTED_KINDS: ReadonlyArray<StickmanKind> = [
  ...PILLAR_CATEGORIES.map((category) => category.id),
  ...SPECIAL_KINDS,
];

describe('StickmanArt (Style B+D SVG cast)', () => {
  it('exposes all 16 expected StickmanKind values (12 categories + 4 special poses)', () => {
    expect(ALL_EXPECTED_KINDS).toHaveLength(16);
    expect(ALL_STICKMAN_KINDS).toHaveLength(16);
    for (const kind of ALL_EXPECTED_KINDS) {
      expect(ALL_STICKMAN_KINDS).toContain(kind);
    }
  });

  it.each(ALL_EXPECTED_KINDS)(
    'renders an accessible SVG with non-empty hand-drawn paths for "%s"',
    (kind) => {
      const accent = '#E05A36';
      const gold = '#E9B44C';
      const label = `Stickman illustration for ${kind}`;

      const { container } = render(
        <StickmanArt
          kind={kind}
          accent={accent}
          gold={gold}
          className="w-24 h-24"
          title={label}
        />
      );

      const svg = screen.getByRole('img', { name: label });
      expect(svg.tagName.toLowerCase()).toBe('svg');
      expect(svg).toHaveAttribute('viewBox');
      expect(svg).toHaveClass('w-24', 'h-24');

      const titleEl = svg.querySelector('title');
      expect(titleEl).toHaveTextContent(label);

      const paths = Array.from(container.querySelectorAll('svg path'));
      expect(paths.length).toBeGreaterThanOrEqual(4);

      for (const path of paths) {
        const d = path.getAttribute('d');
        expect(d && d.trim().length).toBeGreaterThan(4);
      }

      const markup = svg.innerHTML;
      expect(markup).toContain('currentColor');
      expect(markup.includes(accent) || markup.includes(gold)).toBe(true);
    }
  );

  it('marks decorative SVGs as aria-hidden when title is omitted', () => {
    const { container } = render(
      <StickmanArt kind="goal2027" accent="#E05A36" gold="#E9B44C" />
    );
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).not.toHaveAttribute('role');
  });

  it('renders comic callout motifs for key Style B+D poses', () => {
    const { rerender, container } = render(
      <StickmanArt kind="goal2027" accent="#E05A36" gold="#E9B44C" title="2027 goal" />
    );
    expect(container.textContent).toContain('2027');

    rerender(
      <StickmanArt kind="celebrate" accent="#E05A36" gold="#E9B44C" title="celebrate" />
    );
    expect(container.textContent).toContain('8/8');

    rerender(
      <StickmanArt kind="digital_detox" accent="#E05A36" gold="#E9B44C" title="yeet" />
    );
    expect(container.textContent).toContain('YEET');

    rerender(
      <StickmanArt kind="habits_luck" accent="#E05A36" gold="#E9B44C" title="luck" />
    );
    expect(container.textContent).toContain('+1');
  });
});

describe('SketchFrame UI primitives', () => {
  it('renders SketchCard with theme tokens and sketchy variants across all 4 themes', () => {
    for (const theme of THEME_LIST) {
      const { unmount } = render(
        <SketchCard theme={theme} variant="celebrate" data-testid={`card-${theme.id}`}>
          <span>Card content for {theme.name}</span>
        </SketchCard>
      );

      const card = screen.getByTestId(`card-${theme.id}`);
      expect(card).toHaveTextContent(`Card content for ${theme.name}`);
      expect(card).toHaveClass('sketch-border-strong', 'sketch-shadow-gold');
      expect(card.style.backgroundColor).toBeTruthy();
      expect(card.style.color).toBeTruthy();
      unmount();
    }
  });

  it('supports dashed and custom tint variants on SketchCard', () => {
    render(
      <SketchCard
        theme={THEMES.notebook}
        variant="dashed"
        tint={THEMES.notebook.blockTints[0]}
        data-testid="dashed-card"
      >
        Sleeping box
      </SketchCard>
    );

    const card = screen.getByTestId('dashed-card');
    expect(card).toHaveClass('sketch-dashed');
    expect(card).toHaveTextContent('Sleeping box');
  });

  it('renders SketchPill as static badge or interactive toggle button', () => {
    const onClick = vi.fn();
    render(
      <div>
        <SketchPill theme={THEMES.notebook} tone="gold">
          Static Tag
        </SketchPill>
        <SketchPill
          theme={THEMES.graph}
          tone="accent"
          active
          onClick={onClick}
        >
          Filter Sleep
        </SketchPill>
      </div>
    );

    const staticTag = screen.getByText('Static Tag');
    expect(staticTag.tagName.toLowerCase()).toBe('span');
    expect(staticTag).toHaveClass('sketch-pill');

    const button = screen.getByRole('button', { name: 'Filter Sleep' });
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(button).toHaveClass('sketch-pill');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders SketchProgressBar with accurate ARIA attributes and clamping', () => {
    const { rerender } = render(
      <SketchProgressBar
        theme={THEMES.notebook}
        value={5}
        max={8}
        label="Sleep habits progress"
        showValueText="5/8"
      />
    );

    const bar = screen.getByRole('progressbar', { name: 'Sleep habits progress' });
    expect(bar).toHaveAttribute('aria-valuenow', '5');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '8');
    expect(screen.getByText('5/8')).toBeInTheDocument();

    rerender(
      <SketchProgressBar
        theme={THEMES.chalkboard}
        value={14}
        max={8}
        label="Overfilled progress"
      />
    );
    const clampedBar = screen.getByRole('progressbar', { name: 'Overfilled progress' });
    expect(clampedBar).toHaveAttribute('aria-valuenow', '8');
  });
});
