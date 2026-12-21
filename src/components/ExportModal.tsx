import { useEffect, useMemo, useRef, useState } from 'react';
import type { JSX } from 'react';
import { TRANSLATIONS, useI18n } from '../i18n/I18nContext';
import {
  buildAnonymousPayload,
  countTotalHabits,
  hasContributedReceipt,
  markContributedReceipt,
} from '../shared/chartState';
import { THEMES } from '../shared/themes';
import type { ExportFormat, MandalaChartState } from '../shared/types';
import {
  computeExportLayout,
  downloadChartExport,
  renderChartToCanvas,
} from '../export/renderChartCanvas';
import { StickmanArt } from './stickmen/StickmanArt';
import { SketchCard, SketchPill } from './ui/SketchFrame';

export interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  state: MandalaChartState;
  onContributeSuccess?: () => void;
}

interface FormatMeta {
  id: ExportFormat;
  dimensions: string;
}

const FORMAT_META: ReadonlyArray<FormatMeta> = [
  { id: 'square-png', dimensions: '2160×2160' },
  { id: 'wallpaper-png', dimensions: '1080×1920' },
  { id: 'a4-pdf', dimensions: '210×297mm' },
];

export function ExportModal({
  open,
  onClose,
  state,
  onContributeSuccess,
}: ExportModalProps): JSX.Element | null {
  const { locale, t, getThemeName } = useI18n();
  const [format, setFormat] = useState<ExportFormat>('square-png');
  const [forcePrintZine, setForcePrintZine] = useState(false);
  // STRICT OPT-IN: always unchecked by default
  const [optIn, setOptIn] = useState(false);
  const [alreadyContributed, setAlreadyContributed] = useState<boolean>(() =>
    hasContributedReceipt()
  );
  const [isExporting, setIsExporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [canvasSupported, setCanvasSupported] = useState(true);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const submittingRef = useRef(false);

  const theme = THEMES[state.theme] ?? THEMES.notebook;
  const previewTheme =
    format === 'a4-pdf' && forcePrintZine ? THEMES.zine : theme;

  const anonymousPayload = useMemo(
    () => buildAnonymousPayload(state, TRANSLATIONS.bm.presets),
    [state]
  );
  const totalHabits = useMemo(() => countTotalHabits(state), [state]);
  const formatOptions = useMemo(
    () =>
      FORMAT_META.map((meta) => ({
        ...meta,
        ...t.exportModal.formats[meta.id],
      })),
    [t]
  );
  const activeOption =
    formatOptions.find((item) => item.id === format) ?? formatOptions[0];

  // Re-sync receipt state & reset transient UI whenever modal opens
  useEffect(() => {
    if (!open) {
      return;
    }
    setAlreadyContributed(hasContributedReceipt());
    setOptIn(false);
    setStatusMessage(null);
  }, [open]);

  // Close on Escape key
  useEffect(() => {
    if (!open) {
      return;
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  // Render live Canvas preview thumbnail (with graceful fallback in jsdom)
  useEffect(() => {
    if (!open) {
      return;
    }
    const previewCanvas = previewCanvasRef.current;
    if (!previewCanvas) {
      return;
    }

    const previewCtx = previewCanvas.getContext('2d');
    if (!previewCtx) {
      setCanvasSupported(false);
      return;
    }

    setCanvasSupported(true);
    const layout = computeExportLayout(format);
    const maxDim = 260;
    const scale = Math.min(maxDim / layout.width, maxDim / layout.height);
    const targetW = Math.max(1, Math.round(layout.width * scale));
    const targetH = Math.max(1, Math.round(layout.height * scale));

    previewCanvas.width = targetW;
    previewCanvas.height = targetH;

    const fullCanvas = renderChartToCanvas(state, format, {
      forcePrintZine: format === 'a4-pdf' && forcePrintZine,
      locale,
    });

    previewCtx.clearRect(0, 0, targetW, targetH);
    previewCtx.drawImage(fullCanvas, 0, 0, targetW, targetH);
  }, [open, state, format, forcePrintZine, locale]);

  if (!open) {
    return null;
  }

  const handleDownload = async () => {
    if (submittingRef.current) {
      return;
    }
    submittingRef.current = true;
    setIsExporting(true);
    setStatusMessage(null);

    const exportOptions = {
      forcePrintZine: format === 'a4-pdf' && forcePrintZine,
      locale,
    };

    try {
      // 1. Always execute local file download cleanly regardless of network status
      await downloadChartExport(state, format, exportOptions);

      // 2. Strict opt-in anonymous tag contribution (at most ONCE per chart receipt)
      if (optIn && !hasContributedReceipt() && anonymousPayload) {
        try {
          const response = await fetch('/api/contribute', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(anonymousPayload),
          });
          if (response.ok) {
            markContributedReceipt();
            setAlreadyContributed(true);
            setOptIn(false);
            onContributeSuccess?.();
            setStatusMessage(
              t.exportModal.savedWithTrends(activeOption.title)
            );
          } else {
            setStatusMessage(
              t.exportModal.savedTrendsBusy(activeOption.title)
            );
          }
        } catch {
          setStatusMessage(t.exportModal.savedOffline(activeOption.title));
        }
      } else {
        setStatusMessage(t.exportModal.savedLocal(activeOption.title));
      }
    } catch {
      setStatusMessage(t.exportModal.exportError);
    } finally {
      submittingRef.current = false;
      setIsExporting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(18, 22, 20, 0.58)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
        className="w-full max-w-2xl max-h-[92vh] overflow-y-auto"
        onClick={(event) => event.stopPropagation()}
      >
        <SketchCard
          theme={theme}
          variant="strong"
          tint={theme.paperBg}
          className="p-5 sm:p-6"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div>
              <h2
                id="export-modal-title"
                className="font-hand text-2xl sm:text-3xl font-bold leading-tight"
                style={{ color: theme.ink }}
              >
                {t.exportModal.title}
              </h2>
              <p className="text-xs sm:text-sm mt-0.5" style={{ color: theme.inkMuted }}>
                {t.exportModal.subtitle(totalHabits)}
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.exportModal.closeAria}
              className="sketch-btn px-2.5 py-1 text-sm font-bold leading-none"
              style={{
                backgroundColor: theme.cardBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
            >
              ×
            </button>
          </div>

          {/* Main Grid: Format Selector + Live Preview */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-5">
            {/* Format Picker */}
            <div className="md:col-span-7 flex flex-col gap-2.5">
              <span
                className="text-xs font-bold uppercase tracking-wide"
                style={{ color: theme.inkMuted }}
              >
                {t.exportModal.chooseFormat}
              </span>

              {formatOptions.map((option) => {
                const selected = format === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setFormat(option.id);
                      setStatusMessage(null);
                    }}
                    className="sketch-btn text-left p-3 flex items-center justify-between gap-3"
                    style={{
                      backgroundColor: selected ? theme.centerBg : theme.cardBg,
                      color: theme.ink,
                      borderColor: selected ? theme.accent : theme.border,
                    }}
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm">{option.title}</span>
                        <SketchPill
                          theme={theme}
                          tone={selected ? 'accent' : 'muted'}
                          active={selected}
                        >
                          {option.dimensions}
                        </SketchPill>
                      </div>
                      <p
                        className="text-xs mt-1 leading-snug"
                        style={{ color: theme.inkMuted }}
                      >
                        {option.subtitle}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="font-hand text-lg font-bold shrink-0"
                      style={{ color: selected ? theme.accent : theme.inkMuted }}
                    >
                      {selected ? '✓' : '○'}
                    </span>
                  </button>
                );
              })}

              {/* A4 Ink-Saver Toggle */}
              {format === 'a4-pdf' ? (
                <label
                  className="sketch-dashed p-3 mt-1 flex items-center gap-2.5 cursor-pointer text-xs sm:text-sm"
                  style={{
                    backgroundColor: theme.cardBg,
                    color: theme.ink,
                    borderColor: theme.border,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={forcePrintZine}
                    onChange={(event) => setForcePrintZine(event.target.checked)}
                    className="h-4 w-4 shrink-0 accent-current cursor-pointer"
                  />
                  <span>
                    <strong>{t.exportModal.inkSaverStrong}</strong>
                    {t.exportModal.inkSaverRest}
                  </span>
                </label>
              ) : null}
            </div>

            {/* Live Preview Thumbnail */}
            <div className="md:col-span-5 flex flex-col gap-2">
              <span
                className="text-xs font-bold uppercase tracking-wide"
                style={{ color: theme.inkMuted }}
              >
                {t.exportModal.livePreview}
              </span>

              <SketchCard
                theme={theme}
                variant="dashed"
                tint={theme.cardBg}
                className="flex-1 min-h-[210px] p-3 flex flex-col items-center justify-center gap-2"
              >
                <canvas
                  ref={previewCanvasRef}
                  aria-label={t.exportModal.previewAria(activeOption.title)}
                  className={
                    canvasSupported
                      ? 'max-w-full max-h-[220px] rounded shadow-sm border'
                      : 'hidden'
                  }
                  style={{ borderColor: previewTheme.border }}
                />

                {!canvasSupported ? (
                  <div
                    data-testid="preview-fallback"
                    className="w-full max-w-[180px] p-3 sketch-border flex flex-col items-center gap-2 text-center"
                    style={{
                      backgroundColor: previewTheme.paperBg,
                      color: previewTheme.ink,
                      borderColor: previewTheme.border,
                    }}
                  >
                    <span className="font-hand text-base font-bold">
                      {state.yearLabel || '2027'} Mandala
                    </span>
                    <div className="grid grid-cols-3 gap-1 w-24 h-24">
                      {Array.from({ length: 9 }).map((_, idx) => (
                        <div
                          key={idx}
                          className="rounded-xs border"
                          style={{
                            borderColor:
                              idx === 4 ? previewTheme.accent : previewTheme.border,
                            backgroundColor:
                              idx === 4
                                ? previewTheme.centerCellBg
                                : previewTheme.blockTints[idx < 4 ? idx : idx - 1],
                          }}
                        />
                      ))}
                    </div>
                    <span
                      className="text-[11px] font-semibold"
                      style={{ color: previewTheme.inkMuted }}
                    >
                      {activeOption.dimensions}
                    </span>
                  </div>
                ) : null}

                <span
                  className="text-[11px] font-semibold"
                  style={{ color: theme.inkMuted }}
                >
                  {t.exportModal.styleLabel(getThemeName(previewTheme.id))}
                </span>
              </SketchCard>
            </div>
          </div>

          {/* Strict Opt-In Anonymous Contribution Box */}
          <SketchCard
            theme={theme}
            variant={alreadyContributed ? 'celebrate' : 'default'}
            tint={alreadyContributed ? theme.centerBg : theme.cardBg}
            className="p-3.5 sm:p-4 mb-5"
          >
            <div className="flex items-start gap-3">
              <StickmanArt
                kind={alreadyContributed ? 'celebrate' : 'goal2027'}
                accent={theme.accent}
                gold={theme.gold}
                className="w-14 h-14 sm:w-16 sm:h-16 shrink-0"
                title={
                  alreadyContributed
                    ? t.exportModal.stickmanDone
                    : t.exportModal.stickmanInvite
                }
              />

              <div className="flex-1 min-w-0">
                {alreadyContributed ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <SketchPill theme={theme} tone="sage" active>
                        {t.exportModal.alreadyCountedPill}
                      </SketchPill>
                    </div>
                    <p className="text-xs leading-relaxed" style={{ color: theme.inkMuted }}>
                      {t.exportModal.alreadyCountedBody}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={optIn}
                        disabled={!anonymousPayload}
                        onChange={(event) => setOptIn(event.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer"
                      />
                      <span
                        className="text-xs sm:text-sm font-semibold leading-snug"
                        style={{ color: theme.ink }}
                      >
                        {t.exportModal.optInLabel}
                        <span
                          className="font-normal"
                          style={{ color: theme.inkMuted }}
                        >
                          {t.exportModal.optInSub}
                        </span>
                      </span>
                    </label>

                    <div
                      data-testid="privacy-preview"
                      className="sketch-dashed px-2.5 py-2 text-xs leading-relaxed"
                      style={{
                        backgroundColor: theme.paperBg,
                        borderColor: theme.dashedBorder,
                        color: theme.inkMuted,
                      }}
                    >
                      {anonymousPayload ? (
                        <>
                          <span className="font-semibold" style={{ color: theme.ink }}>
                            {t.exportModal.whatSentLabel}
                          </span>
                          <code
                            className="font-mono font-semibold"
                            style={{ color: theme.accent }}
                          >
                            {anonymousPayload.pillars.join(', ')}
                          </code>
                          {anonymousPayload.presets.length > 0 ? (
                            <span>
                              {t.exportModal.starterPresetSuffix(anonymousPayload.presets.length)}
                              {t.exportModal.themeLabel}:{' '}
                              <code className="font-mono">{anonymousPayload.theme}</code>)
                            </span>
                          ) : (
                            <span>
                              {' '}
                              ({t.exportModal.themeLabel}:{' '}
                              <code className="font-mono">{anonymousPayload.theme}</code>)
                            </span>
                          )}
                          {' — '}
                          <strong style={{ color: theme.ink }}>
                            {t.exportModal.zeroWordsStrong}
                          </strong>
                        </>
                      ) : (
                        <span>{t.exportModal.emptyShareHint}</span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </SketchCard>

          {/* Status Feedback + Action Buttons */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs font-semibold min-h-[1.25rem]" role="status">
              {statusMessage ? (
                <span style={{ color: theme.sage }}>{statusMessage}</span>
              ) : (
                <span style={{ color: theme.inkMuted }}>
                  {t.exportModal.privateFooter}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 justify-end">
              <button
                type="button"
                onClick={onClose}
                className="sketch-btn px-4 py-2 text-sm font-bold"
                style={{
                  backgroundColor: theme.cardBg,
                  color: theme.ink,
                  borderColor: theme.border,
                }}
              >
                {t.exportModal.close}
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownload}
                className="sketch-btn px-5 py-2 text-sm font-bold"
                style={{
                  backgroundColor: theme.accent,
                  color: theme.isDark ? '#1E2226' : '#FFFFFF',
                  borderColor: theme.border,
                }}
              >
                {isExporting ? t.exportModal.generating : activeOption.buttonLabel}
              </button>
            </div>
          </div>
        </SketchCard>
      </div>
    </div>
  );
}
