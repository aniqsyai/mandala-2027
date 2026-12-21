import { bm } from '../i18n/bm';
import { en, type Locale } from '../i18n/en';
import { countBlockFilled, countTotalHabits } from '../shared/chartState';
import { THEMES } from '../shared/themes';
import type { ExportFormat, MandalaChartState, ThemeSpec } from '../shared/types';

const CANVAS_COPY = {
  en: en.canvas,
  bm: bm.canvas,
} as const;

export interface ExportLayout {
  width: number;
  height: number;
  gridX: number;
  gridY: number;
  gridSize: number;
  headerY: number;
  footerY: number;
}

export interface ExportOptions {
  forcePrintZine?: boolean;
  locale?: Locale;
}

/**
 * Standard 8-slot reading order around center (1, 1) inside a 3x3 block,
 * matching both the 8 pillars around `2027` and the 8 habits around each pillar.
 */
const RING_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [0, 0], // 0: top-left
  [0, 1], // 1: top-center
  [0, 2], // 2: top-right
  [1, 0], // 3: mid-left
  [1, 2], // 4: mid-right
  [2, 0], // 5: bottom-left
  [2, 1], // 6: bottom-center
  [2, 2], // 7: bottom-right
];

const HAND_FONT = "'Patrick Hand', 'Kalam', 'Comic Sans MS', cursive";
const BODY_FONT =
  "'Nunito', ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif";

export function computeExportLayout(format: ExportFormat): ExportLayout {
  switch (format) {
    case 'square-png':
      return {
        width: 2160,
        height: 2160,
        gridX: 198,
        gridY: 280,
        gridSize: 1764, // 9 * 196
        headerY: 128,
        footerY: 2104,
      };
    case 'wallpaper-png':
      return {
        width: 1080,
        height: 1920,
        gridX: 54,
        gridY: 660, // >= 600px top headroom for lock-screen clock & date
        gridSize: 972, // 9 * 108
        headerY: 530,
        footerY: 1712,
      };
    case 'a4-pdf':
      return {
        width: 1654, // Portrait A4 at 200 DPI (210mm x 297mm)
        height: 2339,
        gridX: 107,
        gridY: 440,
        gridSize: 1440, // 9 * 160
        headerY: 210,
        footerY: 2258,
      };
  }
}

export function buildExportFilename(
  format: ExportFormat,
  options?: ExportOptions
): string {
  switch (format) {
    case 'square-png':
      return 'mandala-2027-square.png';
    case 'wallpaper-png':
      return 'mandala-2027-wallpaper.png';
    case 'a4-pdf':
      return options?.forcePrintZine
        ? 'mandala-2027-a4-zine.pdf'
        : 'mandala-2027-a4.pdf';
  }
}

/** Deterministic pseudo-random jitter in [-amplitude, +amplitude] (no Math.random). */
function jitter(seed: number, amplitude: number): number {
  const raw = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  const frac = raw - Math.floor(raw);
  return (frac * 2 - 1) * amplitude;
}

function drawSketchyLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  wobble = 1.6
): void {
  const mx = (x1 + x2) / 2 + jitter(seed, wobble);
  const my = (y1 + y2) / 2 + jitter(seed + 1.7, wobble);
  ctx.beginPath();
  ctx.moveTo(x1 + jitter(seed + 2.3, wobble * 0.4), y1 + jitter(seed + 3.1, wobble * 0.4));
  ctx.quadraticCurveTo(
    mx,
    my,
    x2 + jitter(seed + 4.9, wobble * 0.4),
    y2 + jitter(seed + 5.7, wobble * 0.4)
  );
  ctx.stroke();
}

function drawSketchyRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: {
    fill?: string;
    stroke?: string;
    lineWidth?: number;
    dashed?: boolean;
    dashScale?: number;
    wobble?: number;
    seed?: number;
    radius?: number;
  }
): void {
  const {
    fill,
    stroke,
    lineWidth = 2,
    dashed = false,
    dashScale = 1,
    wobble = 1.4,
    seed = x * 0.13 + y * 0.29,
    radius = Math.min(w, h) * 0.06,
  } = options;

  const r = Math.max(2, Math.min(radius, 14));

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x + r, y + jitter(seed + 1, wobble * 0.45));
  ctx.quadraticCurveTo(
    x + w * 0.5,
    y + jitter(seed + 2, wobble),
    x + w - r,
    y + jitter(seed + 3, wobble * 0.45)
  );
  ctx.quadraticCurveTo(x + w, y, x + w + jitter(seed + 4, wobble * 0.35), y + r);
  ctx.quadraticCurveTo(
    x + w + jitter(seed + 5, wobble),
    y + h * 0.5,
    x + w + jitter(seed + 6, wobble * 0.35),
    y + h - r
  );
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h + jitter(seed + 7, wobble * 0.45));
  ctx.quadraticCurveTo(
    x + w * 0.5,
    y + h + jitter(seed + 8, wobble),
    x + r,
    y + h + jitter(seed + 9, wobble * 0.45)
  );
  ctx.quadraticCurveTo(x, y + h, x + jitter(seed + 10, wobble * 0.35), y + h - r);
  ctx.quadraticCurveTo(
    x + jitter(seed + 11, wobble),
    y + h * 0.5,
    x + jitter(seed + 12, wobble * 0.35),
    y + r
  );
  ctx.quadraticCurveTo(x, y, x + r, y + jitter(seed + 1, wobble * 0.45));
  ctx.closePath();

  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }

  if (stroke && lineWidth > 0) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    if (dashed) {
      ctx.setLineDash([7 * dashScale, 6 * dashScale]);
    } else {
      ctx.setLineDash([]);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawPaperBackground(
  ctx: CanvasRenderingContext2D,
  layout: ExportLayout,
  theme: ThemeSpec
): void {
  const { width, height } = layout;
  const scale = width / 1654;

  ctx.save();
  ctx.fillStyle = theme.paperBg;
  ctx.fillRect(0, 0, width, height);

  if (theme.id === 'notebook') {
    // Warm Hobonichi-style ruled horizontal lines
    const lineStep = Math.round(44 * scale);
    ctx.strokeStyle = 'rgba(164, 147, 121, 0.17)';
    ctx.lineWidth = Math.max(1, 1.2 * scale);
    for (let y = lineStep; y < height; y += lineStep) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Subtle warm sunrise vertical margin rule on the left
    ctx.strokeStyle = 'rgba(224, 90, 54, 0.14)';
    ctx.lineWidth = Math.max(1.2, 1.8 * scale);
    const marginX = Math.round(layout.gridX * 0.52);
    ctx.beginPath();
    ctx.moveTo(marginX, 0);
    ctx.lineTo(marginX, height);
    ctx.stroke();

    // Subtle deterministic paper grain flecks
    ctx.fillStyle = 'rgba(31, 36, 33, 0.03)';
    for (let i = 0; i < 90; i++) {
      const px = ((jitter(i * 3.1, 0.5) + 0.5) * width) % width;
      const py = ((jitter(i * 7.3 + 19, 0.5) + 0.5) * height) % height;
      ctx.fillRect(px, py, 2.2 * scale, 2.2 * scale);
    }
  } else if (theme.id === 'graph') {
    // Classic blue engineering grid
    const step = Math.round(36 * scale);
    ctx.strokeStyle = 'rgba(27, 59, 111, 0.095)';
    ctx.lineWidth = Math.max(1, 1.1 * scale);
    for (let x = step; x < width; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = step; y < height; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }
    // Red margin line
    ctx.strokeStyle = 'rgba(201, 59, 59, 0.18)';
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    const marginX = Math.round(layout.gridX * 0.5);
    ctx.beginPath();
    ctx.moveTo(marginX, 0);
    ctx.lineTo(marginX, height);
    ctx.stroke();
  } else if (theme.id === 'chalkboard') {
    // Soft dusty chalk clouds on matte slate
    if (typeof ctx.createRadialGradient === 'function') {
      const grad1 = ctx.createRadialGradient(
        width * 0.25,
        height * 0.22,
        10,
        width * 0.25,
        height * 0.22,
        width * 0.55
      );
      grad1.addColorStop(0, 'rgba(255, 255, 255, 0.055)');
      grad1.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const grad2 = ctx.createRadialGradient(
        width * 0.78,
        height * 0.76,
        10,
        width * 0.78,
        height * 0.76,
        width * 0.5
      );
      grad2.addColorStop(0, 'rgba(255, 255, 255, 0.04)');
      grad2.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);
    }

    // Chalk dust specks
    ctx.fillStyle = 'rgba(242, 242, 238, 0.07)';
    for (let i = 0; i < 110; i++) {
      const px = ((jitter(i * 5.7, 0.5) + 0.5) * width) % width;
      const py = ((jitter(i * 9.1 + 11, 0.5) + 0.5) * height) % height;
      ctx.fillRect(px, py, 2 * scale, 2 * scale);
    }
  } else {
    // Newspaper Zine: crisp pure white with minimalist editorial hairline border
    const pad = Math.round(36 * scale);
    ctx.strokeStyle = theme.ink;
    ctx.lineWidth = Math.max(1.5, 2 * scale);
    ctx.strokeRect(pad, pad, width - pad * 2, height - pad * 2);
  }

  ctx.restore();
}

