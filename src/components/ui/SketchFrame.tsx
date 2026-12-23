import type { CSSProperties, HTMLAttributes, JSX, MouseEventHandler, ReactNode } from 'react';
import type { ThemeSpec } from '../../shared/themes';

export type SketchCardVariant = 'default' | 'strong' | 'double' | 'dashed' | 'celebrate';

export interface SketchCardProps extends Omit<HTMLAttributes<HTMLElement>, 'children'> {
  theme: ThemeSpec;
  children: ReactNode;
  variant?: SketchCardVariant;
  tint?: string;
  as?: 'div' | 'section' | 'article' | 'aside';
  className?: string;
  style?: CSSProperties;
}

function getInkShadow(theme: ThemeSpec): string {
  return theme.isDark ? 'rgba(0, 0, 0, 0.45)' : 'rgba(22, 33, 62, 0.18)';
}

export function SketchCard({
  theme,
  children,
  variant = 'default',
  tint,
  as = 'div',
  className = '',
  style,
  ...rest
}: SketchCardProps): JSX.Element {
  const borderClass =
    variant === 'dashed'
      ? 'sketch-dashed'
      : variant === 'double'
        ? 'sketch-border-double sketch-shadow'
        : variant === 'strong'
          ? 'sketch-border-strong sketch-shadow'
          : variant === 'celebrate'
            ? 'sketch-border-strong sketch-shadow-gold'
            : 'sketch-border sketch-shadow';

  const borderColor =
    variant === 'dashed'
      ? theme.dashedBorder
      : variant === 'celebrate'
        ? theme.gold
        : theme.border;

  const mergedStyle: CSSProperties = {
    backgroundColor: tint ?? theme.cardBg,
    color: theme.ink,
    borderColor,
    ['--ink-shadow' as string]: getInkShadow(theme),
    ...style,
  };

  const classes = `${borderClass} ${className}`.trim();

  if (as === 'section') {
    return (
      <section className={classes} style={mergedStyle} {...rest}>
        {children}
      </section>
    );
  }
  if (as === 'article') {
    return (
      <article className={classes} style={mergedStyle} {...rest}>
        {children}
      </article>
    );
  }
  if (as === 'aside') {
    return (
      <aside className={classes} style={mergedStyle} {...rest}>
        {children}
      </aside>
    );
  }

  return (
    <div className={classes} style={mergedStyle} {...rest}>
      {children}
    </div>
  );
}

export type SketchPillTone = 'default' | 'accent' | 'gold' | 'sage' | 'muted';

export interface SketchPillProps {
  theme: ThemeSpec;
  children: ReactNode;
  active?: boolean;
  tone?: SketchPillTone;
  interactive?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
  title?: string;
  ariaLabel?: string;
  ariaPressed?: boolean;
}

function resolvePillColors(
  theme: ThemeSpec,
  tone: SketchPillTone,
  active: boolean
): { backgroundColor: string; color: string; borderColor: string } {
  if (active) {
    if (tone === 'gold') {
      return {
        backgroundColor: theme.gold,
        color: theme.isDark ? '#1E2226' : '#1F2421',
        borderColor: theme.border,
      };
    }
    if (tone === 'sage') {
      return {
        backgroundColor: theme.sage,
        color: theme.isDark ? '#1E2226' : '#FFFFFF',
        borderColor: theme.border,
      };
    }
    return {
      backgroundColor: theme.accent,
      color: theme.isDark ? '#1E2226' : '#FFFFFF',
      borderColor: theme.border,
    };
  }

  switch (tone) {
    case 'accent':
      return {
        backgroundColor: theme.centerCellBg,
        color: theme.ink,
        borderColor: theme.accent,
      };
    case 'gold':
      return {
        backgroundColor: theme.centerBg,
        color: theme.ink,
        borderColor: theme.gold,
      };
    case 'sage':
      return {
        backgroundColor: theme.blockTints[2],
        color: theme.ink,
        borderColor: theme.sage,
      };
    case 'muted':
      return {
        backgroundColor: theme.paperBg,
        color: theme.inkMuted,
        borderColor: theme.dashedBorder,
      };
    default:
      return {
        backgroundColor: theme.cardBg,
        color: theme.ink,
        borderColor: theme.border,
      };
  }
}

