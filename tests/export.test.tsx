import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import {
  computeExportLayout,
  renderChartToCanvas,
  downloadChartExport,
  wrapTextLines,
} from '../src/export/renderChartCanvas';
import { ExportModal } from '../src/components/ExportModal';
import {
  applyStarterPreset,
  clearContributedReceipt,
  createEmptyChart,
  hasContributedReceipt,
  markContributedReceipt,
  setHabitText,
  setPillarCategory,
  syncPillarTitle,
} from '../src/shared/chartState';
import { EXAMPLE_CHART_2027 } from '../src/shared/catalog';
import { THEMES } from '../src/shared/themes';
import type { MandalaChartState, ThemeId } from '../src/shared/types';

const mockPdfAddImage = vi.fn();
const mockPdfSave = vi.fn();

vi.mock('jspdf', () => {
  class MockJsPDF {
    addImage = mockPdfAddImage;
    save = mockPdfSave;
  }
  return { jsPDF: MockJsPDF };
});

function buildSampleChart(): MandalaChartState {
  let state = createEmptyChart('notebook');
  state = { ...state, subtitle: 'Secret Private Subtitle XYZ' };
  state = setPillarCategory(state, 0, 'sleep');
  state = syncPillarTitle(state, 0, 'My Super Secret Sleep Goal');
  state = applyStarterPreset(state, 0, 'sleep_in_bed_11pm');
  state = setHabitText(state, 0, 1, 'Never mention my secret banana routine');

  state = setPillarCategory(state, 1, 'body');
  state = syncPillarTitle(state, 1, 'Secret Fitness Plan');
  state = applyStarterPreset(state, 1, 'body_10k_steps');
  return state;
}

function createMockCanvasContext() {
  const fillTexts: string[] = [];
  const fillStyles: string[] = [];
  let currentFillStyle = '';

  const ctx = {
    save: vi.fn(),
    restore: vi.fn(),
    beginPath: vi.fn(),
    closePath: vi.fn(),
    moveTo: vi.fn(),
    lineTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    arc: vi.fn(),
    ellipse: vi.fn(),
    rect: vi.fn(),
    stroke: vi.fn(),
    fill: vi.fn(),
    fillRect: vi.fn(() => {
      fillStyles.push(currentFillStyle);
    }),
    strokeRect: vi.fn(),
    clearRect: vi.fn(),
    setLineDash: vi.fn(),
    translate: vi.fn(),
    rotate: vi.fn(),
    scale: vi.fn(),
    drawImage: vi.fn(),
    createRadialGradient: vi.fn(() => ({
      addColorStop: vi.fn(),
    })),
    measureText: vi.fn((text: string) => ({ width: text.length * 8 })),
    fillText: vi.fn((text: string) => {
      fillTexts.push(text);
    }),
    strokeText: vi.fn(),
    get fillStyle() {
      return currentFillStyle;
    },
    set fillStyle(val: string) {
      currentFillStyle = val;
    },
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'round',
    lineJoin: 'round',
    font: '',
    textAlign: 'center',
    textBaseline: 'middle',
    globalAlpha: 1,
  };

  return { ctx: ctx as unknown as CanvasRenderingContext2D, fillTexts, fillStyles };
}