/** Style B+D cheering stickman drawn directly on Canvas 2D (no foreignObject). */
function drawHeaderStickman(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  theme: ThemeSpec
): void {
  const s = size / 100;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.strokeStyle = theme.ink;
  ctx.lineWidth = 3.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Ground wobble
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, 42);
  ctx.quadraticCurveTo(0, 39, 30, 42);
  ctx.stroke();
  ctx.restore();

  // Head
  ctx.beginPath();
  ctx.arc(0, -18, 12, 0, Math.PI * 2);
  ctx.stroke();

  // Expressive excited eyes & wide grin
  ctx.fillStyle = theme.ink;
  ctx.beginPath();
  ctx.arc(-4, -20, 1.8, 0, Math.PI * 2);
  ctx.arc(4, -20, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-5, -13);
  ctx.quadraticCurveTo(0, -8, 5, -13);
  ctx.stroke();

  // Torso
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, -6);
  ctx.quadraticCurveTo(-2, 10, 0, 22);
  ctx.stroke();

  // Cheering arms raised high
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(-14, -8, -22, -22);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.quadraticCurveTo(15, -10, 23, -24);
  ctx.stroke();

  // Leaping legs
  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.quadraticCurveTo(-12, 30, -18, 38);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(0, 22);
  ctx.quadraticCurveTo(12, 30, 18, 38);
  ctx.stroke();

  // Little pennant flag in right hand
  ctx.beginPath();
  ctx.moveTo(23, -24);
  ctx.lineTo(28, -46);
  ctx.stroke();

  ctx.fillStyle = theme.accent;
  ctx.beginPath();
  ctx.moveTo(28, -46);
  ctx.lineTo(50, -39);
  ctx.lineTo(27, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Comic motion sparkle bursts in gold & accent
  ctx.strokeStyle = theme.gold;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-30, -30);
  ctx.lineTo(-36, -36);
  ctx.moveTo(-24, -37);
  ctx.lineTo(-27, -45);
  ctx.stroke();

  ctx.strokeStyle = theme.accent;
  ctx.beginPath();
  ctx.moveTo(8, -38);
  ctx.lineTo(10, -46);
  ctx.stroke();

  ctx.restore();
}

