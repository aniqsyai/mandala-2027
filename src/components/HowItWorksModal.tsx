import { useEffect, type JSX } from 'react';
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
                title="Stickman sweeping up tiny lucky habits"
              />
              <div>
                <h2
                  id="how-it-works-title"
                  className="font-hand text-2xl sm:text-3xl font-bold leading-tight"
                  style={{ color: theme.ink }}
                >
                  What is a 9×9 Mandala Chart?
                </h2>
                <p className="text-xs sm:text-sm" style={{ color: theme.inkMuted }}>
                  Turn one fuzzy New Year wish into 64 concrete tiny steps.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close how it works"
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
                The Shohei Ohtani Method
              </SketchPill>
              <span className="text-xs font-semibold" style={{ color: theme.inkMuted }}>
                Mandalart · Open Window 64
              </span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: theme.ink }}>
              Created in Japan by Yasuo Matsumura and popularized worldwide by{' '}
              <strong>Shohei Ohtani</strong> in high school, the 9×9 Mandala Chart
              splits one big centerpiece goal into <strong>8 pillars</strong>, then
              explodes each pillar into <strong>8 concrete habits</strong>.
            </p>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: theme.inkMuted }}>
              Ohtani famously made <em>&ldquo;Luck&rdquo;</em> one of his 8 pillars—and
              included habits like <strong>&ldquo;Pick up trash&rdquo;</strong> and{' '}
              <strong>&ldquo;Greet people warmly&rdquo;</strong> so he could build his
              own luck every single day.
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
                1. Pick 8 pillars
              </span>
              <p className="text-xs leading-snug" style={{ color: theme.inkMuted }}>
                Fill the 8 boxes around <strong>2027</strong>. Each pillar mirrors live
                into its own outer 3×3 block.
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
                2. Wake up 64 cells
              </span>
              <p className="text-xs leading-snug" style={{ color: theme.inkMuted }}>
                Type your own steps or tap starter chips. Completing{' '}
                <strong>8/8</strong> unlocks a vermilion seal!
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
                3. Keep &amp; export
              </span>
              <p className="text-xs leading-snug" style={{ color: theme.inkMuted }}>
                Auto-saved locally in your browser. Export as a Square PNG, Phone
                Wallpaper, or printable A4 PDF.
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
            <strong style={{ color: theme.ink }}>100% private by default:</strong> No
            accounts, no cloud storage of your words. Only anonymous category tags are
            counted in 2027 Insights if you explicitly opt in.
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
                Try the 2027 Example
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
              Got it, let&apos;s map 2027!
            </button>
          </div>
        </SketchCard>
      </div>
    </div>
  );
}