describe('renderChartCanvas engine', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    mockPdfAddImage.mockClear();
    mockPdfSave.mockClear();
  });

  it('computes exact layout dimensions for square-png, wallpaper-png, and a4-pdf', () => {
    const square = computeExportLayout('square-png');
    expect(square.width).toBe(2160);
    expect(square.height).toBe(2160);
    expect(square.gridX).toBeGreaterThan(0);
    expect(square.gridY).toBeGreaterThan(0);
    expect(square.gridX + square.gridSize).toBeLessThanOrEqual(2160);
    expect(square.gridY + square.gridSize).toBeLessThanOrEqual(2160);

    const wallpaper = computeExportLayout('wallpaper-png');
    expect(wallpaper.width).toBe(1080);
    expect(wallpaper.height).toBe(1920);
    // Lock-screen clock headroom must be >= 600px
    expect(wallpaper.gridY).toBeGreaterThanOrEqual(600);
    expect(wallpaper.gridX + wallpaper.gridSize).toBeLessThanOrEqual(1080);
    expect(wallpaper.gridY + wallpaper.gridSize).toBeLessThanOrEqual(1920);

    const a4 = computeExportLayout('a4-pdf');
    expect(a4.width).toBe(1654);
    expect(a4.height).toBe(2339);
    expect(a4.width / a4.height).toBeCloseTo(210 / 297, 2);
    expect(a4.gridX + a4.gridSize).toBeLessThanOrEqual(a4.width);
    expect(a4.gridY + a4.gridSize).toBeLessThanOrEqual(a4.height);
  });

  it('renders cleanly to canvas even when 2D context is null (jsdom fallback)', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    const state = buildSampleChart();
    const canvas = renderChartToCanvas(state, 'square-png');
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas.width).toBe(2160);
    expect(canvas.height).toBe(2160);
  });

  it('draws title, subtitle, grid cells across all 4 themes and respects forcePrintZine', () => {
    const themes: ThemeId[] = ['notebook', 'graph', 'chalkboard', 'zine'];

    for (const themeId of themes) {
      const mock = createMockCanvasContext();
      vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mock.ctx);

      const state: MandalaChartState = {
        ...EXAMPLE_CHART_2027,
        theme: themeId,
      };
      renderChartToCanvas(state, 'square-png');

      expect(mock.fillTexts.some((t) => t.includes('2027 Mandala Chart'))).toBe(true);
      expect(mock.fillTexts.some((t) => t.includes('Year of Steady Steps'))).toBe(true);
      expect(mock.fillStyles).toContain(THEMES[themeId].paperBg);
    }

    // forcePrintZine overrides dark/colored theme to crisp Newspaper Zine (#FFFFFF)
    const mockZine = createMockCanvasContext();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(mockZine.ctx);
    renderChartToCanvas(
      { ...EXAMPLE_CHART_2027, theme: 'chalkboard' },
      'a4-pdf',
      { forcePrintZine: true }
    );
    expect(mockZine.fillStyles).toContain('#FFFFFF');
    expect(mockZine.fillStyles).not.toContain(THEMES.chalkboard.paperBg);
    expect(mockZine.fillTexts.some((t) => t.includes('MONTHLY CHECK-INS'))).toBe(true);
  });

  it('wraps long cell text cleanly without exceeding maxLines', () => {
    const { ctx } = createMockCanvasContext();
    const lines = wrapTextLines(
      ctx,
      'This is a deliberately long resolution habit description that should wrap neatly',
      120,
      3
    );
    expect(lines.length).toBeLessThanOrEqual(3);
    expect(lines[lines.length - 1].endsWith('…')).toBe(true);
  });

  it('downloads PNG blob for square-png and wallpaper-png, and A4 PDF via jsPDF for a4-pdf', async () => {
    const state = buildSampleChart();
    const clickedDownloads: string[] = [];

    const origCreateObjectURL = URL.createObjectURL;
    const origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-mandala');
    URL.revokeObjectURL = vi.fn();

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb) => {
      cb(new Blob(['png-bytes'], { type: 'image/png' }));
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/png;base64,AAAA'
    );
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement
    ) {
      clickedDownloads.push(this.download);
    });

    try {
      await downloadChartExport(state, 'square-png');
      expect(clickedDownloads).toContain('mandala-2027-square.png');

      await downloadChartExport(state, 'wallpaper-png');
      expect(clickedDownloads).toContain('mandala-2027-wallpaper.png');

      await downloadChartExport(state, 'a4-pdf', { forcePrintZine: true });
      expect(mockPdfAddImage).toHaveBeenCalledTimes(1);
      expect(mockPdfSave).toHaveBeenCalledWith('mandala-2027-a4-zine.pdf');
    } finally {
      URL.createObjectURL = origCreateObjectURL;
      URL.revokeObjectURL = origRevokeObjectURL;
    }
  });
});