/** Traditional Japanese vermilion hanko seal stamp for 2027. */
function drawVermilionStamp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  yearLabel: string,
  theme: ThemeSpec
): void {
  const half = size / 2;
  const stampColor = theme.id === 'zine' ? theme.ink : theme.accent;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(-0.09);

  // Subtle translucent ink fill
  ctx.fillStyle = theme.id === 'zine' ? 'rgba(17, 17, 17, 0.06)' : `${theme.accent}18`;
  drawSketchyRect(ctx, -half, -half, size, size, {
    fill: ctx.fillStyle,
    stroke: stampColor,
    lineWidth: Math.max(2.4, size * 0.05),
    wobble: size * 0.025,
    seed: 2027,
    radius: size * 0.14,
  });

  // Inner double border
  const inset = size * 0.1;
  drawSketchyRect(ctx, -half + inset, -half + inset, size - inset * 2, size - inset * 2, {
    stroke: stampColor,
    lineWidth: Math.max(1.2, size * 0.022),
    wobble: size * 0.015,
    seed: 2028,
    radius: size * 0.08,
  });

  // Year digits + tiny sunrise rays inside seal
  ctx.fillStyle = stampColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${Math.round(size * 0.34)}px ${HAND_FONT}`;
  ctx.fillText(yearLabel.slice(0, 4) || '2027', 0, -size * 0.06);

  ctx.font = `700 ${Math.round(size * 0.17)}px ${BODY_FONT}`;
  ctx.fillText('MANDALA', 0, size * 0.24);

  ctx.restore();
}

function drawHeader(
  ctx: CanvasRenderingContext2D,
  state: MandalaChartState,
  layout: ExportLayout,
  format: ExportFormat,
  theme: ThemeSpec,
  locale: Locale
): void {
  const copy = CANVAS_COPY[locale];
  const yearLabel = state.yearLabel.trim() || '2027';
  const titleText = copy.chartTitle(yearLabel);
  const subtitleText = state.subtitle.trim();
  const centerX = layout.width / 2;
  const scale = layout.gridSize / 1440;

  const titleFontSize =
    format === 'wallpaper-png'
      ? 56
      : format === 'square-png'
        ? 84
        : 76;
  const subtitleFontSize =
    format === 'wallpaper-png'
      ? 24
      : format === 'square-png'
        ? 34
        : 32;

  ctx.save();

  // Main hand-drawn sketchy title
  ctx.fillStyle = theme.ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${titleFontSize}px ${HAND_FONT}`;
  const titleY = subtitleText ? layout.headerY - 14 * scale : layout.headerY;
  ctx.fillText(titleText, centerX, titleY);

  // Hand-drawn wavy sunrise underline under the title
  const measuredTitle = ctx.measureText(titleText).width;
  const underlineW = Math.min(measuredTitle * 0.85, layout.gridSize * 0.56);
  const underlineY = titleY + titleFontSize * 0.44;
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = Math.max(2.5, 4 * scale);
  ctx.lineCap = 'round';
  ctx.beginPath();
  const waveSteps = 10;
  const startX = centerX - underlineW / 2;
  ctx.moveTo(startX, underlineY);
  for (let i = 1; i <= waveSteps; i++) {
    const segX = startX + (underlineW * i) / waveSteps;
    const prevX = startX + (underlineW * (i - 0.5)) / waveSteps;
    const peak = i % 2 === 0 ? -3.5 * scale : 3.5 * scale;
    ctx.quadraticCurveTo(prevX, underlineY + peak, segX, underlineY);
  }
  ctx.stroke();

  // Private subtitle if present
  if (subtitleText) {
    ctx.fillStyle = theme.inkMuted;
    ctx.font = `600 ${subtitleFontSize}px ${BODY_FONT}`;
    ctx.fillText(subtitleText, centerX, underlineY + subtitleFontSize * 1.15);
  }

  // Left stickman doodle + right vermilion stamp aligned with grid edges
  const doodleSize =
    format === 'wallpaper-png' ? 84 : format === 'square-png' ? 124 : 116;
  const stampSize =
    format === 'wallpaper-png' ? 84 : format === 'square-png' ? 126 : 118;

  drawHeaderStickman(
    ctx,
    layout.gridX + doodleSize * 0.55,
    layout.headerY + 6 * scale,
    doodleSize,
    theme
  );

  drawVermilionStamp(
    ctx,
    layout.gridX + layout.gridSize - stampSize * 0.55,
    layout.headerY + 4 * scale,
    stampSize,
    yearLabel,
    theme
  );

  ctx.restore();
}

/**
 * Wraps text into at most `maxLines` lines that fit inside `maxWidth`.
 * Breaks long unspaced tokens cleanly so no cell text overflows.
 */
export function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  rawText: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const cleaned = rawText.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return [];
  }

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let current = '';

  const pushOverflowToken = (token: string) => {
    let chunk = '';
    for (const ch of token) {
      const candidate = chunk + ch;
      if (ctx.measureText(candidate).width > maxWidth && chunk.length > 0) {
        lines.push(chunk);
        chunk = ch;
      } else {
        chunk = candidate;
      }
    }
    current = chunk;
  };

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else if (!current) {
      pushOverflowToken(word);
    } else {
      lines.push(current);
      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
      } else {
        current = '';
        pushOverflowToken(word);
      }
    }
  }

  if (current) {
    lines.push(current);
  }

  if (lines.length <= maxLines) {
    return lines;
  }

  const clamped = lines.slice(0, maxLines);
  let last = clamped[maxLines - 1];
  while (last.length > 1 && ctx.measureText(`${last}…`).width > maxWidth) {
    last = last.slice(0, -1).trimEnd();
  }
  clamped[maxLines - 1] = `${last}…`;
  return clamped;
}

