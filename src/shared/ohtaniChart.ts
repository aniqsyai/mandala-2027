import type { CategoryId, EightHabits, EightPillars, MandalaChartState, ThemeId } from './types';

export interface LocalizedText {
  en: string;
  bm: string;
  ja: string;
}

export interface OhtaniPillar {
  id: string;
  categoryId: CategoryId;
  title: LocalizedText;
  isLuck?: boolean;
  habits: readonly [
    LocalizedText,
    LocalizedText,
    LocalizedText,
    LocalizedText,
    LocalizedText,
    LocalizedText,
    LocalizedText,
    LocalizedText,
  ];
}

export interface OhtaniRealChartData {
  sheetTitle: LocalizedText;
  sheetMeta: LocalizedText;
  centerGoal: LocalizedText;
  pillars: readonly [
    OhtaniPillar,
    OhtaniPillar,
    OhtaniPillar,
    OhtaniPillar,
    OhtaniPillar,
    OhtaniPillar,
    OhtaniPillar,
    OhtaniPillar,
  ];
}

/**
 * Clean, translated recreation of Shohei Ohtani's famous 2010 high school
 * Mandala Chart (Open Window 64 / Harada Method) created as a 16-year-old
 * freshman at Hanamaki Higashi High School (Iwate, Japan).
 *
 * Slot order matches the 3x3 layout: [0, 1, 2, 3, 'center', 4, 5, 6, 7].
 */
