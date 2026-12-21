import { loadFont as loadNunito } from '@remotion/google-fonts/Nunito';
import { loadFont as loadPatrickHand } from '@remotion/google-fonts/PatrickHand';
import type { CSSProperties, JSX } from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  StickmanArt,
  type StickmanKind,
} from '../../src/components/stickmen/StickmanArt';
import { THEME_LIST, THEMES } from '../../src/shared/themes';
import { VIDEO_CONFIG } from './config';

const { fontFamily: HAND_FONT } = loadPatrickHand();
const { fontFamily: BODY_FONT } = loadNunito('normal', {
  weights: ['600', '700', '800'],
  subsets: ['latin'],
});
const BODY_FONT_STACK = `${BODY_FONT}, "Segoe UI", system-ui, sans-serif`;

const NOTEBOOK = THEMES.notebook;
const SHADOW = 'rgba(31, 36, 33, 0.16)';

const sketchBorderStyle = (
  borderColor = NOTEBOOK.border,
  width = 3,
  radius = '18px 22px 19px 21px / 21px 18px 22px 19px'
): CSSProperties => ({
  border: `${width}px solid ${borderColor}`,
  borderRadius: radius,
  boxShadow: `6px 6px 0px ${SHADOW}`,
});

const pillStyle = (
  bg: string,
  color: string,
  borderColor = NOTEBOOK.border
): CSSProperties => ({
  backgroundColor: bg,
  color,
  border: `2.5px solid ${borderColor}`,
  borderRadius: '999px 920px 980px 940px / 950px 980px 930px 999px',
  boxShadow: `3px 3px 0px ${SHADOW}`,
});

function StickmanBox({
  kind,
  size,
}: {
  kind: StickmanKind;
  size: number;
}): JSX.Element {
  return (
    <div
      className="stickman-box"
      style={{
        width: size,
        height: size,
        color: NOTEBOOK.ink,
        flexShrink: 0,
      }}
    >
      <StickmanArt
        kind={kind}
        accent={NOTEBOOK.accent}
        gold={NOTEBOOK.gold}
      />
    </div>
  );
}

function PaperBackground({ frame }: { frame: number }): JSX.Element {
  // Subtle slow drift on paper lines so the background feels gently alive
  const driftY = Math.sin(frame / 90) * 3;
  return (
    <AbsoluteFill
      style={{
        backgroundColor: NOTEBOOK.paperBg,
        backgroundImage: `
          repeating-linear-gradient(
            to bottom,
            transparent 0px,
            transparent 47px,
            rgba(164, 147, 121, 0.18) 47px,
            rgba(164, 147, 121, 0.18) 49px
          ),
          radial-gradient(rgba(31, 36, 33, 0.045) 1.5px, transparent 0)
        `,
        backgroundSize: '100% 49px, 28px 28px',
        backgroundPositionY: `${driftY}px`,
        fontFamily: BODY_FONT_STACK,
        color: NOTEBOOK.ink,
        ['--font-hand' as string]: HAND_FONT,
      }}
    >
      {/* Subtle warm sunrise glow corner */}
      <div
        style={{
          position: 'absolute',
          top: -160,
          right: -140,
          width: 480,
          height: 480,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(233, 180, 76, 0.22) 0%, rgba(224, 90, 54, 0.08) 45%, transparent 72%)',
        }}
      />
      {/* Gentle notebook margin line */}
      <div
        style={{
          position: 'absolute',
          top: 0,
          bottom: 0,
          left: 56,
          width: 2,
          backgroundColor: 'rgba(224, 90, 54, 0.14)',
        }}
      />
    </AbsoluteFill>
  );
}