function drawWrappedCellText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  options: {
    color: string;
    bold?: boolean;
    handFont?: boolean;
    baseFontSize: number;
  }
): void {
  const trimmed = text.trim();
  if (!trimmed) {
    return;
  }

  const padX = w * 0.1;
  const maxWidth = Math.max(12, w - padX * 2);
  const fontFamily = options.handFont ? HAND_FONT : BODY_FONT;
  const weight = options.bold ? '700' : '600';

  // Step down font size slightly for dense text so every habit remains crisp & legible
  const tiers = [
    { size: options.baseFontSize, maxLines: 3 },
    { size: options.baseFontSize * 0.86, maxLines: 4 },
    { size: options.baseFontSize * 0.74, maxLines: 4 },
  ];

  let chosenSize = tiers[tiers.length - 1].size;
  let lines: string[] = [];

  for (const tier of tiers) {
    ctx.font = `${weight} ${Math.round(tier.size)}px ${fontFamily}`;
    const candidateLines = wrapTextLines(ctx, trimmed, maxWidth, tier.maxLines + 1);
    if (candidateLines.length <= tier.maxLines) {
      chosenSize = tier.size;
      lines = candidateLines;
      break;
    }
    chosenSize = tier.size;
    lines = wrapTextLines(ctx, trimmed, maxWidth, tier.maxLines);
  }

  ctx.save();
  ctx.fillStyle = options.color;
  ctx.font = `${weight} ${Math.round(chosenSize)}px ${fontFamily}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lineHeight = chosenSize * 1.24;
  const totalTextHeight = lines.length * lineHeight;
  const startY = y + h / 2 - totalTextHeight / 2 + lineHeight / 2;

  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], x + w / 2, startY + i * lineHeight);
  }

  ctx.restore();
}

/** Tiny hand-drawn vermilion checkmark seal placed on 8/8 completed pillars in the center block. */
function drawCompletionSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  theme: ThemeSpec
): void {
  const sealColor = theme.id === 'zine' ? theme.ink : theme.accent;
  ctx.save();
  ctx.strokeStyle = sealColor;
  ctx.fillStyle = theme.id === 'zine' ? '#FFFFFF' : theme.cardBg;
  ctx.lineWidth = Math.max(1.5, radius * 0.22);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.42, cy + radius * 0.02);
  ctx.lineTo(cx - radius * 0.1, cy + radius * 0.36);
  ctx.lineTo(cx + radius * 0.46, cy - radius * 0.34);
  ctx.stroke();
  ctx.restore();
}

function drawMandalaGrid(
  ctx: CanvasRenderingContext2D,
  state: MandalaChartState,
  layout: ExportLayout,
  theme: ThemeSpec
): void {
  const { gridX, gridY, gridSize } = layout;
  const scale = gridSize / 1440;

  const blockGap = Math.round(gridSize * 0.015);
  const blockSize = (gridSize - blockGap * 2) / 3;
  const blockPad = Math.round(blockSize * 0.025);
  const cellGap = Math.round(blockSize * 0.018);
  const cellSize = (blockSize - blockPad * 2 - cellGap * 2) / 3;

  const habitFontSize = Math.max(11, Math.round(cellSize * 0.145));
  const pillarFontSize = Math.max(13, Math.round(cellSize * 0.165));

  // Helper to compute block top-left
  const getBlockOrigin = (blockRow: number, blockCol: number) => ({
    bx: gridX + blockCol * (blockSize + blockGap),
    by: gridY + blockRow * (blockSize + blockGap),
  });

  // Helper to compute cell top-left inside a block
  const getCellOrigin = (bx: number, by: number, cellRow: number, cellCol: number) => ({
    cx: bx + blockPad + cellCol * (cellSize + cellGap),
    cy: by + blockPad + cellRow * (cellSize + cellGap),
  });

  // 1. Draw the 8 outer 3x3 pillar blocks
  for (let p = 0; p < 8; p++) {
    const pillar = state.pillars[p];
    const [bRow, bCol] = RING_OFFSETS[p];
    const { bx, by } = getBlockOrigin(bRow, bCol);
    const tint = theme.blockTints[p];
    const filledCount = countBlockFilled(pillar);
    const isComplete = filledCount === 8;

    // Celebratory warm gold halo on 8/8 complete blocks
    if (isComplete) {
      drawSketchyRect(ctx, bx - 4 * scale, by - 4 * scale, blockSize + 8 * scale, blockSize + 8 * scale, {
        stroke: theme.gold,
        lineWidth: Math.max(2.5, 4.5 * scale),
        wobble: 1.8 * scale,
        seed: 500 + p * 17,
        radius: 12 * scale,
      });
    }

    // Outer 3x3 block card frame
    drawSketchyRect(ctx, bx, by, blockSize, blockSize, {
      fill: theme.cardBg,
      stroke: isComplete ? theme.gold : theme.border,
      lineWidth: Math.max(1.8, (isComplete ? 3.2 : 2.2) * scale),
      wobble: 1.5 * scale,
      seed: 100 + p * 13,
      radius: 10 * scale,
    });

    // Center cell of outer block = mirrored pillar title
    const centerOrigin = getCellOrigin(bx, by, 1, 1);
    const hasPillarTitle = pillar.title.trim().length > 0;
    drawSketchyRect(ctx, centerOrigin.cx, centerOrigin.cy, cellSize, cellSize, {
      fill: hasPillarTitle || filledCount > 0 ? tint : theme.paperBg,
      stroke: hasPillarTitle || filledCount > 0 ? theme.border : theme.dashedBorder,
      lineWidth: Math.max(1.6, 2.4 * scale),
      dashed: !hasPillarTitle && filledCount === 0,
      dashScale: scale,
      wobble: 1.1 * scale,
      seed: 200 + p * 23,
      radius: 7 * scale,
    });

    if (hasPillarTitle) {
      drawWrappedCellText(
        ctx,
        pillar.title,
        centerOrigin.cx,
        centerOrigin.cy,
        cellSize,
        cellSize,
        {
          color: theme.ink,
          bold: true,
          baseFontSize: pillarFontSize,
        }
      );
    }

    // 8 outer habit cells around the pillar center
    for (let h = 0; h < 8; h++) {
      const habit = pillar.habits[h];
      const [hRow, hCol] = RING_OFFSETS[h];
      const { cx, cy } = getCellOrigin(bx, by, hRow, hCol);
      const isFilled = habit.text.trim().length > 0;

      drawSketchyRect(ctx, cx, cy, cellSize, cellSize, {
        fill: isFilled ? tint : theme.id === 'zine' ? '#FFFFFF' : theme.cardBg,
        stroke: isFilled ? theme.border : theme.dashedBorder,
        lineWidth: Math.max(1.1, (isFilled ? 1.8 : 1.3) * scale),
        dashed: !isFilled,
        dashScale: scale,
        wobble: 0.9 * scale,
        seed: 300 + p * 31 + h * 7,
        radius: 6 * scale,
      });

      if (isFilled) {
        drawWrappedCellText(ctx, habit.text, cx, cy, cellSize, cellSize, {
          color: theme.ink,
          bold: false,
          baseFontSize: habitFontSize,
        });
      }
    }
  }

  // 2. Draw the highlighted Center 3x3 Block (2027 + 8 pillars)
  const { bx: cbx, by: cby } = getBlockOrigin(1, 1);

  // Outer double sketchy border around center 3x3 block
  drawSketchyRect(
    ctx,
    cbx - 5 * scale,
    cby - 5 * scale,
    blockSize + 10 * scale,
    blockSize + 10 * scale,
    {
      stroke: theme.id === 'zine' ? theme.ink : theme.accent,
      lineWidth: Math.max(2, 3 * scale),
      wobble: 1.8 * scale,
      seed: 901,
      radius: 12 * scale,
    }
  );

  drawSketchyRect(ctx, cbx, cby, blockSize, blockSize, {
    fill: theme.centerBg,
    stroke: theme.border,
    lineWidth: Math.max(2.4, 3.6 * scale),
    wobble: 1.5 * scale,
    seed: 902,
    radius: 10 * scale,
  });

  // Center-most 2027 cell (1, 1)
  const yearOrigin = getCellOrigin(cbx, cby, 1, 1);
  drawSketchyRect(ctx, yearOrigin.cx, yearOrigin.cy, cellSize, cellSize, {
    fill: theme.centerCellBg,
    stroke: theme.id === 'zine' ? theme.ink : theme.accent,
    lineWidth: Math.max(2, 3.2 * scale),
    wobble: 1.3 * scale,
    seed: 999,
    radius: 8 * scale,
  });

  // Tiny sunrise rays inside the 2027 center box
  ctx.save();
  ctx.strokeStyle = theme.id === 'zine' ? theme.inkMuted : theme.gold;
  ctx.lineWidth = Math.max(1.5, 2.2 * scale);
  ctx.lineCap = 'round';
  const yCenterX = yearOrigin.cx + cellSize / 2;
  const yCenterY = yearOrigin.cy + cellSize * 0.24;
  for (let i = -2; i <= 2; i++) {
    const angle = -Math.PI / 2 + i * 0.42;
    const r1 = cellSize * 0.1;
    const r2 = cellSize * 0.17;
    ctx.beginPath();
    ctx.moveTo(yCenterX + Math.cos(angle) * r1, yCenterY + Math.sin(angle) * r1);
    ctx.lineTo(yCenterX + Math.cos(angle) * r2, yCenterY + Math.sin(angle) * r2);
    ctx.stroke();
  }
  ctx.restore();

  // Bold 2027 label
  ctx.save();
  ctx.fillStyle = theme.id === 'zine' ? theme.ink : theme.accent;
  ctx.font = `700 ${Math.round(cellSize * 0.34)}px ${HAND_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    state.yearLabel.trim() || '2027',
    yearOrigin.cx + cellSize / 2,
    yearOrigin.cy + cellSize * 0.56
  );
  ctx.restore();

  // 8 inner pillar cells around 2027
  for (let p = 0; p < 8; p++) {
    const pillar = state.pillars[p];
    const [pRow, pCol] = RING_OFFSETS[p];
    const { cx, cy } = getCellOrigin(cbx, cby, pRow, pCol);
    const tint = theme.blockTints[p];
    const hasTitle = pillar.title.trim().length > 0;
    const filledCount = countBlockFilled(pillar);
    const isComplete = filledCount === 8;

    drawSketchyRect(ctx, cx, cy, cellSize, cellSize, {
      fill: hasTitle || filledCount > 0 ? tint : theme.cardBg,
      stroke: isComplete
        ? theme.id === 'zine'
          ? theme.ink
          : theme.accent
        : hasTitle || filledCount > 0
          ? theme.border
          : theme.dashedBorder,
      lineWidth: Math.max(1.5, (isComplete ? 2.6 : 2) * scale),
      dashed: !hasTitle && filledCount === 0,
      dashScale: scale,
      wobble: 1.1 * scale,
      seed: 700 + p * 19,
      radius: 7 * scale,
    });

    if (hasTitle) {
      drawWrappedCellText(ctx, pillar.title, cx, cy, cellSize, cellSize, {
        color: theme.ink,
        bold: true,
        baseFontSize: pillarFontSize,
      });
    }

    if (isComplete) {
      const sealRadius = Math.max(7, cellSize * 0.11);
      drawCompletionSeal(
        ctx,
        cx + cellSize - sealRadius * 1.15,
        cy + sealRadius * 1.15,
        sealRadius,
        theme
      );
    }
  }
}

