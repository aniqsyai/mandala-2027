import type { JSX } from 'react';

export type StoryStickmanKind = 'fog' | 'grid' | 'daily';

export interface StoryStickmanProps {
  kind: StoryStickmanKind;
  accent?: string;
  gold?: string;
  sage?: string;
  className?: string;
  title?: string;
}

const HAND_FONT = "var(--font-hand), 'Patrick Hand', 'Kalam', cursive";

const INK = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const THIN = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export function StoryStickman({
  kind,
  accent = '#E05A36',
  gold = '#E9B44C',
  sage = '#2A7B6F',
  className = '',
  title,
}: StoryStickmanProps): JSX.Element {
  const isAccessible = Boolean(title && title.trim().length > 0);

  return (
    <svg
      viewBox="0 0 180 120"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={isAccessible ? 'img' : undefined}
      aria-label={isAccessible ? title : undefined}
      aria-hidden={isAccessible ? undefined : 'true'}
      focusable="false"
    >
      {isAccessible ? <title>{title}</title> : null}

      {kind === 'fog' ? (
        /* Stickman scratching head under a messy tangled cloud of vague goals */
        <g>
          {/* Ground line */}
          <path d="M18 106 Q90 103 162 106" {...THIN} opacity="0.5" />

          {/* Big tangled wish cloud overhead */}
          <path
            d="M44 48 C34 45 34 30 46 28 C50 16 70 14 80 22 C92 12 116 14 122 26 C138 26 144 42 132 50 C124 56 106 54 96 52 C82 56 56 54 44 48 Z"
            fill={gold}
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeDasharray="4 3"
          />
          {/* Tangled scribble inside cloud */}
          <path
            d="M66 36 C72 24 88 26 84 36 C80 44 96 44 102 32 C106 24 116 32 108 40"
            stroke={accent}
            strokeWidth={1.7}
            strokeLinecap="round"
            fill="none"
          />
          <text
            x="52"
            y="40"
            fill="currentColor"
            fontFamily={HAND_FONT}
            fontSize="14"
            fontWeight="700"
            opacity="0.7"
          >
            ?
          </text>
          <text
            x="120"
            y="39"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="14"
            fontWeight="700"
          >
            ?
          </text>

          {/* Thought dots */}
          <circle cx="88" cy="59" r="2.2" fill="currentColor" opacity="0.5" />
          <circle cx="85" cy="65" r="1.6" fill="currentColor" opacity="0.45" />

          {/* Stickman standing, scratching head */}
          <path
            d="M78 72 C78 65 88 64 92 69 C96 74 92 82 85 82 C79 82 78 77 78 72 Z"
            {...INK}
          />
          {/* Puzzled face */}
          <circle cx="82.5" cy="72" r="1.2" fill="currentColor" />
          <circle cx="88" cy="72" r="1.2" fill="currentColor" />
          <path d="M82 77 Q85.5 75 89 77" {...THIN} />
          {/* Torso */}
          <path d="M85 82 Q85 90 85 97" {...INK} />
          {/* Right hand scratching head */}
          <path d="M85 86 Q97 82 95 70" {...INK} />
          {/* Left hand on hip */}
          <path d="M85 86 Q74 88 76 94" {...INK} />
          {/* Legs */}
          <path d="M85 97 Q80 101 77 105" {...INK} />
          <path d="M85 97 Q91 101 94 105" {...INK} />
        </g>
      ) : kind === 'grid' ? (
        /* Stickman sketching a clean 3x3 Mandala sheet with a lightbulb idea */
        <g>
          {/* Ground line */}
          <path d="M16 106 Q90 103 164 106" {...THIN} opacity="0.5" />

          {/* Glowing lightbulb above stickman */}
          <path
            d="M47 22 C41 22 38 28 41 34 C43 37 44 39 44 41 L51 41 C51 39 52 37 54 34 C57 28 54 22 47 22 Z"
            fill={gold}
            fillOpacity="0.45"
            stroke="currentColor"
            strokeWidth={1.6}
          />
          <path d="M44 44 L51 44" {...THIN} />
          {/* Light rays */}
          <path d="M47 13 L47 17" stroke={gold} strokeWidth={1.8} strokeLinecap="round" />
          <path d="M35 19 L38 22" stroke={gold} strokeWidth={1.8} strokeLinecap="round" />
          <path d="M60 19 L57 22" stroke={gold} strokeWidth={1.8} strokeLinecap="round" />

          {/* Happy stickman on the left drawing with a pencil */}
          <path
            d="M39 58 C39 50 49 49 54 54 C58 59 55 68 47 68 C41 68 39 63 39 58 Z"
            {...INK}
          />
          <circle cx="44" cy="57" r="1.2" fill="currentColor" />
          <circle cx="50" cy="57" r="1.2" fill="currentColor" />
          <path d="M44 62 Q47.5 65.5 51 62" {...THIN} />
          {/* Torso */}
          <path d="M47 68 Q48 80 47 91" {...INK} />
          {/* Drawing arm reaching to the 3x3 board */}
          <path d="M47 75 Q64 73 79 66" {...INK} />
          {/* Pencil tip */}
          <path d="M77 67 L86 62" stroke={accent} strokeWidth={2.4} strokeLinecap="round" />
          {/* Other arm */}
          <path d="M47 76 Q37 82 34 87" {...INK} />
          {/* Legs */}
          <path d="M47 91 Q41 98 38 105" {...INK} />
          <path d="M47 91 Q54 98 57 105" {...INK} />

          {/* Clean hand-drawn 3x3 Mandala sheet on the right */}
          <path
            d="M90 26 L156 24 L158 92 L89 93 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          <path d="M112 25 L112 92 M134 25 L135 92" {...THIN} opacity="0.6" />
          <path d="M90 48 L157 47 M89 70 L157 70" {...THIN} opacity="0.6" />

          {/* Highlighted 2027 Center square */}
          <path
            d="M112 48 L134 47 L135 70 L112 70 Z"
            fill={accent}
            fillOpacity="0.22"
            stroke={accent}
            strokeWidth={1.8}
          />
          <text
            x="123"
            y="62"
            textAnchor="middle"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="10"
            fontWeight="700"
          >
            2027
          </text>

          {/* Little checkmarks appearing in outer squares */}
          <path d="M97 36 L100 39 L106 32" stroke={sage} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M141 35 L144 38 L150 31" stroke={sage} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M97 80 L100 83 L106 76" stroke={sage} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      ) : (
        /* Stickman doing a real tiny habit (picking up litter) beside a checked habit card */
        <g>
          {/* Ground line */}
          <path d="M14 106 Q90 103 166 106" {...THIN} opacity="0.5" />

          {/* Stickman bending happily to pick up a crumpled paper cup */}
          <path
            d="M52 54 C52 46 62 45 67 50 C71 55 68 64 60 64 C54 64 52 59 52 54 Z"
            {...INK}
          />
          <circle cx="58" cy="53" r="1.2" fill="currentColor" />
          <circle cx="63.5" cy="53" r="1.2" fill="currentColor" />
          <path d="M58 58 Q61.5 61.5 65 58" {...THIN} />

          {/* Leaning torso */}
          <path d="M57 64 Q49 75 44 86" {...INK} />
          {/* Arm reaching down to pick up paper cup */}
          <path d="M54 70 Q64 81 74 93" {...INK} />
          {/* Back balancing arm */}
          <path d="M53 71 Q40 72 32 76" {...INK} />
          {/* Walking legs */}
          <path d="M44 86 Q39 96 34 105" {...INK} />
          <path d="M44 86 Q52 95 57 105" {...INK} />

          {/* Crumpled paper ball being picked up */}
          <path
            d="M73 95 L79 91 L85 95 L83 102 L75 102 Z"
            fill={gold}
            fillOpacity="0.4"
            stroke="currentColor"
            strokeWidth={1.6}
            strokeLinejoin="round"
          />

          {/* Tiny sparkle & +1 above */}
          <text
            x="78"
            y="42"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="16"
            fontWeight="700"
            transform="rotate(-6 78 42)"
          >
            +1!
          </text>
          <path
            d="M99 24 L101 29 L106 30.5 L101 32 L99 37 L97 32 L92 30.5 L97 29 Z"
            fill={gold}
          />

          {/* Small daily habit card pinned on the right with checkmarks */}
          <path
            d="M112 36 L160 34 L161 92 L111 93 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinejoin="round"
          />
          {/* Pin at top */}
          <circle cx="136" cy="35" r="3" fill={accent} />
          {/* Habit rows with checks */}
          <path d="M119 52 L122 55 L127 49" stroke={sage} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M132 53 L152 52" {...THIN} opacity="0.7" />

          <path d="M119 67 L122 70 L127 64" stroke={sage} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M132 68 L150 67" {...THIN} opacity="0.7" />

          <path d="M119 82 L122 85 L127 79" stroke={sage} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M132 83 L148 82" {...THIN} opacity="0.7" />
        </g>
      )}
    </svg>
  );
}