function HankoStamp({
  label,
  size = 56,
  rotate = -7,
}: {
  label: string;
  size?: number;
  rotate?: number;
}): JSX.Element {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `${Math.round(size * 0.12)}px ${Math.round(size * 0.26)}px`,
        fontFamily: HAND_FONT,
        fontSize: size,
        lineHeight: 1,
        fontWeight: 700,
        color: NOTEBOOK.accent,
        backgroundColor: NOTEBOOK.centerCellBg,
        border: `4px solid ${NOTEBOOK.accent}`,
        borderRadius: '8px 12px 9px 11px',
        boxShadow: `inset 0 0 0 2px ${NOTEBOOK.paperBg}, 4px 4px 0px rgba(224, 90, 54, 0.22)`,
        transform: `rotate(${rotate}deg)`,
        letterSpacing: '0.04em',
      }}
    >
      {label}
    </span>
  );
}

function SceneFade({
  children,
  durationInFrames,
  fadeIn = 10,
  fadeOut = 12,
}: {
  children: JSX.Element;
  durationInFrames: number;
  fadeIn?: number;
  fadeOut?: number;
}): JSX.Element {
  const frame = useCurrentFrame();
  const opacityIn =
    fadeIn > 0
      ? interpolate(frame, [0, fadeIn], [0, 1], { extrapolateRight: 'clamp' })
      : 1;
  const opacityOut =
    fadeOut > 0
      ? interpolate(
          frame,
          [durationInFrames - fadeOut, durationInFrames],
          [1, 0],
          { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
        )
      : 1;
  return (
    <AbsoluteFill style={{ opacity: Math.min(opacityIn, opacityOut) }}>
      {children}
    </AbsoluteFill>
  );
}

/* ============================================================
   Scene 1: Hook — Dense 9x9 Overwhelm ("81 blank boxes?")
   ============================================================ */
function HookScene(): JSX.Element {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titlePop = spring({ frame, fps, config: { damping: 14, stiffness: 150 } });
  const gridIn = spring({
    frame: frame - 8,
    fps,
    config: { damping: 16, stiffness: 120 },
  });
  const shake =
    frame > 30 && frame < 85
      ? Math.sin(frame * 1.45) * interpolate(frame, [30, 85], [7, 1])
      : 0;
  const noThanksPop = spring({
    frame: frame - 68,
    fps,
    config: { damping: 10, stiffness: 190 },
  });

  return (
    <SceneFade durationInFrames={140} fadeIn={8} fadeOut={14}>
      <AbsoluteFill
        style={{
          padding: 72,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 36,
        }}
      >
        <div
          style={{
            ...pillStyle(NOTEBOOK.centerBg, NOTEBOOK.accent, NOTEBOOK.accent),
            padding: '10px 26px',
            fontSize: 26,
            fontWeight: 800,
            transform: `scale(${titlePop})`,
          }}
        >
          New Year&apos;s resolutions, made honest
        </div>

        <h1
          style={{
            fontFamily: HAND_FONT,
            fontSize: 92,
            lineHeight: 1.02,
            textAlign: 'center',
            margin: 0,
            color: NOTEBOOK.ink,
            transform: `translateY(${(1 - titlePop) * 30}px)`,
          }}
        >
          81 blank boxes
          <br />
          for 2027?
        </h1>

        {/* Dense trembling 9x9 grid */}
        <div
          style={{
            position: 'relative',
            width: 510,
            height: 510,
            padding: 18,
            backgroundColor: NOTEBOOK.cardBg,
            ...sketchBorderStyle(NOTEBOOK.border, 3.5),
            transform: `scale(${0.86 + gridIn * 0.14}) translateX(${shake}px)`,
            display: 'grid',
            gridTemplateColumns: 'repeat(9, 1fr)',
            gap: 5,
          }}
        >
          {Array.from({ length: 81 }).map((_, idx) => {
            const isCenter = idx === 40;
            const row = Math.floor(idx / 9);
            const col = idx % 9;
            const isCenterBlock =
              row >= 3 && row <= 5 && col >= 3 && col <= 5;
            return (
              <div
                key={idx}
                style={{
                  border: isCenter
                    ? `2.5px solid ${NOTEBOOK.accent}`
                    : `1.5px dashed ${NOTEBOOK.dashedBorder}`,
                  borderRadius: 5,
                  backgroundColor: isCenter
                    ? NOTEBOOK.centerCellBg
                    : isCenterBlock
                      ? NOTEBOOK.centerBg
                      : NOTEBOOK.paperBg,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontFamily: HAND_FONT,
                  fontSize: isCenter ? 19 : 12,
                  fontWeight: 700,
                  color: isCenter ? NOTEBOOK.accent : NOTEBOOK.dashedBorder,
                }}
              >
                {isCenter ? '2027' : ''}
              </div>
            );
          })}

          {/* Overwhelmed stickman peeking in corner */}
          <div
            style={{
              position: 'absolute',
              bottom: -24,
              right: -68,
              width: 170,
              height: 170,
              backgroundColor: NOTEBOOK.paperBg,
              ...sketchBorderStyle(NOTEBOOK.border, 3, '50%'),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transform: `rotate(${shake * 0.8}deg)`,
            }}
          >
            <StickmanBox kind="quota_tired" size={128} />
          </div>

          {/* Vermilion "Too dense! Start 3x3" stamp */}
          {frame >= 65 ? (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: `scale(${interpolate(noThanksPop, [0, 1], [1.9, 1])}) rotate(-9deg)`,
                opacity: Math.min(1, noThanksPop * 1.4),
              }}
            >
              <div
                style={{
                  backgroundColor: NOTEBOOK.accent,
                  color: '#FFFFFF',
                  fontFamily: HAND_FONT,
                  fontSize: 68,
                  lineHeight: 1.05,
                  padding: '20px 38px',
                  border: `4px solid ${NOTEBOOK.ink}`,
                  borderRadius: '14px 18px 15px 17px',
                  boxShadow: `10px 10px 0px ${NOTEBOOK.ink}`,
                  textAlign: 'center',
                }}
              >
                Too dense.
                <div style={{ fontSize: 38, opacity: 0.96 }}>
                  Start 3×3 instead!
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
}

/* ============================================================
   Scene 2: Calm 3x3 Core Preview + Shohei Ohtani Nod
   ============================================================ */
const CORE_PILLARS: ReadonlyArray<{
  label: string;
  kind: StickmanKind;
  tint: string;
  note: string;
}> = [
  { label: 'Sleep', kind: 'sleep', tint: NOTEBOOK.blockTints[0], note: '11pm' },
  { label: 'Fitness', kind: 'body', tint: NOTEBOOK.blockTints[1], note: '10k steps' },
  { label: 'Nutrition', kind: 'nutrition', tint: NOTEBOOK.blockTints[2], note: '2L water' },
  { label: 'Finances', kind: 'finances', tint: NOTEBOOK.blockTints[3], note: 'Save 20%' },
  { label: 'Career', kind: 'study_career', tint: NOTEBOOK.blockTints[4], note: 'Ship 1 app' },
  { label: 'Mindset', kind: 'mindset', tint: NOTEBOOK.blockTints[5], note: 'Journal' },
  { label: 'People', kind: 'relationships', tint: NOTEBOOK.blockTints[6], note: 'Call home' },
  { label: 'Luck', kind: 'habits_luck', tint: NOTEBOOK.blockTints[7], note: 'Ohtani!' },
];

function CalmCoreScene(): JSX.Element {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headerIn = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const luckHighlight = spring({
    frame: frame - 102,
    fps,
    config: { damping: 11, stiffness: 170 },
  });

  const gridOrder: ReadonlyArray<number | 'center'> = [
    0,
    1,
    2,
    3,
    'center',
    4,
    5,
    6,
    7,
  ];

  return (
    <SceneFade durationInFrames={180} fadeIn={12} fadeOut={14}>
      <AbsoluteFill
        style={{
          padding: '62px 72px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 30,
        }}
      >
        <div
          style={{
            textAlign: 'center',
            transform: `translateY(${(1 - headerIn) * 24}px)`,
            opacity: headerIn,
          }}
        >
          <div
            style={{
              ...pillStyle(NOTEBOOK.blockTints[2], NOTEBOOK.sage, NOTEBOOK.sage),
              display: 'inline-block',
              padding: '8px 24px',
              fontSize: 24,
              fontWeight: 800,
              marginBottom: 14,
            }}
          >
            Focus 3×3 View · Calm by default
          </div>
          <h2
            style={{
              fontFamily: HAND_FONT,
              fontSize: 80,
              lineHeight: 1.03,
              margin: 0,
              color: NOTEBOOK.ink,
            }}
          >
            1 big year. 8 life pillars.
          </h2>
        </div>

        {/* Roomy 3x3 Core Grid */}
        <div
          style={{
            width: 760,
            padding: 24,
            backgroundColor: NOTEBOOK.centerBg,
            ...sketchBorderStyle(NOTEBOOK.border, 4),
            outline: `2.5px solid ${NOTEBOOK.border}`,
            outlineOffset: 7,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
          }}
        >
          {gridOrder.map((slot, gridPos) => {
            const tileIn = spring({
              frame: frame - 10 - gridPos * 6,
              fps,
              config: { damping: 12, stiffness: 155 },
            });

            if (slot === 'center') {
              return (
                <div
                  key="core-2027"
                  style={{
                    height: 205,
                    backgroundColor: NOTEBOOK.centerCellBg,
                    ...sketchBorderStyle(NOTEBOOK.accent, 4),
                    boxShadow: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transform: `scale(${tileIn})`,
                  }}
                >
                  <div
                    style={{
                      fontFamily: HAND_FONT,
                      fontSize: 74,
                      lineHeight: 1,
                      color: NOTEBOOK.accent,
                    }}
                  >
                    2027
                  </div>
                  <div
                    style={{
                      width: 68,
                      height: 4,
                      borderRadius: 99,
                      backgroundColor: NOTEBOOK.gold,
                      margin: '10px 0 8px',
                    }}
                  />
                  <div
                    style={{
                      fontSize: 19,
                      fontWeight: 700,
                      color: NOTEBOOK.inkMuted,
                    }}
                  >
                    Steady Steps
                  </div>
                </div>
              );
            }

            const pillar = CORE_PILLARS[slot];
            const isLuck = slot === 7;
            const activeBoost = isLuck ? luckHighlight : 0;

            return (
              <div
                key={pillar.label}
                style={{
                  height: 205,
                  padding: '14px 12px',
                  backgroundColor: pillar.tint,
                  border: `${isLuck && activeBoost > 0.1 ? 4 : 2.5}px solid ${
                    isLuck && activeBoost > 0.1 ? NOTEBOOK.accent : NOTEBOOK.border
                  }`,
                  borderRadius: '14px 18px 15px 17px',
                  boxShadow:
                    isLuck && activeBoost > 0.1
                      ? `0 0 0 5px rgba(233, 180, 76, 0.55), 5px 5px 0px ${SHADOW}`
                      : `3px 3px 0px ${SHADOW}`,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  transform: `scale(${tileIn * (1 + activeBoost * 0.06)}) rotate(${
                    (slot % 2 === 0 ? -0.9 : 0.9) * (1 - activeBoost)
                  }deg)`,
                }}
              >
                <StickmanBox kind={pillar.kind} size={96} />
                <div
                  style={{
                    fontFamily: HAND_FONT,
                    fontSize: 34,
                    lineHeight: 1,
                    color: NOTEBOOK.ink,
                  }}
                >
                  {pillar.label}
                </div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 700,
                    color: isLuck ? NOTEBOOK.accent : NOTEBOOK.sage,
                  }}
                >
                  {pillar.note}
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            ...pillStyle(NOTEBOOK.cardBg, NOTEBOOK.ink, NOTEBOOK.border),
            padding: '12px 28px',
            fontSize: 25,
            fontWeight: 700,
            opacity: interpolate(frame, [78, 98], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          Inspired by <span style={{ color: NOTEBOOK.accent }}>Shohei Ohtani&apos;s</span>{' '}
          high school chart · Let&apos;s open <strong>Luck</strong> →
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
}

/* ============================================================
   Scene 3: Satisfying 0/8 -> 8/8 Block Wake-Up Animation
   ============================================================ */
const LUCK_HABITS: ReadonlyArray<string> = [
  'Pick up stray litter (Ohtani!)',
  'Make bed every morning',
  'Clear desk before sleep',
  'Arrive 5 minutes early',
  'Greet everyone warmly',
  'Keep small promises',
  'Clean shoes on Sundays',
  'Smile first in elevators',
];

function WakeUpScene(): JSX.Element {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // One habit wakes up every 18 frames starting at frame 16
  const awakenedCount = Math.min(
    8,
    Math.max(0, Math.floor((frame - 10) / 18))
  );
  const isUnlocked = awakenedCount === 8;
  const unlockPop = spring({
    frame: frame - 154,
    fps,
    config: { damping: 10, stiffness: 180 },
  });

  const gridOrder: ReadonlyArray<number | 'center'> = [
    0,
    1,
    2,
    3,
    'center',
    4,
    5,
    6,
    7,
  ];

  return (
    <SceneFade durationInFrames={240} fadeIn={12} fadeOut={14}>
      <AbsoluteFill
        style={{
          padding: '58px 72px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 28,
        }}
      >
        {/* Header with live X/8 counter + swapping stickman */}
        <div
          style={{
            width: 860,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 20,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div
              style={{
                width: 118,
                height: 118,
                backgroundColor: NOTEBOOK.cardBg,
                ...sketchBorderStyle(
                  isUnlocked ? NOTEBOOK.gold : NOTEBOOK.border,
                  3.5
                ),
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transform: isUnlocked
                  ? `scale(${1 + Math.sin(frame / 4) * 0.04})`
                  : undefined,
              }}
            >
              <StickmanBox
                kind={isUnlocked ? 'celebrate' : 'habits_luck'}
                size={96}
              />
            </div>
            <div>
              <div
                style={{
                  fontFamily: HAND_FONT,
                  fontSize: 58,
                  lineHeight: 1.05,
                  color: NOTEBOOK.ink,
                }}
              >
                Daily Habits &amp; Luck
              </div>
              <div
                style={{
                  fontSize: 25,
                  fontWeight: 700,
                  color: NOTEBOOK.inkMuted,
                }}
              >
                Tap starter chips or write your own
              </div>
            </div>
          </div>

          <div
            style={{
              ...pillStyle(
                isUnlocked ? NOTEBOOK.gold : NOTEBOOK.cardBg,
                NOTEBOOK.ink,
                isUnlocked ? NOTEBOOK.accent : NOTEBOOK.border
              ),
              padding: '14px 28px',
              fontFamily: HAND_FONT,
              fontSize: 50,
              lineHeight: 1,
            }}
          >
            {awakenedCount}/8
          </div>
        </div>

        {/* Focused 3x3 Habits Grid */}
        <div
          style={{
            position: 'relative',
            width: 860,
            padding: 24,
            backgroundColor: NOTEBOOK.cardBg,
            border: `4px solid ${isUnlocked ? NOTEBOOK.gold : NOTEBOOK.border}`,
            borderRadius: '20px 24px 21px 23px',
            boxShadow: isUnlocked
              ? `0 0 0 10px rgba(233, 180, 76, 0.38), 8px 8px 0px rgba(224, 90, 54, 0.25)`
              : `6px 6px 0px ${SHADOW}`,
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: 16,
          }}
        >
          {gridOrder.map((slot) => {
            if (slot === 'center') {
              return (
                <div
                  key="luck-center"
                  style={{
                    height: 196,
                    padding: 16,
                    backgroundColor: NOTEBOOK.blockTints[7],
                    ...sketchBorderStyle(NOTEBOOK.accent, 3.5),
                    boxShadow: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    gap: 6,
                  }}
                >
                  <span
                    style={{
                      fontSize: 18,
                      fontWeight: 800,
                      color: NOTEBOOK.accent,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em',
                    }}
                  >
                    Pillar #8
                  </span>
                  <div
                    style={{
                      fontFamily: HAND_FONT,
                      fontSize: 40,
                      lineHeight: 1.05,
                      color: NOTEBOOK.ink,
                    }}
                  >
                    Daily Habits
                    <br />
                    &amp; Luck
                  </div>
                </div>
              );
            }

            const awakenFrame = 10 + (slot + 1) * 18;
            const isAwake = frame >= awakenFrame;
            const pop = spring({
              frame: frame - awakenFrame,
              fps,
              config: { damping: 10, stiffness: 210 },
            });

            return (
              <div
                key={slot}
                style={{
                  height: 196,
                  padding: 18,
                  backgroundColor: isAwake
                    ? NOTEBOOK.blockTints[slot]
                    : NOTEBOOK.paperBg,
                  border: isAwake
                    ? `3px solid ${NOTEBOOK.border}`
                    : `2.5px dashed ${NOTEBOOK.dashedBorder}`,
                  borderRadius: '14px 18px 15px 17px',
                  boxShadow: isAwake ? `3px 3px 0px ${SHADOW}` : 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transform: isAwake
                    ? `scale(${interpolate(pop, [0, 1], [0.91, 1])})`
                    : undefined,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontFamily: HAND_FONT,
                    fontSize: 24,
                    color: isAwake ? NOTEBOOK.sage : NOTEBOOK.dashedBorder,
                  }}
                >
                  <span>#{slot + 1}</span>
                  <span>{isAwake ? '✓' : '…'}</span>
                </div>
                <div
                  style={{
                    fontFamily: HAND_FONT,
                    fontSize: isAwake ? 33 : 26,
                    lineHeight: 1.12,
                    color: isAwake ? NOTEBOOK.ink : NOTEBOOK.dashedBorder,
                    opacity: isAwake ? Math.min(1, pop * 1.3) : 0.75,
                  }}
                >
                  {isAwake ? LUCK_HABITS[slot] : 'tiny habit...'}
                </div>
              </div>
            );
          })}

          {/* Vermilion 8/8 UNLOCKED seal positioned cleanly below the grid */}
          {isUnlocked ? (
            <div
              style={{
                position: 'absolute',
                bottom: -64,
                right: 18,
                transform: `scale(${interpolate(unlockPop, [0, 1], [2.0, 1])}) rotate(-4deg)`,
                opacity: Math.min(1, unlockPop * 1.5),
                zIndex: 10,
              }}
            >
              <div
                style={{
                  backgroundColor: NOTEBOOK.accent,
                  color: '#FFFFFF',
                  fontFamily: HAND_FONT,
                  fontSize: 44,
                  padding: '10px 28px',
                  border: `4px solid ${NOTEBOOK.gold}`,
                  borderRadius: '14px 18px 15px 17px',
                  boxShadow: `6px 6px 0px ${NOTEBOOK.ink}`,
                }}
              >
                8/8 UNLOCKED! ✓
              </div>
            </div>
          ) : null}
        </div>

        {/* Progress meter bar */}
        <div
          style={{
            width: 860,
            height: 22,
            backgroundColor: NOTEBOOK.paperBg,
            border: `2.5px solid ${NOTEBOOK.border}`,
            borderRadius: 99,
            overflow: 'hidden',
            marginTop: 22,
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${interpolate(awakenedCount, [0, 8], [0, 100])}%`,
              backgroundColor: isUnlocked ? NOTEBOOK.accent : NOTEBOOK.sage,
              transition: 'none',
            }}
          />
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
}

/* ============================================================
   Scene 4: 4 Paper Themes + Exports + Recruiter Tech Stack
   ============================================================ */
function ThemesAndStackScene(): JSX.Element {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const headIn = spring({ frame, fps, config: { damping: 14, stiffness: 140 } });
  const stackIn = spring({
    frame: frame - 70,
    fps,
    config: { damping: 14, stiffness: 130 },
  });

  const rotations = [-5, -1.7, 1.7, 5];

  return (
    <SceneFade durationInFrames={195} fadeIn={12} fadeOut={14}>
      <AbsoluteFill
        style={{
          padding: '64px 66px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 38,
        }}
      >
        <div
          style={{
            textAlign: 'center',
            transform: `translateY(${(1 - headIn) * 24}px)`,
            opacity: headIn,
          }}
        >
          <h2
            style={{
              fontFamily: HAND_FONT,
              fontSize: 80,
              lineHeight: 1.03,
              margin: 0,
              color: NOTEBOOK.ink,
            }}
          >
            4 paper moods.
            <br />
            Ready to print &amp; pin.
          </h2>
        </div>

        {/* 4 Fanned Stationery Theme Cards */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 20,
            width: '100%',
          }}
        >
          {THEME_LIST.map((t, idx) => {
            const cardIn = spring({
              frame: frame - 12 - idx * 9,
              fps,
              config: { damping: 12, stiffness: 145 },
            });
            return (
              <div
                key={t.id}
                style={{
                  width: 215,
                  height: 270,
                  padding: 16,
                  backgroundColor: t.paperBg,
                  color: t.ink,
                  border: `3.5px solid ${t.border}`,
                  borderRadius: '14px 18px 15px 17px',
                  boxShadow: `6px 6px 0px ${SHADOW}`,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  transform: `translateY(${(1 - cardIn) * 80}px) rotate(${
                    rotations[idx] * cardIn
                  }deg) scale(${0.86 + cardIn * 0.14})`,
                  opacity: cardIn,
                }}
              >
                <div
                  style={{
                    fontFamily: HAND_FONT,
                    fontSize: 28,
                    lineHeight: 1.05,
                    color: t.accent,
                  }}
                >
                  2027
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: 5,
                  }}
                >
                  {Array.from({ length: 9 }).map((_, cellIdx) => (
                    <div
                      key={cellIdx}
                      style={{
                        height: 36,
                        borderRadius: 5,
                        border: `1.5px solid ${
                          cellIdx === 4 ? t.accent : t.border
                        }`,
                        backgroundColor:
                          cellIdx === 4
                            ? t.centerCellBg
                            : t.blockTints[cellIdx % t.blockTints.length],
                      }}
                    />
                  ))}
                </div>
                <div style={{ minHeight: 62 }}>
                  <div
                    style={{
                      fontFamily: HAND_FONT,
                      fontSize: 26,
                      lineHeight: 1.05,
                      color: t.ink,
                    }}
                  >
                    {t.name}
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: t.inkMuted,
                      marginTop: 3,
                      lineHeight: 1.25,
                    }}
                  >
                    {t.tagline}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Export formats row */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: 16,
            opacity: interpolate(frame, [42, 62], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          {['Square PNG · 2160×2160', 'Phone Wallpaper · 1080×1920', 'Printable A4 PDF'].map(
            (label) => (
              <span
                key={label}
                style={{
                  ...pillStyle(NOTEBOOK.centerBg, NOTEBOOK.ink, NOTEBOOK.border),
                  padding: '10px 22px',
                  fontSize: 23,
                  fontWeight: 800,
                }}
              >
                ✓ {label}
              </span>
            )
          )}
        </div>

        {/* Recruiter-friendly shipped engineering bar */}
        <div
          style={{
            width: '100%',
            maxWidth: 900,
            padding: '22px 30px',
            backgroundColor: NOTEBOOK.cardBg,
            border: `2.5px dashed ${NOTEBOOK.border}`,
            borderRadius: '16px 20px 17px 19px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            transform: `translateY(${(1 - stackIn) * 24}px)`,
            opacity: stackIn,
          }}
        >
          <div
            style={{
              fontSize: 19,
              fontWeight: 800,
              color: NOTEBOOK.inkMuted,
              letterSpacing: '0.06em',
              textTransform: 'uppercase',
            }}
          >
            Designed, built &amp; deployed end-to-end
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 12,
            }}
          >
            {[
              'React 19 + TS',
              'Cloudflare Workers',
              'D1 1-Row Counter',
              '92 Passing Tests',
              '0 Custom Words Sent',
            ].map((item) => (
              <span
                key={item}
                style={{
                  ...pillStyle(NOTEBOOK.paperBg, NOTEBOOK.sage, NOTEBOOK.sage),
                  padding: '6px 18px',
                  fontSize: 22,
                  fontWeight: 800,
                  boxShadow: 'none',
                }}
              >
                {item}
              </span>
            ))}
          </div>
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
}

/* ============================================================
   Scene 5: End Card — Logo, Hanko Stamp & Live URL
   ============================================================ */
function EndCardScene(): JSX.Element {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const logoIn = spring({ frame, fps, config: { damping: 12, stiffness: 140 } });
  const ctaIn = spring({
    frame: frame - 18,
    fps,
    config: { damping: 13, stiffness: 145 },
  });
  const stampIn = spring({
    frame: frame - 12,
    fps,
    config: { damping: 9, stiffness: 190 },
  });

  return (
    <SceneFade durationInFrames={145} fadeIn={12} fadeOut={0}>
      <AbsoluteFill
        style={{
          padding: 72,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 30,
          textAlign: 'center',
        }}
      >
        <div
          style={{
            transform: `scale(${logoIn})`,
          }}
        >
          <StickmanBox kind="goal2027" size={230} />
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 22,
            transform: `translateY(${(1 - logoIn) * 28}px)`,
          }}
        >
          <h2
            style={{
              fontFamily: HAND_FONT,
              fontSize: 102,
              lineHeight: 1,
              margin: 0,
              color: NOTEBOOK.ink,
            }}
          >
            2027 Mandala
          </h2>
          <div
            style={{
              transform: `scale(${interpolate(stampIn, [0, 1], [1.7, 1])})`,
            }}
          >
            <HankoStamp label="2027" size={44} rotate={-7} />
          </div>
        </div>

        <p
          style={{
            fontSize: 34,
            fontWeight: 700,
            color: NOTEBOOK.inkMuted,
            margin: 0,
            opacity: ctaIn,
          }}
        >
          Free · No login · Private by default
        </p>

        <div
          style={{
            ...sketchBorderStyle(NOTEBOOK.border, 4),
            backgroundColor: NOTEBOOK.accent,
            color: '#FFFFFF',
            padding: '20px 48px',
            fontFamily: HAND_FONT,
            fontSize: 54,
            lineHeight: 1,
            transform: `scale(${ctaIn})`,
          }}
        >
          {VIDEO_CONFIG.siteUrl}
        </div>

        <div
          style={{
            fontSize: 24,
            fontWeight: 700,
            color: NOTEBOOK.sage,
            opacity: interpolate(frame, [28, 48], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          Open source: {VIDEO_CONFIG.githubUrl}
        </div>
      </AbsoluteFill>
    </SceneFade>
  );
}

/* ============================================================
   Main Composition (840 frames = 28s @ 30fps, 1080x1080)
   ============================================================ */
export function MandalaPromo(): JSX.Element {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  return (
    <AbsoluteFill>
      <style>{`.stickman-box > svg { width: 100%; height: 100%; display: block; }`}</style>
      <Audio
        src={staticFile('happy-ukulele.mp3')}
        volume={(f) =>
          interpolate(
            f,
            [0, 24, durationInFrames - 54, durationInFrames],
            [0, 0.65, 0.65, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
        }
      />
      <PaperBackground frame={frame} />

      <Sequence from={0} durationInFrames={140}>
        <HookScene />
      </Sequence>

      <Sequence from={126} durationInFrames={180}>
        <CalmCoreScene />
      </Sequence>

      <Sequence from={292} durationInFrames={240}>
        <WakeUpScene />
      </Sequence>

      <Sequence from={518} durationInFrames={195}>
        <ThemesAndStackScene />
      </Sequence>

      <Sequence from={695} durationInFrames={145}>
        <EndCardScene />
      </Sequence>
    </AbsoluteFill>
  );
}