/** Print-friendly monthly check-in row rendered below the grid on A4 PDF exports. */
function drawA4CheckinStrip(
  ctx: CanvasRenderingContext2D,
  layout: ExportLayout,
  theme: ThemeSpec,
  locale: Locale
): void {
  const copy = CANVAS_COPY[locale];
  const stripTop = layout.gridY + layout.gridSize + 68;
  const { gridX, gridSize } = layout;

  ctx.save();
  ctx.fillStyle = theme.inkMuted;
  ctx.font = `700 22px ${HAND_FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(copy.monthlyCheckins, gridX, stripTop);

  // Subtle horizontal sketch rule
  ctx.strokeStyle = theme.dashedBorder;
  ctx.lineWidth = 1.6;
  drawSketchyLine(ctx, gridX + 270, stripTop, gridX + gridSize, stripTop, 404, 1.8);

  const boxRowY = stripTop + 34;
  const colW = gridSize / copy.months.length;
  const boxSize = 36;

  for (let i = 0; i < copy.months.length; i++) {
    const cx = gridX + i * colW + colW / 2;
    drawSketchyRect(ctx, cx - boxSize / 2, boxRowY, boxSize, boxSize, {
      fill: theme.cardBg,
      stroke: theme.border,
      lineWidth: 1.8,
      wobble: 0.9,
      seed: 1200 + i * 11,
      radius: 5,
    });
    ctx.fillStyle = theme.inkMuted;
    ctx.font = `700 16px ${BODY_FONT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(copy.months[i], cx, boxRowY + boxSize + 10);
  }

  ctx.restore();
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  state: MandalaChartState,
  layout: ExportLayout,
  format: ExportFormat,
  theme: ThemeSpec,
  locale: Locale
): void {
  const copy = CANVAS_COPY[locale];
  const totalHabits = countTotalHabits(state);
  const fontSize = format === 'wallpaper-png' ? 18 : format === 'square-png' ? 24 : 20;

  ctx.save();
  ctx.fillStyle = theme.inkMuted;
  ctx.globalAlpha = 0.85;
  ctx.font = `600 ${fontSize}px ${BODY_FONT}`;
  ctx.textBaseline = 'middle';

  ctx.textAlign = 'left';
  ctx.fillText(
    copy.footerLeft(state.yearLabel.trim() || '2027'),
    layout.gridX,
    layout.footerY
  );

  ctx.textAlign = 'right';
  ctx.fillText(
    copy.footerRight(totalHabits),
    layout.gridX + layout.gridSize,
    layout.footerY
  );
  ctx.restore();
}