export const OHTANI_REAL_CHART: OhtaniRealChartData = {
  sheetTitle: {
    en: 'Goal Achievement Sheet',
    bm: 'Kertas Target (Mandala)',
    ja: '目標達成シート',
  },
  sheetMeta: {
    en: 'Shohei Ohtani · Hanamaki Higashi High School (Dec 6, 2010)',
    bm: 'Shohei Ohtani · Hanamaki Higashi High School (6 Dis 2010)',
    ja: '大谷翔平 · 花巻東高校 1年（2010.12.6）',
  },
  centerGoal: {
    en: 'Draft #1 by 8 Teams',
    bm: 'Pilihan #1 (8 Kelab)',
    ja: 'ドラ1 8球団',
  },
  pillars: [
    // 0: Top-Left (8 in original sheet)
    {
      id: 'body',
      categoryId: 'body',
      title: {
        en: 'Body Building',
        bm: 'Bina Badan',
        ja: '体づくり',
      },
      habits: [
        { en: 'Body care', bm: 'Jaga badan', ja: '体のケア' },
        { en: 'Take supplements', bm: 'Ambil suplemen', ja: 'サプリメントをのむ' },
        { en: 'FSQ 90 kg', bm: 'FSQ 90 kg', ja: 'FSQ 90kg' },
        { en: 'Flexibility', bm: 'Fleksibiliti', ja: '柔軟性' },
        { en: 'RSQ 130 kg', bm: 'RSQ 130 kg', ja: 'RSQ 130kg' },
        { en: 'Stamina', bm: 'Stamina', ja: 'スタミナ' },
        { en: 'Range of motion', bm: 'Julat pergerakan', ja: '可動域' },
        { en: 'Rice: 7 PM, 3 AM', bm: 'Nasi: 7 malam, 3 pagi', ja: '食事 夜7杯 朝3杯' },
      ],
    },
    // 1: Top-Center (1 in original sheet)
    {
      id: 'control',
      categoryId: 'mindset',
      title: {
        en: 'Control',
        bm: 'Control',
        ja: 'コントロール',
      },
      habits: [
        { en: 'Fix instep stride', bm: 'Betulkan langkah', ja: 'インステップ改善' },
        { en: 'Core strength', bm: 'Kuatkan core', ja: '体幹強化' },
        { en: 'Steady axis', bm: 'Paksi badan stabil', ja: '軸をぶらさない' },
        { en: 'Steady release point', bm: 'Release stabil', ja: 'リリースポイントの安定' },
        { en: 'Remove anxiety', bm: 'Buang rasa risau', ja: '不安をなくす' },
        { en: 'Lower body strength', bm: 'Kuatkan kaki', ja: '下肢の強化' },
        { en: "Don't open body", bm: 'Jangan buka badan', ja: '体を開かない' },
        { en: 'Mental control', bm: 'Kawal mental', ja: 'メンタルコントロールをする' },
      ],
    },
    // 2: Top-Right (2 in original sheet)
    {
      id: 'sharpness',
      categoryId: 'hobbies',
      title: {
        en: 'Sharpness',
        bm: 'Balingan Padu',
        ja: 'キレ',
      },
      habits: [
        { en: 'Downward angle', bm: 'Sudut balingan tajam', ja: '角度をつける' },
        { en: 'Drive ball from above', bm: 'Tolak dari atas', ja: '上からボールをたたく' },
        { en: 'Stronger wrists', bm: 'Kuatkan pergelangan', ja: 'リストの強化' },
        { en: 'Stay relaxed', bm: 'Jangan tegang', ja: '力まない' },
        { en: 'Lead with lower body', bm: 'Gerak guna kaki dulu', ja: '下半身主導' },
        { en: 'Release out front', bm: 'Lepas di depan', ja: 'ボールを前でリリース' },
        { en: 'Higher spin rate', bm: 'Putaran lebih laju', ja: '回転数アップ' },
        { en: 'Range of motion', bm: 'Julat pergerakan', ja: '可動域' },
      ],
    },
    // 3: Middle-Left (7 in original sheet)
    {
      id: 'mental',
      categoryId: 'mindset',
      title: {
        en: 'Mental',
        bm: 'Mental',
        ja: 'メンタル',
      },
      habits: [
        { en: 'Clear goal & purpose', bm: 'Matlamat jelas', ja: 'はっきりとした目標・目的をもつ' },
        { en: 'No highs & lows', bm: 'Jangan cepat emo', ja: '一喜一憂しない' },
        { en: 'Cool head, warm heart', bm: 'Kepala sejuk, hati panas', ja: '頭は冷静に 心は熱く' },
        { en: 'Strong in a jam', bm: 'Kuat masa tertekan', ja: 'ピンチに強い' },
        { en: 'Ignore the mood', bm: 'Tak terikut suasana', ja: '雰囲気に流されない' },
        { en: 'Steady emotions', bm: 'Emosi konsisten', ja: '波をつくらない' },
        { en: 'Will to win', bm: 'Semangat nak menang', ja: '勝利への執念' },
        { en: 'Care for teammates', bm: 'Peduli kawan sepasukan', ja: '仲間を思いやる心' },
      ],
    },
    // 4: Middle-Right (3 in original sheet)
    {
      id: 'speed',
      categoryId: 'body',
      title: {
        en: '160 km/h',
        bm: '160 km/j',
        ja: 'スピード160km/h',
      },
      habits: [
        { en: 'Rotate on axis', bm: 'Pusing atas paksi', ja: '軸でまわる' },
        { en: 'Lower body strength', bm: 'Kuatkan kaki', ja: '下肢の強化' },
        { en: 'Build body mass', bm: 'Tambah berat badan', ja: '体重増加' },
        { en: 'Core strength', bm: 'Kuatkan core', ja: '体幹強化' },
        { en: 'Stronger shoulders', bm: 'Kuatkan bahu', ja: '肩周りの強化' },
        { en: 'Range of motion', bm: 'Julat pergerakan', ja: '可動域' },
        { en: 'Line-drive catch', bm: 'Catch bola padu', ja: 'ライナーキャッチボール' },
        { en: 'More bullpen reps', bm: 'Banyakkan balingan', ja: 'ピッチングを増やす' },
      ],
    },
    // 5: Bottom-Left (6 in original sheet)
    {
      id: 'character',
      categoryId: 'relationships',
      title: {
        en: 'Character',
        bm: 'Perangai Elok',
        ja: '人間性',
      },
      habits: [
        { en: 'Sensitivity', bm: 'Peka perasaan orang', ja: '感性' },
        { en: 'Be lovable', bm: 'Disenangi orang', ja: '愛される人間' },
        { en: 'Plan ahead', bm: 'Rancang awal', ja: '計画性' },
        { en: 'Consideration', bm: 'Bertimbang rasa', ja: '思いやり' },
        { en: 'Gratitude', bm: 'Tahu bersyukur', ja: '感謝' },
        { en: 'Good manners', bm: 'Adab & sopan', ja: '礼儀' },
        { en: 'Be trustworthy', bm: 'Boleh dipercayai', ja: '信頼される人間' },
        { en: 'Perseverance', bm: 'Istiqamah / tekun', ja: '継続力' },
      ],
    },
    // 6: Bottom-Center (5 in original sheet — famous "Luck" square)
    {
      id: 'luck',
      categoryId: 'habits_luck',
      isLuck: true,
      title: {
        en: 'Luck',
        bm: 'Tuah',
        ja: '運',
      },
      habits: [
        { en: 'Greet people warmly', bm: 'Tegur orang ramah', ja: 'あいさつ' },
        { en: 'Pick up stray litter', bm: 'Kutip sampah terjatuh', ja: 'ゴミ拾い' },
        { en: 'Keep room clean', bm: 'Kemas bilik sendiri', ja: '部屋そうじ' },
        { en: 'Take care of gear', bm: 'Jaga barang elok-elok', ja: '道具を大切に使う' },
        { en: 'Respect umpires', bm: 'Hormat pengadil', ja: '審判さんへの態度' },
        { en: 'Think positively', bm: 'Fikir positif', ja: 'プラス思考' },
        { en: 'Be worth cheering for', bm: 'Jadi orang yang disokong', ja: '応援される人間になる' },
        { en: 'Read books', bm: 'Baca buku', ja: '本を読む' },
      ],
    },
    // 7: Bottom-Right (4 in original sheet)
    {
      id: 'breaking',
      categoryId: 'study_career',
      title: {
        en: 'Breaking Balls',
        bm: 'Breaking Ball',
        ja: '変化球',
      },
      habits: [
        { en: 'More count pitches', bm: 'Tambah bola strike', ja: 'カウントボールを増やす' },
        { en: 'Master the forkball', bm: 'Mantapkan forkball', ja: 'フォーク完成' },
        { en: 'Sharper slider', bm: 'Slider lagi tajam', ja: 'スライダーのキレ' },
        { en: 'Slow big-drop curve', bm: 'Curve slow & jatuh besar', ja: '遅く落差のあるカーブ' },
        { en: 'Out-pitch vs lefties', bm: 'Bola penamat kidal', ja: '左打者への決め球' },
        { en: 'Same fastball motion', bm: 'Form sama macam fastball', ja: 'ストレートと同じフォームで投げる' },
        { en: 'Strike-to-ball command', bm: 'Patah ke luar zon', ja: 'ストライクからボールに投げるコントロール' },
        { en: 'Picture pitch depth', bm: 'Bayang kedalaman', ja: '奥行きをイメージ' },
      ],
    },
  ],
};

export const LUCK_PILLAR_INDEX = 6;

export type OhtaniChartLang = 'en' | 'bm' | 'ja';

/**
 * Builds an editable, exportable MandalaChartState pre-filled with all 8 pillars
 * and all 64 real habits from Shohei Ohtani's 2010 chart.
 * Uses presetId: null so historical habits never skew anonymous starter-preset counts.
 */
export function buildOhtaniMandalaState(
  theme: ThemeId,
  lang: OhtaniChartLang = 'en'
): MandalaChartState {
  const pillars = OHTANI_REAL_CHART.pillars.map((pillar) => ({
    title: pillar.title[lang],
    categoryId: pillar.categoryId,
    habits: pillar.habits.map((habit) => ({
      text: habit[lang],
      presetId: null,
    })) as EightHabits,
  })) as EightPillars;

  return {
    version: 1,
    yearLabel: '2010',
    subtitle: OHTANI_REAL_CHART.centerGoal[lang],
    theme,
    pillars,
  };
}