describe('ExportModal component & strict opt-in contribution flow', () => {
  const originalFetch = globalThis.fetch;
  let origCreateObjectURL: typeof URL.createObjectURL;
  let origRevokeObjectURL: typeof URL.revokeObjectURL;

  beforeEach(() => {
    localStorage.clear();
    clearContributedReceipt();
    mockPdfAddImage.mockClear();
    mockPdfSave.mockClear();

    origCreateObjectURL = URL.createObjectURL;
    origRevokeObjectURL = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn(() => 'blob:mock-export');
    URL.revokeObjectURL = vi.fn();

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((cb) => {
      cb(new Blob(['png-bytes'], { type: 'image/png' }));
    });
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue(
      'data:image/png;base64,AAAA'
    );
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    globalThis.fetch = originalFetch;
    URL.createObjectURL = origCreateObjectURL;
    URL.revokeObjectURL = origRevokeObjectURL;
    vi.restoreAllMocks();
  });

  it('returns null when open is false', () => {
    const { container } = render(
      <ExportModal open={false} onClose={vi.fn()} state={buildSampleChart()} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders opt-in checkbox UNCHECKED by default and displays tag-only privacy preview with zero custom words', () => {
    const state = buildSampleChart();
    render(<ExportModal open={true} onClose={vi.fn()} state={state} />);

    // Graceful fallback preview renders when jsdom returns null 2D context
    expect(screen.getByTestId('preview-fallback')).toBeInTheDocument();

    const optInCheckbox = screen.getByRole('checkbox', {
      name: /add my pillar categories anonymously/i,
    }) as HTMLInputElement;
    expect(optInCheckbox.checked).toBe(false);

    const preview = screen.getByTestId('privacy-preview');
    expect(preview.textContent).toContain('sleep');
    expect(preview.textContent).toContain('body');
    expect(preview.textContent).toMatch(/0 custom words ever leave your browser/i);

    // Must never leak custom titles, habits, or private subtitle in privacy preview
    expect(preview.textContent).not.toContain('My Super Secret Sleep Goal');
    expect(preview.textContent).not.toContain('secret banana routine');
    expect(preview.textContent).not.toContain('Secret Private Subtitle XYZ');
  });

  it('shows Ink-saver print style (Newspaper Zine) toggle only when A4 PDF is selected and passes it on download', async () => {
    render(<ExportModal open={true} onClose={vi.fn()} state={buildSampleChart()} />);

    expect(screen.queryByLabelText(/ink-saver print style/i)).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: /printable a4 pdf/i }));
    const zineToggle = screen.getByLabelText(/ink-saver print style/i) as HTMLInputElement;
    expect(zineToggle).toBeInTheDocument();
    expect(zineToggle.checked).toBe(false);

    fireEvent.click(zineToggle);
    expect(zineToggle.checked).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: /download printable a4 pdf/i }));
    await waitFor(() => {
      expect(mockPdfSave).toHaveBeenCalledWith('mandala-2027-a4-zine.pdf');
    });

    fireEvent.click(screen.getByRole('button', { name: /phone wallpaper/i }));
    expect(screen.queryByLabelText(/ink-saver print style/i)).toBeNull();
  });

  it('NEVER calls fetch(/api/contribute) when downloading with checkbox unchecked', async () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;

    render(<ExportModal open={true} onClose={vi.fn()} state={buildSampleChart()} />);

    fireEvent.click(screen.getByRole('button', { name: /download square png/i }));

    await waitFor(() => {
      expect(screen.getByText(/saved/i)).toBeInTheDocument();
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(hasContributedReceipt()).toBe(false);
  });

  it('calls POST /api/contribute at most ONCE across Square PNG, Phone Wallpaper, and A4 PDF exports (Review Focus #2)', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    const onContributeSuccess = vi.fn();

    render(
      <ExportModal
        open={true}
        onClose={vi.fn()}
        state={buildSampleChart()}
        onContributeSuccess={onContributeSuccess}
      />
    );

    // 1. Check opt-in and download Square PNG
    const optInCheckbox = screen.getByRole('checkbox', {
      name: /add my pillar categories anonymously/i,
    });
    fireEvent.click(optInCheckbox);
    fireEvent.click(screen.getByRole('button', { name: /download square png/i }));

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledTimes(1);
    });

    // Verify allowlisted tag-only payload and zero custom words
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/contribute');
    expect(init.method).toBe('POST');
    const bodyText = String(init.body);
    const parsed = JSON.parse(bodyText);
    expect(parsed).toEqual({
      pillars: ['sleep', 'body'],
      presets: ['sleep_in_bed_11pm', 'body_10k_steps'],
      theme: 'notebook',
    });
    expect(bodyText).not.toContain('Secret');
    expect(bodyText).not.toContain('banana');

    expect(hasContributedReceipt()).toBe(true);
    expect(onContributeSuccess).toHaveBeenCalledTimes(1);

    // Friendly already-counted note replaces checkbox
    expect(screen.getByText(/already counted in 2027 trends/i)).toBeInTheDocument();

    // 2. Switch to Phone Wallpaper and download -> must NOT re-send
    fireEvent.click(screen.getByRole('button', { name: /phone wallpaper/i }));
    fireEvent.click(screen.getByRole('button', { name: /download phone wallpaper/i }));

    await waitFor(() => {
      expect(screen.getByText(/saved phone wallpaper/i)).toBeInTheDocument();
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // 3. Switch to Printable A4 PDF and download -> must NOT re-send
    fireEvent.click(screen.getByRole('button', { name: /printable a4 pdf/i }));
    fireEvent.click(screen.getByRole('button', { name: /download printable a4 pdf/i }));

    await waitFor(() => {
      expect(mockPdfSave).toHaveBeenCalledTimes(1);
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('shows Already counted note immediately when receipt already exists in localStorage', () => {
    markContributedReceipt();
    render(<ExportModal open={true} onClose={vi.fn()} state={buildSampleChart()} />);

    expect(screen.getByText(/already counted in 2027 trends/i)).toBeInTheDocument();
    expect(
      screen.queryByRole('checkbox', { name: /add my pillar categories anonymously/i })
    ).toBeNull();
  });

  it('still completes local file download cleanly when POST /api/contribute fails (offline or HTTP 503)', async () => {
    // Case 1: Network offline (rejected promise)
    const fetchOffline = vi.fn().mockRejectedValue(new Error('Network offline'));
    globalThis.fetch = fetchOffline as unknown as typeof fetch;

    const clickSpy = vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {});

    const { unmount } = render(
      <ExportModal open={true} onClose={vi.fn()} state={buildSampleChart()} />
    );

    fireEvent.click(
      screen.getByRole('checkbox', { name: /add my pillar categories anonymously/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /download square png/i }));

    await waitFor(() => {
      expect(clickSpy).toHaveBeenCalledTimes(1);
      expect(fetchOffline).toHaveBeenCalledTimes(1);
    });

    expect(hasContributedReceipt()).toBe(false);
    expect(screen.getByText(/saved/i)).toBeInTheDocument();
    unmount();

    // Case 2: HTTP 503 server busy
    const fetch503 = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({ error: 'Quota exceeded' }),
    });
    globalThis.fetch = fetch503 as unknown as typeof fetch;

    render(<ExportModal open={true} onClose={vi.fn()} state={buildSampleChart()} />);
    fireEvent.click(
      screen.getByRole('checkbox', { name: /add my pillar categories anonymously/i })
    );
    fireEvent.click(screen.getByRole('button', { name: /download square png/i }));

    await waitFor(() => {
      expect(clickSpy).toHaveBeenCalledTimes(2);
      expect(fetch503).toHaveBeenCalledTimes(1);
    });

    expect(hasContributedReceipt()).toBe(false);
    expect(screen.getByText(/saved/i)).toBeInTheDocument();
  });

  it('closes on Escape key press and Close button click', () => {
    const onClose = vi.fn();
    render(<ExportModal open={true} onClose={onClose} state={buildSampleChart()} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