/**
 * Pure deterministic HTML5 Canvas 2D renderer for the 9x9 Mandala Chart.
 * Works cleanly across browsers without fragile SVG foreignObject quirks,
 * and returns a sized canvas gracefully in jsdom where 2D context may be null.
 */
export function renderChartToCanvas(
  state: MandalaChartState,
  format: ExportFormat,
  options?: ExportOptions
): HTMLCanvasElement {
  const layout = computeExportLayout(format);
  const canvas = document.createElement('canvas');
  canvas.width = layout.width;
  canvas.height = layout.height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return canvas;
  }

  const effectiveTheme = options?.forcePrintZine
    ? THEMES.zine
    : (THEMES[state.theme] ?? THEMES.notebook);
  const locale: Locale = options?.locale === 'bm' ? 'bm' : 'en';

  drawPaperBackground(ctx, layout, effectiveTheme);
  drawHeader(ctx, state, layout, format, effectiveTheme, locale);
  drawMandalaGrid(ctx, state, layout, effectiveTheme);

  if (format === 'a4-pdf') {
    drawA4CheckinStrip(ctx, layout, effectiveTheme, locale);
  }

  drawFooter(ctx, state, layout, format, effectiveTheme, locale);

  return canvas;
}

function triggerAnchorDownload(href: string, filename: string): void {
  const link = document.createElement('a');
  link.href = href;
  link.download = filename;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (typeof canvas.toBlob === 'function') {
      try {
        canvas.toBlob((blob) => resolve(blob), 'image/png');
        return;
      } catch {
        // Fall back to dataURL path below
      }
    }
    resolve(null);
  });
}