export function SketchPill({
  theme,
  children,
  active = false,
  tone = 'default',
  interactive,
  onClick,
  disabled = false,
  className = '',
  style,
  title,
  ariaLabel,
  ariaPressed,
}: SketchPillProps): JSX.Element {
  const isButton = Boolean(onClick) || Boolean(interactive);
  const colors = resolvePillColors(theme, tone, active);

  const mergedStyle: CSSProperties = {
    backgroundColor: colors.backgroundColor,
    color: colors.color,
    borderColor: colors.borderColor,
    ['--ink-shadow' as string]: getInkShadow(theme),
    ...style,
  };

  const baseClasses =
    'sketch-pill inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold leading-tight transition-transform';

  if (isButton) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        title={title}
        aria-label={ariaLabel}
        aria-pressed={ariaPressed ?? active}
        className={`${baseClasses} sketch-shadow-sm cursor-pointer hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-50 disabled:cursor-not-allowed ${className}`.trim()}
        style={mergedStyle}
      >
        {children}
      </button>
    );
  }

  return (
    <span
      title={title}
      aria-label={ariaLabel}
      className={`${baseClasses} ${className}`.trim()}
      style={mergedStyle}
    >
      {children}
    </span>
  );
}

export interface SketchProgressBarProps {
  theme: ThemeSpec;
  value: number;
  max?: number;
  label?: string;
  showValueText?: string;
  color?: string;
  height?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function SketchProgressBar({
  theme,
  value,
  max = 100,
  label,
  showValueText,
  color,
  height = 'md',
  className = '',
}: SketchProgressBarProps): JSX.Element {
  const safeMax = max > 0 ? max : 1;
  const clampedValue = Math.max(0, Math.min(value, safeMax));
  const percent = Math.round((clampedValue / safeMax) * 100);
  const isComplete = clampedValue >= safeMax && max > 0;
  const fillColor = color ?? (isComplete ? theme.gold : theme.accent);

  const heightClass =
    height === 'sm' ? 'h-2.5' : height === 'lg' ? 'h-5' : 'h-3.5';

  return (
    <div className={`w-full ${className}`.trim()}>
      {label || showValueText ? (
        <div
          className="mb-1 flex items-center justify-between gap-2 text-xs font-semibold"
          style={{ color: theme.ink }}
        >
          {label ? <span className="truncate">{label}</span> : <span />}
          {showValueText ? (
            <span
              className="font-hand shrink-0 text-sm"
              style={{ color: isComplete ? theme.accent : theme.inkMuted }}
            >
              {showValueText}
            </span>
          ) : null}
        </div>
      ) : null}

      <div
        role="progressbar"
        aria-label={label ?? 'Progress'}
        aria-valuenow={clampedValue}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        className={`sketch-pill relative w-full overflow-hidden ${heightClass}`}
        style={{
          backgroundColor: theme.paperBg,
          borderColor: theme.border,
        }}
      >
        <div
          className="h-full transition-all duration-300 ease-out"
          style={{
            width: `${percent}%`,
            backgroundColor: fillColor,
            backgroundImage: theme.isDark
              ? 'repeating-linear-gradient(-45deg, rgba(30,34,38,0.18) 0px, rgba(30,34,38,0.18) 4px, transparent 4px, transparent 9px)'
              : 'repeating-linear-gradient(-45deg, rgba(255,255,255,0.22) 0px, rgba(255,255,255,0.22) 4px, transparent 4px, transparent 9px)',
          }}
        />
      </div>
    </div>
  );
}
