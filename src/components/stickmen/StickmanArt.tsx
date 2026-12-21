import type { JSX } from 'react';
import type { CategoryId } from '../../shared/types';

export type StickmanKind =
  | CategoryId
  | 'goal2027'
  | 'celebrate'
  | 'quota_tired'
  | 'empty_wave';

export const ALL_STICKMAN_KINDS: ReadonlyArray<StickmanKind> = [
  'sleep',
  'body',
  'nutrition',
  'finances',
  'study_career',
  'mindset',
  'relationships',
  'hobbies',
  'digital_detox',
  'habits_luck',
  'travel_adventure',
  'other',
  'goal2027',
  'celebrate',
  'quota_tired',
  'empty_wave',
];

export interface StickmanArtProps {
  kind: StickmanKind;
  accent?: string;
  gold?: string;
  className?: string;
  title?: string;
}

const HAND_FONT = "var(--font-hand), 'Patrick Hand', 'Kalam', cursive";

const INK_PROPS = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.95,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const THIN_INK_PROPS = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.5,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

function renderScene(kind: StickmanKind, accent: string, gold: string): JSX.Element {
  switch (kind) {
    case 'sleep':
      // Diving face-first onto a puffy pillow with CRASH! + flying feathers
      return (
        <g>
          {/* Mattress / ground squiggle */}
          <path d="M12 94 Q42 91 74 94 T110 92" {...THIN_INK_PROPS} opacity="0.55" />
          {/* Squished puffy pillow */}
          <path
            d="M66 74 C72 67 96 66 105 74 C110 79 108 90 100 92 C88 94 72 93 65 89 C60 85 61 78 66 74 Z"
            fill={gold}
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M74 79 Q86 84 98 78" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Diving stickman body */}
          {/* Head buried into pillow */}
          <path
            d="M62 70 C62 63 72 62 75 68 C78 74 72 80 65 78 C61 77 61 73 62 70 Z"
            fill={accent}
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth={1.95}
            strokeLinecap="round"
          />
          {/* Closed dizzy-asleep eye */}
          <path d="M67 71 Q69 73 71 71" {...THIN_INK_PROPS} />
          {/* Horizontal flying torso */}
          <path d="M61 72 Q46 66 32 61" {...INK_PROPS} />
          {/* Arms flopped forward onto pillow */}
          <path d="M55 70 Q64 81 74 83" {...INK_PROPS} />
          <path d="M53 68 Q62 62 71 63" {...INK_PROPS} />
          {/* Kicking legs trailing behind in mid-air */}
          <path d="M32 61 Q23 54 15 48" {...INK_PROPS} />
          <path d="M32 61 Q21 66 13 70" {...INK_PROPS} />

          {/* Dive motion swoosh lines */}
          <path d="M12 41 Q26 45 38 51" stroke={accent} strokeWidth={1.7} strokeLinecap="round" fill="none" />
          <path d="M9 56 Q20 57 26 59" stroke={accent} strokeWidth={1.5} strokeLinecap="round" fill="none" />

          {/* Impact starburst around pillow */}
          <path d="M78 55 L81 63" stroke={accent} strokeWidth={1.9} strokeLinecap="round" />
          <path d="M91 54 L88 63" stroke={gold} strokeWidth={1.9} strokeLinecap="round" />
          <path d="M104 60 L98 66" stroke={accent} strokeWidth={1.8} strokeLinecap="round" />

          {/* Flying feathers */}
          <path
            d="M92 43 Q98 37 104 41 Q99 47 92 43 Z"
            fill={gold}
            fillOpacity="0.35"
            stroke="currentColor"
            strokeWidth={1.3}
          />
          <path
            d="M52 46 Q57 40 62 44 Q58 49 52 46 Z"
            fill={gold}
            fillOpacity="0.35"
            stroke="currentColor"
            strokeWidth={1.3}
          />

          {/* Comic CRASH! + Zzz */}
          <text
            x="16"
            y="30"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="16"
            fontWeight="700"
            transform="rotate(-8 16 30)"
          >
            CRASH!
          </text>
          <text
            x="92"
            y="28"
            fill="currentColor"
            fontFamily={HAND_FONT}
            fontSize="12"
            fontWeight="700"
            opacity="0.75"
          >
            Zzz
          </text>
        </g>
      );

    case 'body':
      // Trembling furiously lifting a comically tiny barbell with sweat drops
      return (
        <g>
          {/* Ground line */}
          <path d="M26 105 Q60 102 94 105" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Comically tiny barbell overhead */}
          <path d="M40 24 Q60 22 80 24" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" fill="none" />
          {/* Tiny plates */}
          <path
            d="M42 18 C44 18 45 20 45 24 C45 28 44 30 42 30 C40 30 39 28 39 24 C39 20 40 18 42 18 Z"
            fill={accent}
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth={1.8}
          />
          <path
            d="M78 18 C80 18 81 20 81 24 C81 28 80 30 78 30 C76 30 75 28 75 24 C75 20 76 18 78 18 Z"
            fill={accent}
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth={1.8}
          />

          {/* Wobbly strained arms pushing up */}
          <path d="M51 58 Q46 43 49 25" {...INK_PROPS} />
          <path d="M69 58 Q74 43 71 25" {...INK_PROPS} />
          {/* Arm tremble jitter lines */}
          <path d="M42 40 Q40 44 43 48" stroke={accent} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          <path d="M78 40 Q80 44 77 48" stroke={accent} strokeWidth={1.5} strokeLinecap="round" fill="none" />

          {/* Head with strained expression */}
          <path
            d="M52 44 C51 36 62 34 67 39 C71 44 68 53 60 54 C54 54 52 49 52 44 Z"
            {...INK_PROPS}
          />
          {/* Furrowed strain brows & squinted eyes */}
          <path d="M55 42 L58 44 L55 45" {...THIN_INK_PROPS} />
          <path d="M65 42 L62 44 L65 45" {...THIN_INK_PROPS} />
          {/* Gritting clenched teeth */}
          <path d="M56 49 Q60 48 64 49 Q60 51 56 49 Z" {...THIN_INK_PROPS} />

          {/* Torso */}
          <path d="M60 54 Q58 67 60 79" {...INK_PROPS} />
          {/* Shaking knees/legs */}
          <path d="M60 79 Q51 89 47 103" {...INK_PROPS} />
          <path d="M60 79 Q69 89 73 103" {...INK_PROPS} />
          {/* Leg tremble lines */}
          <path d="M42 88 Q40 93 43 97" stroke={accent} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          <path d="M78 88 Q80 93 77 97" stroke={accent} strokeWidth={1.5} strokeLinecap="round" fill="none" />

          {/* Flying sweat drops */}
          <path
            d="M36 33 C33 37 33 40 36 40 C39 40 39 37 36 33 Z"
            fill={gold}
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth={1.4}
          />
          <path
            d="M84 32 C81 36 81 39 84 39 C87 39 87 36 84 32 Z"
            fill={gold}
            fillOpacity="0.65"
            stroke="currentColor"
            strokeWidth={1.4}
          />
          <path
            d="M30 56 C27 59 27 62 30 62 C33 62 33 59 30 56 Z"
            fill={accent}
            fillOpacity="0.55"
            stroke="currentColor"
            strokeWidth={1.3}
          />

          {/* Tiny comic strain bursts */}
          <path d="M60 11 L60 16" stroke={accent} strokeWidth={1.8} strokeLinecap="round" />
          <path d="M52 13 L54 17" stroke={gold} strokeWidth={1.8} strokeLinecap="round" />
          <path d="M68 13 L66 17" stroke={gold} strokeWidth={1.8} strokeLinecap="round" />
          <text
            x="83"
            y="64"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="12"
            fontWeight="700"
            transform="rotate(9 83 64)"
          >
            huff!
          </text>
        </g>
      );

    case 'nutrition':
      // Dramatically chugging a giant water jug while balancing a leafy salad bowl
      return (
        <g>
          {/* Ground squiggle */}
          <path d="M18 106 Q58 103 102 106" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Stickman leaning back chugging */}
          {/* Tilted-back head */}
          <path
            d="M42 46 C42 38 52 36 57 41 C61 46 57 55 49 55 C44 55 42 51 42 46 Z"
            {...INK_PROPS}
          />
          {/* Determined happy gulp eye */}
          <path d="M47 44 Q49 42 51 44" {...THIN_INK_PROPS} />
          {/* Curved leaning-back torso */}
          <path d="M49 55 Q44 70 48 84" {...INK_PROPS} />
          {/* Legs braced wide */}
          <path d="M48 84 Q38 94 34 104" {...INK_PROPS} />
          <path d="M48 84 Q56 94 62 104" {...INK_PROPS} />

          {/* Right arm hoisting giant water jug */}
          <path d="M46 62 Q33 56 30 43" {...INK_PROPS} />

          {/* Giant tilted 2L water jug */}
          <path
            d="M15 26 C18 19 35 16 42 22 L47 35 C42 41 28 45 21 41 Z"
            fill={gold}
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Jug spout & handle */}
          <path d="M42 29 L49 34" {...INK_PROPS} />
          <path d="M21 20 Q13 24 16 32" {...THIN_INK_PROPS} />
          {/* Water slosh line inside jug */}
          <path d="M20 33 Q30 30 41 34" stroke={accent} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <text
            x="23"
            y="31"
            fill="currentColor"
            fontFamily={HAND_FONT}
            fontSize="9"
            fontWeight="700"
          >
            2L
          </text>
          {/* Splash drops */}
          <path d="M56 30 C54 33 54 36 57 35 C59 34 58 31 56 30 Z" fill={accent} fillOpacity="0.6" stroke="currentColor" strokeWidth={1.2} />
          <path d="M62 23 Q65 26 63 29" stroke={accent} strokeWidth={1.6} strokeLinecap="round" fill="none" />

          {/* Left arm balancing salad bowl */}
          <path d="M47 64 Q67 65 82 61" {...INK_PROPS} />

          {/* Salad bowl balanced on outstretched hand */}
          <path
            d="M71 50 Q86 64 102 50 Z"
            fill={accent}
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinejoin="round"
          />
          {/* Fluffy sketchy salad greens & cherry tomatoes */}
          <path
            d="M73 49 Q76 40 83 45 Q88 37 94 44 Q100 41 100 49"
            fill={gold}
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth={1.7}
            strokeLinecap="round"
          />
          <circle cx="82" cy="46" r="2.2" fill={accent} />
          <circle cx="92" cy="45" r="2.2" fill={accent} />
          {/* Balance wobble arcs */}
          <path d="M74 37 Q86 32 98 37" stroke={gold} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          <text
            x="64"
            y="84"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="12"
            fontWeight="700"
          >
            GLUG!
          </text>
        </g>
      );

    case 'finances':
      // Panicked stickman waving a net at winged coins flying away
      return (
        <g>
          {/* Ground line */}
          <path d="M12 105 Q54 102 98 105" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Panicked running stickman */}
          <path
            d="M27 52 C26 44 37 42 42 47 C46 52 43 61 35 61 C29 61 27 57 27 52 Z"
            {...INK_PROPS}
          />
          {/* Wide panicked eyes & O-mouth */}
          <circle cx="33" cy="50" r="1.4" fill="currentColor" />
          <circle cx="38" cy="50" r="1.4" fill="currentColor" />
          <ellipse cx="36" cy="56" rx="2.3" ry="2.8" {...THIN_INK_PROPS} />
          {/* Sweat drop */}
          <path d="M21 44 C18 47 18 50 21 50 C24 50 24 47 21 44 Z" fill={accent} fillOpacity="0.55" stroke="currentColor" strokeWidth={1.2} />

          {/* Leaning running torso */}
          <path d="M35 61 Q39 74 37 86" {...INK_PROPS} />
          {/* Frantic sprinting legs */}
          <path d="M37 86 Q28 94 20 101" {...INK_PROPS} />
          <path d="M37 86 Q48 92 52 103" {...INK_PROPS} />
          {/* Trailing speed lines */}
          <path d="M10 88 Q16 88 21 89" stroke={accent} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          <path d="M12 95 Q17 95 22 96" stroke={accent} strokeWidth={1.4} strokeLinecap="round" fill="none" />

          {/* Arms gripping butterfly net */}
          <path d="M37 68 Q48 64 58 57" {...INK_PROPS} />
          <path d="M36 72 Q46 73 54 64" {...INK_PROPS} />

          {/* Butterfly net pole & swooshing mesh */}
          <path d="M48 69 L72 44" {...INK_PROPS} />
          <path
            d="M71 44 C76 34 86 35 86 43 C86 50 76 53 71 44 Z"
            fill={accent}
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth={1.7}
          />
          <path d="M74 44 Q80 41 85 45" {...THIN_INK_PROPS} opacity="0.6" />
          <path d="M77 38 Q78 44 82 48" {...THIN_INK_PROPS} opacity="0.6" />

          {/* Winged coin #1 zooming up-right */}
          <path
            d="M94 24 C94 18 103 18 104 24 C105 30 96 31 94 24 Z"
            fill={gold}
            fillOpacity="0.55"
            stroke="currentColor"
            strokeWidth={1.7}
          />
          <text x="96.5" y="27.5" fill="currentColor" fontFamily={HAND_FONT} fontSize="10" fontWeight="700">
            $
          </text>
          {/* Fluttering wings on coin #1 */}
          <path d="M93 22 Q86 15 83 20 Q87 24 93 24" {...THIN_INK_PROPS} />
          <path d="M104 21 Q111 14 114 19 Q110 23 104 23" {...THIN_INK_PROPS} />

          {/* Winged coin #2 higher left */}
          <path
            d="M66 18 C66 13 74 13 75 18 C76 23 68 24 66 18 Z"
            fill={gold}
            fillOpacity="0.55"
            stroke="currentColor"
            strokeWidth={1.6}
          />
          <text x="68.5" y="21" fill="currentColor" fontFamily={HAND_FONT} fontSize="9" fontWeight="700">
            $
          </text>
          <path d="M66 17 Q60 12 58 16 Q61 19 66 18" {...THIN_INK_PROPS} />
          <path d="M75 16 Q81 11 83 15 Q80 18 75 18" {...THIN_INK_PROPS} />

          {/* Dotted escape trails */}
          <path
            d="M84 64 Q95 52 98 34"
            stroke={accent}
            strokeWidth={1.5}
            strokeDasharray="3 4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M62 37 Q66 31 69 26"
            stroke={gold}
            strokeWidth={1.5}
            strokeDasharray="2 4"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );

    case 'study_career':
      // Buried behind a towering wobbly stack of textbooks with ?!?
      return (
        <g>
          {/* Desk / floor line */}
          <path d="M14 105 Q60 102 106 105" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Stickman peeking wide-eyed from behind the stack */}
          <path
            d="M78 52 C79 44 90 43 94 49 C98 55 93 63 85 63 C80 63 77 58 78 52 Z"
            {...INK_PROPS}
          />
          {/* Wide overwhelmed eyes */}
          <circle cx="84" cy="52" r="1.6" fill="currentColor" />
          <circle cx="90" cy="52" r="1.6" fill="currentColor" />
          <path d="M84 58 Q87 56 90 58" {...THIN_INK_PROPS} />
          {/* Tiny hand bracing the leaning tower */}
          <path d="M83 63 Q84 74 82 86" {...INK_PROPS} />
          <path d="M83 70 Q76 70 72 68" {...INK_PROPS} />
          <path d="M82 86 Q79 96 78 104" {...INK_PROPS} />
          <path d="M82 86 Q90 95 94 104" {...INK_PROPS} />

          {/* Towering wobbly stack of 6 crooked textbooks */}
          {/* Bottom book */}
          <path
            d="M24 93 L74 91 L75 103 L23 104 Z"
            fill={accent}
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinejoin="round"
          />
          <path d="M31 93 L31 103" {...THIN_INK_PROPS} />
          {/* Book 2 */}
          <path
            d="M29 81 L78 82 L77 92 L28 92 Z"
            fill={gold}
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinejoin="round"
          />
          {/* Book 3 tilted left */}
          <path
            d="M22 68 L71 70 L70 81 L21 80 Z"
            fill={accent}
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinejoin="round"
          />
          <path d="M62 70 L62 80" {...THIN_INK_PROPS} />
          {/* Book 4 tilted right */}
          <path
            d="M31 56 L77 54 L78 66 L30 68 Z"
            fill={gold}
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinejoin="round"
          />
          {/* Book 5 */}
          <path
            d="M25 43 L70 46 L69 56 L24 54 Z"
            fill={accent}
            fillOpacity="0.22"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinejoin="round"
          />
          {/* Top book teetering */}
          <path
            d="M33 32 L74 28 L76 41 L32 43 Z"
            fill={gold}
            fillOpacity="0.32"
            stroke="currentColor"
            strokeWidth={1.85}
            strokeLinejoin="round"
          />

          {/* Wobble motion arcs beside stack */}
          <path d="M16 47 Q13 54 16 61" stroke={accent} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <path d="M18 73 Q15 79 18 85" stroke={gold} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <path d="M81 26 Q85 32 82 38" stroke={accent} strokeWidth={1.6} strokeLinecap="round" fill="none" />

          {/* Comic ?!? */}
          <text
            x="84"
            y="36"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="19"
            fontWeight="700"
            transform="rotate(8 84 36)"
          >
            ?!?
          </text>
        </g>
      );

    case 'mindset':
      // Levitating zen stickman amidst chaotic whiteboard squiggles
      return (
        <g>
          {/* Floating ground shadow */}
          <path
            d="M44 103 Q60 106 76 103"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            opacity="0.35"
            fill="none"
          />

          {/* Warm gold zen halo behind stickman */}
          <path
            d="M36 58 C35 37 52 28 63 30 C78 32 86 45 84 61 C82 77 69 85 55 83 C42 82 36 72 36 58 Z"
            fill={gold}
            fillOpacity="0.22"
            stroke={gold}
            strokeWidth={1.6}
            strokeDasharray="4 4"
          />

          {/* Chaotic outer stress squiggles bouncing off the calm bubble */}
          <path
            d="M12 24 C17 18 22 28 27 21 C31 16 33 25 36 22"
            stroke={accent}
            strokeWidth={1.7}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M11 66 L18 61 L14 73 L23 67"
            stroke={accent}
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M90 22 C96 17 100 28 106 20 C109 16 111 26 104 31"
            stroke={accent}
            strokeWidth={1.7}
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M95 72 L104 66 L99 78 L109 74"
            stroke={accent}
            strokeWidth={1.7}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path d="M18 90 Q24 85 29 91" {...THIN_INK_PROPS} opacity="0.5" />
          <path d="M90 92 Q97 86 103 92" {...THIN_INK_PROPS} opacity="0.5" />

          {/* Levitating stickman */}
          {/* Serene head */}
          <path
            d="M52 44 C52 36 62 35 67 40 C71 45 68 54 60 54 C54 54 52 49 52 44 Z"
            {...INK_PROPS}
          />
          {/* Peaceful closed-arc eyes & gentle smile */}
          <path d="M55 44 Q57 46 59 44" {...THIN_INK_PROPS} />
          <path d="M62 44 Q64 46 66 44" {...THIN_INK_PROPS} />
          <path d="M58 49 Q60.5 51 63 49" {...THIN_INK_PROPS} />

          {/* Upright calm torso */}
          <path d="M60 54 Q60 66 60 76" {...INK_PROPS} />
          {/* Arms resting on knees in zen mudra */}
          <path d="M60 61 Q49 67 44 74" {...INK_PROPS} />
          <path d="M60 61 Q71 67 76 74" {...INK_PROPS} />
          {/* Cross-legged lotus pose */}
          <path d="M60 76 Q48 75 45 81 Q54 85 62 80" {...INK_PROPS} />
          <path d="M60 76 Q72 75 75 81 Q66 85 58 80" {...INK_PROPS} />

          {/* Subtle levitation hover arcs */}
          <path d="M50 92 Q60 95 70 92" stroke={gold} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <path d="M54 97 Q60 99 66 97" stroke={gold} strokeWidth={1.4} strokeLinecap="round" fill="none" />
        </g>
      );

    case 'relationships':
      // Two stickmen enthusiastically leaping into a high-five with shockwave lines
      return (
        <g>
          {/* Ground line */}
          <path d="M14 105 Q60 102 106 105" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Shockwave starburst at high-five contact (60, 34) */}
          <path
            d="M54 34 L48 26 L58 29 L60 19 L63 29 L73 25 L66 34 L74 41 L63 39 L60 47 L57 39 L47 41 Z"
            fill={gold}
            fillOpacity="0.45"
            stroke={accent}
            strokeWidth={1.65}
            strokeLinejoin="round"
          />

          {/* Left stickman leaping right */}
          <path
            d="M27 50 C26 42 36 41 40 46 C44 51 41 59 34 59 C29 59 27 55 27 50 Z"
            {...INK_PROPS}
          />
          {/* Happy grin */}
          <circle cx="35" cy="49" r="1.2" fill="currentColor" />
          <path d="M33 54 Q37 56 39 53" {...THIN_INK_PROPS} />
          {/* Torso leaning in */}
          <path d="M34 59 Q37 71 33 83" {...INK_PROPS} />
          {/* High-five arm reaching up to center */}
          <path d="M36 65 Q48 50 58 35" {...INK_PROPS} />
          {/* Trailing joyful arm */}
          <path d="M35 66 Q24 67 18 61" {...INK_PROPS} />
          {/* Jumping bent legs */}
          <path d="M33 83 Q25 90 20 96" {...INK_PROPS} />
          <path d="M33 83 Q42 89 45 97" {...INK_PROPS} />

          {/* Right stickman leaping left */}
          <path
            d="M80 50 C79 42 89 41 93 46 C97 51 94 59 87 59 C82 59 80 55 80 50 Z"
            {...INK_PROPS}
          />
          <circle cx="85" cy="49" r="1.2" fill="currentColor" />
          <path d="M81 53 Q84 56 87 54" {...THIN_INK_PROPS} />
          {/* Torso */}
          <path d="M86 59 Q83 71 87 83" {...INK_PROPS} />
          {/* High-five arm reaching up to center */}
          <path d="M84 65 Q72 50 62 35" {...INK_PROPS} />
          {/* Trailing joyful arm */}
          <path d="M85 66 Q96 67 102 61" {...INK_PROPS} />
          {/* Jumping bent legs */}
          <path d="M87 83 Q78 89 75 97" {...INK_PROPS} />
          <path d="M87 83 Q95 90 100 96" {...INK_PROPS} />

          {/* Extra comic shockwave arcs */}
          <path d="M43 22 Q46 16 52 15" stroke={accent} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <path d="M77 22 Q74 16 68 15" stroke={accent} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <text
            x="45"
            y="14"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="12"
            fontWeight="700"
          >
            HIGH 5!
          </text>
        </g>
      );

    case 'hobbies':
      // Chaotically painting a wild crooked canvas with paint splatters
      return (
        <g>
          {/* Studio floor */}
          <path d="M14 105 Q60 103 106 105" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Wooden easel legs */}
          <path d="M78 30 L64 103" {...INK_PROPS} />
          <path d="M82 30 L96 103" {...INK_PROPS} />
          <path d="M80 65 L82 99" {...THIN_INK_PROPS} opacity="0.6" />

          {/* Crooked canvas */}
          <path
            d="M58 34 L102 31 L100 72 L56 74 Z"
            fill={gold}
            fillOpacity="0.16"
            stroke="currentColor"
            strokeWidth={1.95}
            strokeLinejoin="round"
          />
          {/* Wild abstract painting strokes on canvas */}
          <path d="M64 46 Q74 37 82 52 T95 45" stroke={accent} strokeWidth={2.2} strokeLinecap="round" fill="none" />
          <path d="M66 63 Q78 55 92 64" stroke={gold} strokeWidth={2.4} strokeLinecap="round" fill="none" />
          <circle cx="74" cy="48" r="2.8" fill={accent} fillOpacity="0.7" />
          <circle cx="88" cy="56" r="2.5" fill={gold} fillOpacity="0.8" />

          {/* Enthusiastic chaotic painter stickman */}
          <path
            d="M22 46 C22 38 32 37 37 42 C41 47 38 56 30 56 C24 56 22 51 22 46 Z"
            {...INK_PROPS}
          />
          {/* Tongue-out concentration face */}
          <circle cx="29" cy="45" r="1.3" fill="currentColor" />
          <circle cx="34" cy="45" r="1.3" fill="currentColor" />
          <path d="M29 51 Q32 52 35 50" {...THIN_INK_PROPS} />
          <path d="M33 51 C35 54 32 56 31 52" fill={accent} stroke="currentColor" strokeWidth={1.1} />

          {/* Leaning energetic body */}
          <path d="M30 56 Q34 70 31 84" {...INK_PROPS} />
          <path d="M31 84 Q24 94 19 104" {...INK_PROPS} />
          <path d="M31 84 Q40 94 45 104" {...INK_PROPS} />

          {/* Arm wildly whipping paintbrush */}
          <path d="M32 64 Q45 59 54 51" {...INK_PROPS} />
          {/* Paintbrush */}
          <path d="M51 54 L65 44" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" />
          <path d="M64 45 Q69 40 71 44 Q67 47 64 45 Z" fill={accent} stroke="currentColor" strokeWidth={1.2} />
          {/* Other hand holding palette */}
          <path d="M31 67 Q21 71 15 68" {...INK_PROPS} />
          <path
            d="M8 65 C7 60 17 58 20 63 C22 67 16 72 11 71 C8 70 8 68 8 65 Z"
            fill={gold}
            fillOpacity="0.3"
            stroke="currentColor"
            strokeWidth={1.5}
          />
          <circle cx="13" cy="64" r="1.5" fill={accent} />
          <circle cx="17" cy="66" r="1.5" fill={gold} />

          {/* Wild swoosh motion arcs + flying paint drops */}
          <path d="M47 36 Q55 31 61 36" stroke={accent} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <circle cx="48" cy="28" r="2" fill={accent} />
          <circle cx="56" cy="23" r="1.8" fill={gold} />
          <circle cx="106" cy="25" r="2.2" fill={accent} />
        </g>
      );

    case 'digital_detox':
      // Yeeting a buzzing smartphone across the sky with YEET!
      return (
        <g>
          {/* Ground line */}
          <path d="M12 105 Q55 102 102 105" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Stickman in dramatic follow-through throwing stance */}
          <path
            d="M27 49 C27 41 37 40 41 45 C45 50 42 58 35 58 C29 58 27 54 27 49 Z"
            {...INK_PROPS}
          />
          {/* Satisfied mischievous eyes & grin */}
          <path d="M33 48 L36 47" {...THIN_INK_PROPS} />
          <path d="M38 47 L40 48" {...THIN_INK_PROPS} />
          <path d="M34 53 Q38 55 41 52" {...THIN_INK_PROPS} />

          {/* Leaning torso */}
          <path d="M34 58 Q38 71 36 84" {...INK_PROPS} />
          {/* Follow-through throwing arm extended high */}
          <path d="M37 64 Q49 52 57 40" {...INK_PROPS} />
          {/* Counterbalance back arm */}
          <path d="M35 66 Q24 72 16 70" {...INK_PROPS} />
          {/* Planted throwing stance legs */}
          <path d="M36 84 Q27 94 20 103" {...INK_PROPS} />
          <path d="M36 84 Q47 93 52 103" {...INK_PROPS} />

          {/* Giant curved YEET flight swoosh */}
          <path
            d="M57 38 Q71 21 89 24"
            stroke={accent}
            strokeWidth={1.9}
            strokeDasharray="5 4"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M61 45 Q74 32 87 33"
            stroke={gold}
            strokeWidth={1.5}
            strokeLinecap="round"
            fill="none"
          />

          {/* Tumbling buzzing smartphone flying away */}
          <g transform="rotate(28 96 29)">
            <path
              d="M90 19 L103 19 L103 39 L90 39 Z"
              fill={gold}
              fillOpacity="0.28"
              stroke="currentColor"
              strokeWidth={1.9}
              strokeLinejoin="round"
            />
            <path d="M93 23 L100 23" {...THIN_INK_PROPS} />
            <circle cx="96.5" cy="35" r="1.2" fill="currentColor" />
            {/* Buzzing notification dot */}
            <circle cx="102" cy="19" r="3" fill={accent} />
          </g>

          {/* Phone vibration buzz marks */}
          <path d="M84 16 Q82 20 84 24" stroke={accent} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          <path d="M108 26 Q111 31 107 36" stroke={accent} strokeWidth={1.5} strokeLinecap="round" fill="none" />

          {/* Bold comic YEET! */}
          <text
            x="55"
            y="74"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="20"
            fontWeight="700"
            transform="rotate(-11 55 74)"
          >
            YEET!
          </text>
        </g>
      );

    case 'habits_luck':
      // Enthusiastically sweeping & picking up stray trash with +1 LUCK! (Ohtani nod)
      return (
        <g>
          {/* Ground line */}
          <path d="M14 104 Q60 101 106 104" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Enthusiastic beaming stickman bending forward */}
          <path
            d="M36 44 C36 36 46 35 51 40 C55 45 52 54 44 54 C38 54 36 49 36 44 Z"
            {...INK_PROPS}
          />
          {/* Happy sparkling eyes & big smile */}
          <path d="M41 44 Q43 41 45 44" {...THIN_INK_PROPS} />
          <path d="M47 44 Q49 41 51 44" {...THIN_INK_PROPS} />
          <path d="M42 49 Q46 53 50 48" {...THIN_INK_PROPS} />

          {/* Slightly bowed active torso */}
          <path d="M44 54 Q41 68 43 82" {...INK_PROPS} />
          {/* Legs */}
          <path d="M43 82 Q35 93 30 102" {...INK_PROPS} />
          <path d="M43 82 Q51 92 55 102" {...INK_PROPS} />

          {/* Left hand holding sweeping broom */}
          <path d="M42 62 Q31 69 26 76" {...INK_PROPS} />
          <path d="M35 52 L17 97" stroke="currentColor" strokeWidth={1.95} strokeLinecap="round" />
          {/* Broom head */}
          <path
            d="M12 92 L25 96 L22 103 L8 100 Z"
            fill={gold}
            fillOpacity="0.4"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinejoin="round"
          />
          <path d="M13 96 L11 101 M17 97 L16 102 M21 98 L20 102" {...THIN_INK_PROPS} />

          {/* Right arm reaching down to pick up stray crumpled trash */}
          <path d="M43 62 Q58 72 72 86" {...INK_PROPS} />
          {/* Crumpled stray litter ball */}
          <path
            d="M72 88 C74 84 80 84 82 88 C84 92 79 96 74 95 C71 94 70 91 72 88 Z"
            fill={accent}
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth={1.6}
          />
          <path d="M74 89 Q77 91 80 88" {...THIN_INK_PROPS} />

          {/* Four-point Ohtani luck sparkles */}
          <path
            d="M84 56 L86 62 L92 64 L86 66 L84 72 L82 66 L76 64 L82 62 Z"
            fill={gold}
            stroke="currentColor"
            strokeWidth={1.2}
            strokeLinejoin="round"
          />
          <path
            d="M96 76 L97.5 80 L101.5 81.5 L97.5 83 L96 87 L94.5 83 L90.5 81.5 L94.5 80 Z"
            fill={accent}
            fillOpacity="0.7"
          />

          {/* Cheerful +1 LUCK! badge */}
          <path
            d="M60 20 Q82 16 105 21 Q107 31 104 37 Q81 40 59 36 Q57 28 60 20 Z"
            fill={gold}
            fillOpacity="0.28"
            stroke={accent}
            strokeWidth={1.6}
          />
          <text
            x="64"
            y="33"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="13.5"
            fontWeight="700"
          >
            +1 LUCK!
          </text>
        </g>
      );

    case 'travel_adventure':
      // Stickman with huge overloaded backpack pointing heroically at the horizon
      return (
        <g>
          {/* Rising gold sun & distant mountains on horizon */}
          <path
            d="M84 44 C84 35 98 35 98 44"
            fill={gold}
            fillOpacity="0.55"
            stroke={gold}
            strokeWidth={1.7}
            strokeLinecap="round"
          />
          <path d="M91 28 L91 33 M81 33 L84 36 M101 33 L98 36" stroke={gold} strokeWidth={1.6} strokeLinecap="round" />
          <path d="M68 62 L81 44 L91 57 L101 47 L112 62" {...THIN_INK_PROPS} opacity="0.65" />

          {/* Trail ground line */}
          <path d="M12 105 Q58 101 108 105" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Hilariously huge overloaded bulging backpack */}
          <path
            d="M15 44 C12 36 27 32 37 38 C43 43 44 74 37 82 C29 88 15 84 14 74 C13 64 16 52 15 44 Z"
            fill={accent}
            fillOpacity="0.2"
            stroke="currentColor"
            strokeWidth={1.95}
          />
          {/* Strapped bedroll on top of pack */}
          <path
            d="M16 34 C19 28 33 27 36 33 C36 37 19 39 16 34 Z"
            fill={gold}
            fillOpacity="0.4"
            stroke="currentColor"
            strokeWidth={1.6}
          />
          {/* Rolled map poking out */}
          <path d="M29 29 L35 17 L41 19 L34 31" fill={gold} fillOpacity="0.25" stroke="currentColor" strokeWidth={1.5} />
          {/* Dangling camp mug */}
          <path d="M14 68 L10 74 L15 76" {...THIN_INK_PROPS} />
          {/* Pocket & strap lines */}
          <path d="M18 56 Q27 59 35 55" {...THIN_INK_PROPS} />
          <path d="M22 44 L22 77" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Determined stickman leaning forward */}
          <path
            d="M46 46 C46 38 56 37 61 42 C65 47 62 56 54 56 C48 56 46 51 46 46 Z"
            {...INK_PROPS}
          />
          {/* Adventurous grin & eyes looking right */}
          <circle cx="56" cy="45" r="1.4" fill="currentColor" />
          <path d="M54 51 Q58 53 60 50" {...THIN_INK_PROPS} />

          {/* Forward-striding torso */}
          <path d="M53 56 Q50 71 48 84" {...INK_PROPS} />
          {/* Backpack shoulder strap */}
          <path d="M40 52 Q47 58 51 64" stroke={accent} strokeWidth={1.7} strokeLinecap="round" fill="none" />
          {/* Arm pointing heroically toward horizon */}
          <path d="M52 63 Q68 58 84 55" {...INK_PROPS} />
          {/* Other hand holding backpack strap */}
          <path d="M51 66 Q43 70 40 65" {...INK_PROPS} />
          {/* Striding boots/legs */}
          <path d="M48 84 Q38 94 33 103" {...INK_PROPS} />
          <path d="M48 84 Q59 92 66 103" {...INK_PROPS} />

          {/* Direction motion arrow */}
          <path d="M88 55 L97 55 M94 52 L97 55 L94 58" stroke={accent} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );

    case 'other':
      // Excited stickman beneath a giant sparking lightbulb
      return (
        <g>
          {/* Ground line */}
          <path d="M24 106 Q60 103 96 106" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Giant crooked glowing lightbulb hovering overhead */}
          <path
            d="M47 32 C45 19 56 12 63 14 C73 16 76 28 70 36 C67 40 66 43 65 46 L55 46 C54 43 51 39 47 32 Z"
            fill={gold}
            fillOpacity="0.42"
            stroke="currentColor"
            strokeWidth={1.95}
            strokeLinejoin="round"
          />
          {/* Bulb filament squiggle */}
          <path d="M57 42 L57 31 Q60 27 63 31 L63 42" stroke={accent} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          {/* Bulb screw base */}
          <path d="M55 46 L65 46 M56 49 L64 49 M58 52 L62 52" {...THIN_INK_PROPS} />

          {/* Radiant gold rays + snappy electric accent zaps */}
          <path d="M60 6 L60 10" stroke={gold} strokeWidth={1.9} strokeLinecap="round" />
          <path d="M42 12 L46 16" stroke={gold} strokeWidth={1.9} strokeLinecap="round" />
          <path d="M79 12 L75 16" stroke={gold} strokeWidth={1.9} strokeLinecap="round" />
          <path d="M35 28 L42 26 L38 33 L44 32" stroke={accent} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          <path d="M85 26 L78 29 L83 34 L77 36" stroke={accent} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" fill="none" />

          {/* Excited eureka stickman */}
          <path
            d="M52 65 C51 58 61 56 66 61 C70 66 67 74 60 74 C54 74 52 70 52 65 Z"
            {...INK_PROPS}
          />
          {/* Wide amazed eyes & excited O/D grin */}
          <circle cx="57" cy="64" r="1.4" fill="currentColor" />
          <circle cx="63" cy="64" r="1.4" fill="currentColor" />
          <path d="M57 69 Q60 72 63 69" {...THIN_INK_PROPS} />

          {/* Torso */}
          <path d="M60 74 Q60 83 60 91" {...INK_PROPS} />
          {/* Both arms thrown up in eureka! */}
          <path d="M60 79 Q47 75 40 64" {...INK_PROPS} />
          <path d="M60 79 Q73 75 80 64" {...INK_PROPS} />
          {/* Happy stance legs */}
          <path d="M60 91 Q53 98 49 105" {...INK_PROPS} />
          <path d="M60 91 Q67 98 71 105" {...INK_PROPS} />
        </g>
      );

    case 'goal2027':
      // Heroically planting a 2027! flag atop a sketchy mountain with sunrise
      return (
        <g>
          {/* Warm gold New Year sunrise behind peak */}
          <path
            d="M28 72 C32 45 55 34 78 44 C91 50 96 62 96 72"
            fill={gold}
            fillOpacity="0.22"
            stroke={gold}
            strokeWidth={1.6}
            strokeDasharray="4 4"
          />
          <path d="M22 52 L28 55 M35 35 L39 40 M98 48 L92 52" stroke={gold} strokeWidth={1.7} strokeLinecap="round" />

          {/* Sketchy jagged mountain peak */}
          <path
            d="M10 108 L42 66 L58 76 L72 62 L110 108 Z"
            fill={gold}
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {/* Mountain ridge shading hatch lines */}
          <path d="M42 66 L36 86 M72 62 L79 84 M58 76 L54 94" {...THIN_INK_PROPS} opacity="0.45" />

          {/* Heroic stickman standing near peak */}
          <path
            d="M36 42 C36 35 46 34 50 39 C54 44 51 52 44 52 C38 52 36 47 36 42 Z"
            {...INK_PROPS}
          />
          {/* Proud grin with two eyes */}
          <circle cx="41.5" cy="42" r="1.3" fill="currentColor" />
          <circle cx="47" cy="42" r="1.3" fill="currentColor" />
          <path d="M41.5 47 Q44.5 49.5 47.5 46.5" {...THIN_INK_PROPS} />
          {/* Fluttering scarf / cape breeze */}
          <path d="M41 53 Q30 51 22 55 Q28 58 38 56" stroke={accent} strokeWidth={1.7} strokeLinecap="round" fill="none" />
          {/* Torso & proud stance */}
          <path d="M44 52 Q44 63 45 73" {...INK_PROPS} />
          <path d="M45 73 Q39 81 36 88" {...INK_PROPS} />
          <path d="M45 73 Q53 78 58 83" {...INK_PROPS} />
          {/* Arm planting flagpole */}
          <path d="M44 59 Q56 54 67 48" {...INK_PROPS} />
          {/* Fist on hip */}
          <path d="M44 59 Q36 63 39 69" {...INK_PROPS} />

          {/* Tall crooked flagpole */}
          <path d="M68 18 L66 76" stroke="currentColor" strokeWidth={2.1} strokeLinecap="round" />
          {/* Bold waving 2027! pennant flag */}
          <path
            d="M68 19 Q86 15 107 20 Q101 28 106 38 Q86 35 67 39 Z"
            fill={accent}
            fillOpacity="0.26"
            stroke={accent}
            strokeWidth={1.9}
            strokeLinejoin="round"
          />
          <text
            x="71"
            y="33"
            fill="currentColor"
            fontFamily={HAND_FONT}
            fontSize="13"
            fontWeight="700"
          >
            2027!
          </text>
        </g>
      );

    case 'celebrate':
      // Arms thrown up with confetti + 8/8 UNLOCKED!
      return (
        <g>
          {/* Warm gold celebration aura */}
          <path
            d="M32 62 C30 40 48 28 63 30 C82 32 90 48 87 65 C84 82 68 90 52 88 C38 86 33 76 32 62 Z"
            fill={gold}
            fillOpacity="0.24"
            stroke={gold}
            strokeWidth={1.5}
            strokeDasharray="3 4"
          />

          {/* Overjoyed leaping stickman */}
          <path
            d="M51 44 C51 36 61 35 66 40 C70 45 67 54 59 54 C53 54 51 49 51 44 Z"
            {...INK_PROPS}
          />
          {/* Happy arched eyes & huge laughing grin */}
          <path d="M55 43 Q57 40 59 43" {...THIN_INK_PROPS} />
          <path d="M61 43 Q63 40 65 43" {...THIN_INK_PROPS} />
          <path
            d="M55 47 Q60 53 65 47 Z"
            fill={accent}
            fillOpacity="0.45"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinejoin="round"
          />

          {/* Leaping torso */}
          <path d="M59 54 Q60 66 59 77" {...INK_PROPS} />
          {/* Arms thrown high in victory V */}
          <path d="M59 61 Q44 52 34 36" {...INK_PROPS} />
          <path d="M59 61 Q74 52 84 36" {...INK_PROPS} />
          {/* Kicked-up celebratory jumping legs */}
          <path d="M59 77 Q48 85 41 91" {...INK_PROPS} />
          <path d="M59 77 Q71 84 78 90" {...INK_PROPS} />

          {/* Confetti streamers, stars & dots */}
          <path d="M18 32 Q24 27 28 34" stroke={accent} strokeWidth={2} strokeLinecap="round" fill="none" />
          <path d="M92 31 Q98 25 103 33" stroke={gold} strokeWidth={2} strokeLinecap="round" fill="none" />
          <path d="M20 62 Q25 57 29 63" stroke={gold} strokeWidth={2} strokeLinecap="round" fill="none" />
          <path d="M92 60 Q97 55 102 62" stroke={accent} strokeWidth={2} strokeLinecap="round" fill="none" />
          {/* Sparkle stars */}
          <path d="M24 46 L26 50 L30 51 L26 52 L24 56 L22 52 L18 51 L22 50 Z" fill={gold} />
          <path d="M96 45 L98 49 L102 50 L98 51 L96 55 L94 51 L90 50 L94 49 Z" fill={accent} />
          <circle cx="40" cy="24" r="2.2" fill={accent} />
          <circle cx="80" cy="24" r="2.2" fill={gold} />

          {/* 8/8 UNLOCKED! hand-drawn banner */}
          <path
            d="M14 96 Q60 92 106 96 Q107 109 104 114 Q60 116 15 113 Q13 105 14 96 Z"
            fill={gold}
            fillOpacity="0.34"
            stroke={accent}
            strokeWidth={1.7}
          />
          <text
            x="60"
            y="109"
            textAnchor="middle"
            fill="currentColor"
            fontFamily={HAND_FONT}
            fontSize="12.5"
            fontWeight="700"
          >
            8/8 UNLOCKED!
          </text>
        </g>
      );

    case 'quota_tired':
      // Exhausted stickman fanned out beside an overheating 999+ counter
      return (
        <g>
          {/* Floor line */}
          <path d="M10 104 Q60 101 110 104" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Exhausted slumped stickman on left */}
          <path
            d="M24 72 C24 64 34 63 39 68 C43 73 40 82 32 82 C26 82 24 77 24 72 Z"
            {...INK_PROPS}
          />
          {/* Dizzy X / spiral tired eyes & drooping tongue */}
          <path d="M28 71 L31 74 M31 71 L28 74" {...THIN_INK_PROPS} />
          <path d="M34 71 L37 74 M37 71 L34 74" {...THIN_INK_PROPS} />
          <path d="M30 77 Q33 76 36 78" {...THIN_INK_PROPS} />
          <path d="M33 78 C35 81 32 83 31 79" fill={accent} stroke="currentColor" strokeWidth={1.1} />

          {/* Slumped sprawled torso & floppy legs */}
          <path d="M35 82 Q44 92 52 96" {...INK_PROPS} />
          <path d="M52 96 Q44 101 34 102" {...INK_PROPS} />
          <path d="M52 96 Q60 101 68 102" {...INK_PROPS} />
          {/* Arm weakly waving a tiny paper fan */}
          <path d="M40 87 Q30 92 22 93" {...INK_PROPS} />
          <path d="M41 86 Q47 78 51 73" {...INK_PROPS} />
          {/* Tiny accordion hand fan */}
          <path
            d="M49 74 L44 63 Q52 59 58 65 Z"
            fill={gold}
            fillOpacity="0.4"
            stroke="currentColor"
            strokeWidth={1.4}
            strokeLinejoin="round"
          />
          <path d="M49 74 L49 62 M49 74 L53 63" {...THIN_INK_PROPS} />

          {/* Overheating counter box on right */}
          <path
            d="M66 56 L104 54 L106 94 L65 95 Z"
            fill={accent}
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth={1.95}
            strokeLinejoin="round"
          />
          {/* Counter display screen */}
          <path
            d="M71 62 L100 61 L100 77 L71 78 Z"
            fill={gold}
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth={1.4}
          />
          <text
            x="85.5"
            y="73.5"
            textAnchor="middle"
            fill={accent}
            fontFamily={HAND_FONT}
            fontSize="12"
            fontWeight="700"
          >
            999+
          </text>
          {/* Little dials/vents */}
          <circle cx="76" cy="86" r="2.2" fill={accent} />
          <path d="M84 85 L97 85 M84 89 L97 89" {...THIN_INK_PROPS} />

          {/* Wavy overheating steam puffs */}
          <path d="M76 50 Q73 43 77 37 Q81 31 76 25" stroke={accent} strokeWidth={1.7} strokeLinecap="round" fill="none" />
          <path d="M88 49 Q85 41 90 35 Q94 29 89 23" stroke={accent} strokeWidth={1.7} strokeLinecap="round" fill="none" />
          <path d="M98 50 Q101 43 97 37" stroke={gold} strokeWidth={1.6} strokeLinecap="round" fill="none" />

          {/* Sleepy tomorrow vibe */}
          <text
            x="14"
            y="38"
            fill="currentColor"
            fontFamily={HAND_FONT}
            fontSize="12"
            fontWeight="700"
            opacity="0.75"
          >
            whew... zzz
          </text>
        </g>
      );

    case 'empty_wave':
      // Friendly stickman waving beside a blank 3x3 Mandala grid
      return (
        <g>
          {/* Ground line */}
          <path d="M12 105 Q60 102 108 105" {...THIN_INK_PROPS} opacity="0.55" />

          {/* Friendly stickman on left */}
          <path
            d="M24 44 C24 36 34 35 39 40 C43 45 40 54 32 54 C26 54 24 49 24 44 Z"
            {...INK_PROPS}
          />
          {/* Warm smiling eyes & welcoming grin */}
          <circle cx="29" cy="43" r="1.3" fill="currentColor" />
          <circle cx="35" cy="43" r="1.3" fill="currentColor" />
          <path d="M28 48 Q32 52 36 48" {...THIN_INK_PROPS} />

          {/* Torso */}
          <path d="M32 54 Q33 68 32 82" {...INK_PROPS} />
          {/* Enthusiastic waving left hand */}
          <path d="M32 61 Q20 53 16 38" {...INK_PROPS} />
          {/* Wave motion arcs */}
          <path d="M10 34 Q12 29 17 29" stroke={accent} strokeWidth={1.6} strokeLinecap="round" fill="none" />
          <path d="M11 41 Q12 37 14 35" stroke={gold} strokeWidth={1.5} strokeLinecap="round" fill="none" />
          {/* Right hand gesturing toward blank 3x3 grid */}
          <path d="M32 63 Q43 66 51 62" {...INK_PROPS} />
          {/* Friendly standing legs */}
          <path d="M32 82 Q26 93 23 103" {...INK_PROPS} />
          <path d="M32 82 Q39 93 42 103" {...INK_PROPS} />

          {/* Charming hand-drawn 3x3 mini Mandala grid on right */}
          <path
            d="M58 32 L106 30 L108 82 L57 83 Z"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.9}
            strokeLinejoin="round"
          />
          {/* Dashed inner grid dividers */}
          <path d="M74 31 L74 82 M90 31 L91 82" stroke="currentColor" strokeWidth={1.3} strokeDasharray="3 3" opacity="0.65" />
          <path d="M58 48 L107 47 M57 65 L107 65" stroke="currentColor" strokeWidth={1.3} strokeDasharray="3 3" opacity="0.65" />
          {/* Highlighted 2027 center square */}
          <path
            d="M74 48 L90 47 L91 65 L74 65 Z"
            fill={gold}
            fillOpacity="0.38"
            stroke={accent}
            strokeWidth={1.6}
          />
          <text
            x="82.5"
            y="59.5"
            textAnchor="middle"
            fill="currentColor"
            fontFamily={HAND_FONT}
            fontSize="8.5"
            fontWeight="700"
          >
            2027
          </text>

          {/* Welcoming sparkle & curved invite arrow */}
          <path
            d="M96 15 L98 20 L103 21.5 L98 23 L96 28 L94 23 L89 21.5 L94 20 Z"
            fill={gold}
          />
          <path
            d="M44 25 Q54 19 63 25"
            stroke={accent}
            strokeWidth={1.6}
            strokeLinecap="round"
            fill="none"
          />
          <path d="M60 22 L64 26 L59 27" stroke={accent} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
        </g>
      );
  }
}

export function StickmanArt({
  kind,
  accent = '#E05A36',
  gold = '#E9B44C',
  className = '',
  title,
}: StickmanArtProps): JSX.Element {
  const isAccessible = Boolean(title && title.trim().length > 0);

  return (
    <svg
      viewBox="0 0 120 120"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role={isAccessible ? 'img' : undefined}
      aria-label={isAccessible ? title : undefined}
      aria-hidden={isAccessible ? undefined : 'true'}
      focusable="false"
    >
      {isAccessible ? <title>{title}</title> : null}
      {renderScene(kind, accent, gold)}
    </svg>
  );
}