/**
 * Renders the chart to a crisp Canvas and triggers a client-side file download:
 * - PNG Blob download for `square-png` and `wallpaper-png`
 * - Portrait A4 PDF wrapped via `jspdf` for `a4-pdf`
 */
export async function downloadChartExport(
  state: MandalaChartState,
  format: ExportFormat,
  options?: ExportOptions
): Promise<void> {
  const canvas = renderChartToCanvas(state, format, options);
  const filename = buildExportFilename(format, options);

  if (format === 'a4-pdf') {
    const { jsPDF } = await import('jspdf');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });
    const dataUrl = canvas.toDataURL('image/png');
    if (dataUrl && dataUrl.startsWith('data:image/')) {
      pdf.addImage(dataUrl, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
    }
    pdf.save(filename);
    return;
  }

  const blob = await canvasToPngBlob(canvas);
  if (blob && typeof URL.createObjectURL === 'function') {
    const objectUrl = URL.createObjectURL(blob);
    triggerAnchorDownload(objectUrl, filename);
    setTimeout(() => {
      if (typeof URL.revokeObjectURL === 'function') {
        URL.revokeObjectURL(objectUrl);
      }
    }, 1000);
    return;
  }

  // Fallback for environments where toBlob returns null
  const dataUrl = canvas.toDataURL('image/png');
  triggerAnchorDownload(dataUrl || 'data:image/png;base64,', filename);
}
