import { useEffect, type JSX } from 'react';
import { useI18n } from '../i18n/I18nContext';
import type { ThemeSpec } from '../shared/themes';
import { StickmanArt } from './stickmen/StickmanArt';
import { SketchCard, SketchPill } from './ui/SketchFrame';

export interface HowItWorksModalProps {
  open: boolean;
  onClose: () => void;
  theme: ThemeSpec;
  onLoadExample?: () => void;
}

export function HowItWorksModal({
  open,
  onClose,
  theme,
  onLoadExample,
}: HowItWorksModalProps): JSX.Element | null {
  const { t } = useI18n();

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

  if (!open) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(18, 22, 20, 0.58)' }}
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="how-it-works-title"
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto"
        onClick={(event) => event.stopPropagation()}
      >
        <SketchCard
          theme={theme}
          variant="strong"
          tint={theme.paperBg}
          className="p-5 sm:p-6 space-y-4"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <StickmanArt
                kind="habits_luck"
                accent={theme.accent}
                gold={theme.gold}
                className="w-14 h-14 shrink-0"
                title={t.howModal.stickmanTitle}
              />
              <div>
                <h2
                  id="how-it-works-title"
                  className="font-hand text-2xl sm:text-3xl font-bold leading-tight"
                  style={{ color: theme.ink }}
                >
                  {t.howModal.title}
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: theme.inkMuted }}>
                  {t.howModal.subtitle}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.howModal.closeAria}
              className="sketch-btn px-2.5 py-1 text-sm font-bold leading-none shrink-0"
              style={{
                backgroundColor: theme.cardBg,
                color: theme.ink,
                borderColor: theme.border,
              }}
            >
              ×
            </button>
          </div>

          {/* Origin + Shohei Ohtani story */}
          <SketchCard
            theme={theme}
            variant="default"
            tint={theme.centerBg}
            className="p-3.5 sm:p-4 space-y-2"
          >
            <div className="flex items-center gap-2 flex-wrap">
              <SketchPill theme={theme} tone="accent" active>
                {t.howModal.methodPill}
              </SketchPill>
              <span className="text-xs font-semibold" style={{ color: theme.inkMuted }}>
                {t.howModal.methodMeta}
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: theme.ink }}>
              {t.howModal.p1Before}
              <strong>Shohei Ohtani</strong>
              {t.howModal.p1Mid1}
              <strong>{t.howModal.p1Pillars}</strong>
              {t.howModal.p1Mid2}
              <strong>{t.howModal.p1Habits}</strong>
              {t.howModal.p1End}
            </p>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: theme.inkMuted }}>
              {t.howModal.p2Before}
              <em>{t.howModal.p2Luck}</em>
              {t.howModal.p2Mid1}
              <strong>{t.howModal.p2Trash}</strong>
              {t.howModal.p2And}
              <strong>{t.howModal.p2Greet}</strong>
              {t.howModal.p2End}
            </p>
          </SketchCard>

          {/* 3 quick steps */}
          <ol className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <li
              className="sketch-border p-3 space-y-1"
              style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
            >
              <span
                className="font-hand text-base font-bold"
                style={{ color: theme.accent }}
              >
                {t.howModal.step1Title}
              </span>
              <p className="text-xs leading-snug" style={{ color: theme.inkMuted }}>
                {t.howModal.step1Before}
                <strong>2027</strong>
                {t.howModal.step1After}
              </p>
            </li>
            <li
              className="sketch-border p-3 space-y-1"
              style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
            >
              <span
                className="font-hand text-base font-bold"
                style={{ color: theme.sage }}
              >
                {t.howModal.step2Title}
              </span>
              <p className="text-xs leading-snug" style={{ color: theme.inkMuted }}>
                {t.howModal.step2Before}
                <strong>8/8</strong>
                {t.howModal.step2After}
              </p>
            </li>
            <li
              className="sketch-border p-3 space-y-1"
              style={{ backgroundColor: theme.cardBg, borderColor: theme.border }}
            >
              <span
                className="font-hand text-base font-bold"
                style={{ color: theme.gold }}
              >
                {t.howModal.step3Title}
              </span>
              <p className="text-xs leading-snug" style={{ color: theme.inkMuted }}>
                {t.howModal.step3Body}
              </p>
            </li>
          </ol>

          {/* Privacy guarantee */}
          <div
            className="sketch-dashed px-3 py-2 text-xs leading-relaxed"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.dashedBorder,
              color: theme.inkMuted,
            }}
          >
            <strong style={{ color: theme.ink }}>{t.howModal.privacyStrong}</strong>
            {t.howModal.privacyBody}
          </div>

          {/* Footer buttons */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
            {onLoadExample ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onLoadExample();
                }}
                className="sketch-btn px-3.5 py-2 text-xs sm:text-sm font-bold"
                style={{
                  backgroundColor: theme.cardBg,
                  color: theme.ink,
                  borderColor: theme.border,
                }}
              >
                {t.howModal.tryExample}
              </button>
            ) : null}
            <button
              type="button"
              onClick={onClose}
              className="sketch-btn px-4 py-2 text-xs sm:text-sm font-bold"
              style={{
                backgroundColor: theme.accent,
                color: theme.isDark ? '#1E2226' : '#FFFFFF',
                borderColor: theme.border,
              }}
            >
              {t.howModal.gotIt}
            </button>
          </div>
        </SketchCard>
      </div>
    </div>
  );
}
