import type { CategoryId, ThemeId } from '../shared/types';

export type Locale = 'en' | 'bm';

export interface TranslationDict {
  header: {
    brandAria: string;
    brandTitle: string;
    brandSubtitle: (totalHabits: number) => string;
    navAria: string;
    navHome: string;
    navBuilder: string;
    navInsights: string;
    howItWorks: string;
    exportBtn: string;
    langToggleAria: string;
  };
  footer: {
    title: string;
    noLogin: string;
    zeroText: string;
  };
  home: {
    pillMethod: string;
    pillFree: string;
    heroTitleBefore: string;
    heroTitleAccent: string;
    heroTitleAfter: string;
    heroStoryP1: string;
    heroDescBefore: string;
    heroDescChart: string;
    heroDescMiddle: string;
    heroDescBlock: string;
    heroDescAfter: string;
    ctaStart: string;
    ctaContinue: (totalHabits: number) => string;
    ctaExample: string;
    trustLocal: string;
    trustZero: string;
    trustExport: string;
    previewTitle: string;
    previewTapPill: string;
    previewMeta: string;
    previewCenterSub: string;
    previewPillarAria: (index: number, title: string) => string;
    previewSampleInside: string;
    previewOpenPillar: string;
    whyPill: string;
    whyHeading: string;
    whyBodyBefore: string;
    whyBodyFocus: string;
    whyBodyMiddle: string;
    whyBodyFull: string;
    whyBodyAfter: string;
    whyCardFocusTitle: string;
    whyCardFocusDesc: string;
    whyCardFullTitle: string;
    whyCardFullDesc: string;
    ohtaniPill: string;
    ohtaniMeta: string;
    ohtaniHeading: string;
    ohtaniStoryP1: string;
    ohtaniStoryP2Before: string;
    ohtaniStoryP2Mid: string;
    ohtaniStoryP2End: string;
    ohtaniStoryP3: string;
    ohtaniNoteTitle: string;
    ohtaniNoteSub: string;
    ohtaniNoteItems: readonly [string, string, string, string];
    ohtaniNoteFooter: string;
    ohtaniPhotoAlt: string;
    ohtaniPhotoCaption: string;
    ohtaniPhotoCredit: string;
    ohtaniTimelineHeading: string;
    ohtaniTimeline: readonly [
      { year: string; title: string; body: string },
      { year: string; title: string; body: string },
      { year: string; title: string; body: string },
    ];
    ohtaniChart: {
      title: string;
      subtitle: string;
      photoTab: string;
      photoAlt: string;
      photoCaption: string;
      langToggleAria: string;
      expandBtn: string;
      loadBtn: string;
      confirmReplaceMsg: string;
      confirmReplaceYes: string;
      fullGridAria: string;
      tapHint: string;
      inspectorLabel: string;
      closeAria: string;
      coreLabel: string;
      centerGoal: string;
      pillars: readonly [string, string, string, string, string, string, string, string];
      arrowLabel: string;
      luckLabel: string;
      luckHabits: readonly [string, string, string, string, string, string, string, string];
      caption: string;
    };
    stickmanStepAlts: readonly [string, string, string];
    ohtaniP1Before: string;
    ohtaniP1Name: string;
    ohtaniP1AfterName: string;
    ohtaniP1Pillars: string;
    ohtaniP1Middle: string;
    ohtaniP1Habits: string;
    ohtaniP1End: string;
    ohtaniP2Before: string;
    ohtaniP2Luck: string;
    ohtaniP2Mid1: string;
    ohtaniP2Trash: string;
    ohtaniP2And: string;
    ohtaniP2Greet: string;
    ohtaniP2End: string;
    ohtaniStickmanTitle: string;
    stepsHeading: string;
    stepsSub: string;
    step1Title: string;
    step1Before: string;
    step1After: string;
    step2Title: string;
    step2Before: string;
    step2After: string;
    step3Title: string;
    step3Before: string;
    step3Square: string;
    step3Mid1: string;
    step3Wall: string;
    step3Mid2: string;
    step3Pdf: string;
    step3End: string;
    themeHeading: string;
    themeSub: string;
    privacyHeading: string;
    privacyPill: string;
    privacyBodyBefore: string;
    privacyBodyMid1: string;
    privacyBodyInsights: string;
    privacyBodyMid2: string;
    privacyBodyZero: string;
    privacyBodyEnd: string;
    closingHeading: string;
    closingSub: string;
    closingInsights: string;
  };
  builder: {
    statsBadge: (totalHabits: number, completedPillars: number) => string;
    habitsProgress: (totalHabits: number) => string;
    savingLocally: string;
    autoSavedLocally: string;
    viewModeAria: string;
    focus3x3: string;
    full9x9Desktop: string;
    full9x9Mobile: string;
    paperStyleBtn: string;
    moreMenuBtn: string;
    fullHint: string;
    focusHint: string;
    loadExample: string;
    loadOhtaniExample: string;
    clearChart: string;
    confirmExampleMsg: string;
    confirmExampleYes: string;
    confirmOhtaniMsg: string;
    confirmOhtaniYes: string;
    confirmClearMsg: string;
    confirmClearYes: string;
    cancel: string;
    tipLabel: string;
    tipBodyBefore: string;
    tipBodyEnd: string;
    contributeDoneTitle: string;
    contributeOptTitle: string;
    contributeZeroBadge: string;
    contributeDoneBody: string;
    contributeSendingOnly: string;
    contributeStarterPreset: (count: number) => string;
    contributeThemeLabel: string;
    contributeEmptyBody: string;
    contributeErrorBusy: string;
    contributeErrorOffline: string;
    contributeSeeInsights: string;
    contributeSending: string;
    contributeBtn: string;
    exportBtn: string;
    contributeStickmanDone: string;
    contributeStickmanInvite: string;
  };
  quickStart: {
    heading: string;
    sub: string;
    addMoreHeading: string;
    addMoreSub: (max: number) => string;
    gridAria: string;
    countZero: (max: number) => string;
    countPicked: (count: number, max: number, remaining: number) => string;
    skipBlank: string;
    cancelAddMore: string;
    useExample: string;
    startCta: string;
    addSelectedCta: (count: number) => string;
  };
  center: {
    heading: string;
    sub: string;
    pickAreasBtn: string;
    zoomHint: string;
    subtitlePlaceholder: string;
    subtitleAria: string;
    privateLocalOnly: string;
    pillarCompleteAria: (index: number) => string;
    unlockedTitle: string;
    pillarPlaceholder: (index: number) => string;
    pillarAria: (index: number) => string;
    openHabitsAria: (index: number) => string;
    btnEditComplete: string;
    btnContinue: string;
    btnWakeUp: string;
  };
  focused: {
    backTo2027: string;
    prevAria: (index: number) => string;
    prev: string;
    blockOf8: (index: number) => string;
    nextAria: (index: number) => string;
    next: string;
    unlockedBanner: string;
    unlockedDesc: string;
    nextAreaBtn: string;
    celebrateTitle: string;
    doodleTitle: (label: string) => string;
    pillarFallback: (index: number) => string;
    allAwake: string;
    sleepingLeft: (count: number) => string;
    topicBtnLabel: (label: string) => string;
    pickTopicPrompt: string;
    categoryLabel: string;
    categoryAria: string;
    pillarBadge: (index: number) => string;
    pillarPlaceholder: string;
    pillarAria: (index: number) => string;
    syncedCore: string;
    clearHabitAria: (index: number) => string;
    clearTitle: string;
    habitPlaceholder: string;
    habitAria: (pillarIndex: number, habitIndex: number) => string;
    starterTag: string;
    starterHeading: (label: string) => string;
    starterFullHint: string;
    starterTapHint: string;
  };
  fullGrid: {
    regionAria: string;
    coreTitle: string;
    liveSynced: string;
    subtitlePlaceholder: string;
    subtitleAria: string;
    pillarCompleteAria: (index: number) => string;
    unlockedTitle: string;
    pillarPlaceholder: (index: number) => string;
    centerPillarAria: (index: number) => string;
    focusPillarAria: (index: number) => string;
    editLink: string;
    defaultPillarLabel: string;
    zoomAria: (index: number) => string;
    zoomBtn: string;
    outerCenterAria: (index: number) => string;
    outerHabitAria: (blockIndex: number, habitIndex: number) => string;
  };
  minimap: {
    navAria: string;
    heading: string;
    habitsCount: (count: number) => string;
    centerAria: string;
    centerLabel: string;
    pillarAria: (index: number, title: string, filled: number) => string;
    pillarFallback: (index: number) => string;
  };
  themePicker: {
    groupAria: string;
    paperLabel: string;
    sunriseSuffix: string;
  };
  howModal: {
    title: string;
    subtitle: string;
    closeAria: string;
    stickmanTitle: string;
    methodPill: string;
    methodMeta: string;
    p1Before: string;
    p1Mid1: string;
    p1Pillars: string;
    p1Mid2: string;
    p1Habits: string;
    p1End: string;
    p2Before: string;
    p2Luck: string;
    p2Mid1: string;
    p2Trash: string;
    p2And: string;
    p2Greet: string;
    p2End: string;
    step1Title: string;
    step1Before: string;
    step1After: string;
    step2Title: string;
    step2Before: string;
    step2After: string;
    step3Title: string;
    step3Body: string;
    privacyStrong: string;
    privacyBody: string;
    tryExample: string;
    gotIt: string;
  };
  exportModal: {
    title: string;
    subtitle: (totalHabits: number) => string;
    closeAria: string;
    chooseFormat: string;
    inkSaverStrong: string;
    inkSaverRest: string;
    livePreview: string;
    previewAria: (title: string) => string;
    styleLabel: (name: string) => string;
    alreadyCountedPill: string;
    alreadyCountedBody: string;
    optInLabel: string;
    optInSub: string;
    whatSentLabel: string;
    starterPresetSuffix: (count: number) => string;
    themeLabel: string;
    zeroWordsStrong: string;
    emptyShareHint: string;
    privateFooter: string;
    close: string;
    generating: string;
    stickmanDone: string;
    stickmanInvite: string;
    savedWithTrends: (title: string) => string;
    savedTrendsBusy: (title: string) => string;
    savedOffline: (title: string) => string;
    savedLocal: (title: string) => string;
    exportError: string;
    formats: {
      'square-png': { title: string; subtitle: string; buttonLabel: string };
      'wallpaper-png': { title: string; subtitle: string; buttonLabel: string };
      'a4-pdf': { title: string; subtitle: string; buttonLabel: string };
    };
  };
  insights: {
    loadingText: string;
    tiredStickmanTitle: string;
    quotaPill: string;
    offlinePill: string;
    quotaHeading: string;
    offlineHeading: string;
    quotaBody: string;
    offlineBody: string;
    buildChartBtn: string;
    tryAgain: string;
    goalStickmanTitle: string;
    tagBadge: string;
    updatedLabel: (time: string) => string;
    headlineCount: (count: number) => string;
    headlineSub: string;
    buildYourChart: string;
    refreshing: string;
    refresh: string;
    emptyStickmanTitle: string;
    earlyHeading: string;
    earlyZero: string;
    earlySome: (count: number) => string;
    earlyBtn: string;
    topPillarsHeading: string;
    topPillarsSub: string;
    categoriesCount: (count: number) => string;
    hideBtn: string;
    habitsBtn: string;
    topStarterIn: (label: string) => string;
    pickedRatio: (picked: number, total: number) => string;
    starterTallies: string;
    noStarterYet: string;
    themesHeading: string;
    themesSub: string;
    whyPrivateHeading: string;
    whyPrivate1: string;
    whyPrivate2: string;
    whyPrivate3: string;
    openBuilderBtn: string;
  };
  canvas: {
    chartTitle: (year: string) => string;
    monthlyCheckins: string;
    footerLeft: (year: string) => string;
    footerRight: (totalHabits: number) => string;
    months: readonly [
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
      string,
    ];
  };
  themes: Record<ThemeId, { name: string; tagline: string }>;
  categories: Record<CategoryId, { label: string; shortLabel: string }>;
  presets: Record<string, string>;
  exampleCustom: Record<string, string>;
  exampleSubtitle: string;
}

export const en: TranslationDict = {
  header: {
    brandAria: '2027 Mandala home',
    brandTitle: '2027 Mandala',
    brandSubtitle: (totalHabits) => `8 pillars · 64 tiny habits · ${totalHabits}/64 inked`,
    navAria: 'Primary navigation',
    navHome: 'Home',
    navBuilder: 'Builder',
    navInsights: '2027 Insights',
    howItWorks: 'How it works?',
    exportBtn: 'Export PNG / PDF',
    langToggleAria: 'Switch language between English and Bahasa Melayu',
  },
  footer: {
    title: '2027 Mandala Chart',
    noLogin: 'No login · Auto-saved locally in your browser',
    zeroText: 'Zero personal text ever sent',
  },
  home: {
    pillMethod: 'Japanese 9×9 Method',
    pillFree: 'No login · Free forever',
    heroTitleBefore: 'Give 2027 ',
    heroTitleAccent: 'more than a wish',
    heroTitleAfter: '.',
    heroStoryP1:
      'Most Decembers I write down the same goals: sleep earlier, spend less, stress less. By February the list is buried under work and errands.',
    heroDescBefore: 'This sketchbook uses the Japanese ',
    heroDescChart: 'Mandala Chart',
    heroDescMiddle: ' to split your year into 8 parts of life and ',
    heroDescBlock: '64 small habits',
    heroDescAfter:
      ' you can still do on a tired Tuesday. Everything stays in your browser.',
    ctaStart: 'Start my 2027 chart →',
    ctaContinue: (totalHabits) => `Continue your chart (${totalHabits}/64) →`,
    ctaExample: 'Try the 2027 Example',
    trustLocal: '✓ Saves right in your browser',
    trustZero: '✓ Private by default',
    trustExport: '✓ PNG, wallpaper & A4 PDF',
    previewTitle: 'Example 2027 Chart',
    previewTapPill: 'Tap any square to peek',
    previewMeta: '1 core · 8 life pillars',
    previewCenterSub: 'Steady Steps',
    previewPillarAria: (index, title) => `Preview pillar ${index}: ${title}`,
    previewSampleInside: '· sample habits inside',
    previewOpenPillar: 'Open this pillar in Builder →',
    whyPill: 'Easy to start',
    whyHeading: 'Why start with 3×3 instead of 9×9?',
    whyBodyBefore:
      'A blank 81-box grid looks intimidating on first load, so most people quit before writing habit #1. Our builder opens in ',
    whyBodyFocus: '3×3 Focus',
    whyBodyMiddle:
      ': big readable cards with stickman drawings and 1-click starter habits. Every cell copies automatically into the ',
    whyBodyFull: 'Full 9×9 Grid',
    whyBodyAfter: ', which is always one click away when you want the big picture.',
    whyCardFocusTitle: 'Default: 3×3 Focus',
    whyCardFocusDesc: 'Room to think. 1 area, 8 small steps.',
    whyCardFullTitle: 'Toggle: Full 9×9',
    whyCardFullDesc: 'Ready anytime for review & export.',
    ohtaniPill: 'The Shohei Ohtani Method',
    ohtaniMeta: 'Mandalart · Open Window 64',
    ohtaniHeading: 'How a 16-year-old put "Luck" on his 81-box goal sheet',
    ohtaniStoryP1:
      'In December 2010, a high school freshman in northern Japan sat down with a sheet of paper divided into 81 squares. His coach, Hiroshi Sasaki, gave the team the exercise after an older teammate, Yusei Kikuchi (later an MLB pitcher too), used the same format. In the center box, the kid wrote his target: get drafted first overall by eight pro baseball teams.',
    ohtaniStoryP2Before: '',
    ohtaniStoryP2Mid:
      ' filled out the rest using the Harada Method’s Open Window 64 grid. Eight broad areas sit around the center goal, and each one expands into eight daily habits. Years later, when photos of his handwritten sheet circulated online, people kept zooming in on one square next to pitching speed and breaking balls: ',
    ohtaniStoryP2End: '.',
    ohtaniStoryP3:
      'He treated luck as something built through daily habits. Two years later the Hokkaido Nippon-Ham Fighters drafted him #1 overall, and he went on to play both ways in MLB. Most of us are aiming for something smaller than a draft pick, and the same 81 squares work just as well for sleep, money, or family.',
    ohtaniNoteTitle: 'Inside Ohtani’s "Luck" square',
    ohtaniNoteSub: 'Hanamaki Higashi High School, 2010',
    ohtaniNoteItems: [
      'Pick up stray litter on the field',
      'Greet people warmly',
      'Keep your room and gear tidy',
      'Stay kind and steady on hard days',
    ],
    ohtaniNoteFooter:
      'Eight small habits written beside his training goals.',
    ohtaniPhotoAlt: 'Shohei Ohtani swinging a baseball bat during a game',
    ohtaniPhotoCaption: 'Shohei Ohtani (#17)',
    ohtaniPhotoCredit: 'Photo: Moto Miwa (CC BY 2.0)',
    ohtaniTimelineHeading: 'Where this 9×9 sheet came from',
    ohtaniTimeline: [
      {
        year: '1979 · Mandalart',
        title: 'Yasuo Matsumura invents the 9×9 grid',
        body: 'Japanese consultant Yasuo Matsumura borrowed the layout of traditional Buddhist mandalas and turned a 3×3 grid inside a 9×9 grid into a planning sheet called Mandalart.',
      },
      {
        year: '1990s · Harada Method',
        title: 'Takashi Harada & the "Matsumushi Miracle"',
        body: 'Osaka P.E. teacher Takashi Harada built the Harada Method around this grid and called it Open Window 64. Paired with daily habit journals, his public junior high track team won 13 national titles in 7 years.',
      },
      {
        year: '2010 · Hanamaki Higashi',
        title: 'Coach Sasaki → Kikuchi → Ohtani',
        body: 'Baseball coach Hiroshi Sasaki gave the sheet to his team. After senior Yusei Kikuchi filled one out, 16-year-old Shohei Ohtani wrote his own 81 squares around "Draft #1 by 8 Teams."',
      },
    ],
    ohtaniChart: {
      title: 'His real high school chart (Dec 6, 2010)',
      subtitle: 'Dated 大谷翔平 2010.12.6. View the original handwritten photo, or switch to EN or 日本語.',
      photoTab: 'Original Photo',
      photoAlt: 'Original handwritten 9 by 9 Mandala Chart by Shohei Ohtani dated December 6, 2010',
      photoCaption: 'Shohei Ohtani’s actual handwritten Open Window 64 worksheet from December 6, 2010 (click image to zoom).',
      langToggleAria: 'Toggle Ohtani chart view',
      expandBtn: 'Zoom full sheet ⤢',
      loadBtn: 'Load in Builder →',
      confirmReplaceMsg: 'Replace your current draft with Shohei Ohtani’s 2010 chart (all 64 habits)?',
      confirmReplaceYes: 'Yes, load Ohtani chart',
      fullGridAria: 'Full 9 by 9 Shohei Ohtani Mandala Chart',
      tapHint: 'Tap any pillar below to read translated habits ↘',
      inspectorLabel: '8 daily habits',
      closeAria: 'Close expanded chart',
      coreLabel: '1. Center goal + 8 areas around it',
      centerGoal: 'Draft #1 by 8 Teams',
      pillars: [
        'Body Building',
        'Control',
        'Sharpness',
        'Mental',
        '160 km/h',
        'Character',
        'Luck',
        'Breaking Balls',
      ],
      arrowLabel: '8 daily habits',
      luckLabel: '2. Inside his "Luck" square',
      luckHabits: [
        'Pick up stray litter',
        'Keep room clean',
        'Respect umpires',
        'Read books',
        'Think positively',
        'Greet people warmly',
        'Take care of gear',
        'Be worth cheering for',
      ],
      caption:
        'All 81 boxes transcribed position-for-position from Shohei Ohtani’s December 6, 2010 worksheet.',
    },
    stickmanStepAlts: [
      'Stickman scratching head under a tangled cloud of vague New Year wishes',
      'Stickman with a glowing lightbulb sketching a neat 3x3 2027 Mandala grid',
      'Stickman smiling while picking up stray litter and checking off a daily habit card',
    ],
    ohtaniP1Before: 'Created in Japan by Yasuo Matsumura (and structured as ',
    ohtaniP1Name: 'Open Window 64',
    ohtaniP1AfterName: ' by Takashi Harada), the Mandala Chart went viral because of ',
    ohtaniP1Pillars: '8 concrete pillars',
    ohtaniP1Middle: ', and turned each pillar into ',
    ohtaniP1Habits: '8 daily habits',
    ohtaniP1End: '. Instead of writing one vague wish, he split his goal into ',
    ohtaniP2Before: 'One of his pillars was literally ',
    ohtaniP2Luck: 'Luck',
    ohtaniP2Mid1: ', packed with tiny controllable actions like ',
    ohtaniP2Trash: 'Pick up stray litter',
    ohtaniP2And: ' and ',
    ohtaniP2Greet: 'Greet people warmly.',
    ohtaniP2End: ' You do not need to be a pro athlete to make 2027 clearer.',
    ohtaniStickmanTitle: 'Stickman sweeping up tiny lucky habits',
    stepsHeading: 'How to build yours in ten quiet minutes',
    stepsSub:
      'You do not have to fill all 64 boxes today. Starting with two or three areas is plenty.',
    step1Title: '1. Pick what matters to you',
    step1Before: 'Choose up to 8 parts of your life around ',
    step1After:
      ', like sleep, money, family, or learning. Pick from our ideas or name your own.',
    step2Title: '2. Fill one 3×3 block at a time',
    step2Before: 'Tap quick habit ideas or write your own small daily actions. Finish ',
    step2After: ' in any area to stamp a red seal on your overview.',
    step3Title: '3. Keep it where you will see it',
    step3Before: 'Save a ',
    step3Square: 'Square PNG',
    step3Mid1: ', a ',
    step3Wall: 'Phone Wallpaper',
    step3Mid2: ' (with room for your lock-screen clock), or a printable ',
    step3Pdf: 'A4 PDF',
    step3End: ' with monthly check-in boxes.',
    themeHeading: 'Pick your paper style',
    themeSub: 'Every style changes both the live app and your exported PNG or PDF.',
    privacyHeading: '100% private by default',
    privacyPill: 'Tag-only Trends',
    privacyBodyBefore:
      'No accounts, no passwords, and no tracking cookies. Your personal words stay strictly in your browser’s ',
    privacyBodyMid1: '. Sharing to ',
    privacyBodyInsights: '2027 Community Insights',
    privacyBodyMid2: ' is off unless you turn it on, and it only counts anonymous category tags. ',
    privacyBodyZero: '0 custom words',
    privacyBodyEnd: ' ever leave your device.',
    closingHeading: 'Put 2027 down on one page.',
    closingSub:
      'Spend five minutes filling in a few habits that feel doable, and tweak them whenever life shifts.',
    closingInsights: 'See 2027 Insights →',
  },
  builder: {
    statsBadge: (totalHabits, completedPillars) =>
      `${totalHabits}/64 habits · ${completedPillars}/8 done`,
    habitsProgress: (totalHabits) => `${totalHabits}/64 habits`,
    savingLocally: 'Saving...',
    autoSavedLocally: 'Saved locally ✓',
    viewModeAria: 'Mandala view mode',
    focus3x3: '3×3 Focus',
    full9x9Desktop: 'Full 9×9 Grid',
    full9x9Mobile: 'Full 9×9',
    paperStyleBtn: 'Paper style',
    moreMenuBtn: 'Options',
    fullHint: 'Edit any box inline, or click Zoom ↗ on a block for starter ideas.',
    focusHint: 'One 3×3 block at a time with quick-add habit ideas.',
    loadExample: 'Load Example',
    loadOhtaniExample: 'Load Ohtani’s 2010 Chart',
    clearChart: 'Clear Chart',
    confirmExampleMsg: 'Replace your current draft with the 2027 Example Chart?',
    confirmExampleYes: 'Yes, load example',
    confirmOhtaniMsg: 'Replace your current draft with Shohei Ohtani’s 2010 chart (all 64 habits)?',
    confirmOhtaniYes: 'Yes, load Ohtani chart',
    confirmClearMsg: 'Clear all 81 cells and start with a blank 2027 sheet?',
    confirmClearYes: 'Yes, clear chart',
    cancel: 'Cancel',
    tipLabel: 'Tip:',
    tipBodyBefore:
      'Fill all 8 habits in any block to stamp a red seal on your ',
    tipBodyEnd: ' overview.',
    contributeDoneTitle: 'Counted in 2027 Trends ✓',
    contributeOptTitle: 'Optional: Add anonymous category tags to 2027 Trends',
    contributeZeroBadge: '0 custom words sent',
    contributeDoneBody:
      'Thank you! Only your allowlisted pillar categories and starter presets were counted once. Your personal notes never left your browser.',
    contributeSendingOnly: 'Nothing is shared unless you click. Sends only: ',
    contributeStarterPreset: (count) => ` + ${count} starter preset${count === 1 ? '' : 's'}`,
    contributeThemeLabel: 'theme',
    contributeEmptyBody:
      'Name at least one area or add a habit to optionally share anonymous category tags with 2027 Community Insights.',
    contributeErrorBusy:
      '2027 Trends is busy right now. Your chart is still safely saved on this device.',
    contributeErrorOffline:
      'You appear to be offline. Your chart stays safely saved in this browser.',
    contributeSeeInsights: 'See 2027 Insights →',
    contributeSending: 'Sending tags...',
    contributeBtn: 'Count me in for 2027 Trends',
    exportBtn: 'Export PNG / PDF',
    contributeStickmanDone: 'Stickman celebrating your anonymous contribution to 2027 Trends',
    contributeStickmanInvite:
      'Stickman inviting you to optionally add your categories to 2027 Trends',
  },
  quickStart: {
    heading: 'What do you want to focus on in 2027?',
    sub: 'Pick up to 8 parts of your life to start your chart. Even 3 is plenty, and you can rename or change them anytime.',
    addMoreHeading: 'Pick more areas for your empty slots',
    addMoreSub: (max) =>
      `You have ${max} empty ${max === 1 ? 'slot' : 'slots'} left. Tap any topics you want to add.`,
    gridAria: 'Choose focus areas for 2027',
    countZero: (max) => `Tap 1 to ${max} areas to begin`,
    countPicked: (count, max, remaining) =>
      remaining > 0
        ? `${count} of ${max} selected`
        : `${count} of ${max} selected (all slots filled)`,
    skipBlank: 'Skip and start blank',
    cancelAddMore: 'Cancel',
    useExample: 'Load 2027 Example',
    startCta: 'Start adding habits →',
    addSelectedCta: (count) =>
      count > 0 ? `Add ${count} ${count === 1 ? 'area' : 'areas'} →` : 'Add selected →',
  },
  center: {
    heading: 'Your 2027 Core: 8 Focus Areas',
    sub: 'Name any area below, then click "+ Add habits" to fill its 8 daily steps.',
    pickAreasBtn: '+ Quick-pick areas',
    zoomHint: 'Click an area to add habits →',
    subtitlePlaceholder: 'Your 2027 theme...',
    subtitleAria: '2027 private subtitle',
    privateLocalOnly: 'private · local only',
    pillarCompleteAria: (index) => `Pillar ${index} complete, 8 of 8 habits`,
    unlockedTitle: '8/8 Complete!',
    pillarPlaceholder: (index) => `Area ${index}...`,
    pillarAria: (index) => `Center pillar ${index} title`,
    openHabitsAria: (index) => `Open pillar ${index} habits`,
    btnEditComplete: 'Done · Edit ✓',
    btnContinue: 'Edit habits →',
    btnWakeUp: '+ Add habits',
  },
  focused: {
    backTo2027: '← All 8 areas',
    prevAria: (index) => `Previous pillar (${index})`,
    prev: '← Prev',
    blockOf8: (index) => `Area ${index} of 8`,
    nextAria: (index) => `Next pillar (${index})`,
    next: 'Next →',
    unlockedBanner: '8/8 UNLOCKED!',
    unlockedDesc: 'Nice work. Red seal stamped on your 2027 overview.',
    nextAreaBtn: 'Next area →',
    celebrateTitle: 'Stickman celebrating 8 of 8 habits unlocked',
    doodleTitle: (label) => `${label} stickman doodle`,
    pillarFallback: (index) => `Area ${index}`,
    allAwake: 'All 8 habits filled!',
    sleepingLeft: (count) => `${count} ${count === 1 ? 'habit' : 'habits'} left to fill`,
    topicBtnLabel: (label) => `Topic: ${label}`,
    pickTopicPrompt: 'Pick a topic to get 1-click habit ideas:',
    categoryLabel: 'Choose a topic (updates illustration and habit ideas)',
    categoryAria: 'Pillar category tags',
    pillarBadge: (index) => `Area #${index}`,
    pillarPlaceholder: 'Name this area...',
    pillarAria: (index) => `Pillar ${index} title`,
    syncedCore: 'synced with overview',
    clearHabitAria: (index) => `Clear habit ${index}`,
    clearTitle: 'Clear cell',
    habitPlaceholder: 'Type a small habit...',
    habitAria: (pillarIndex, habitIndex) => `Pillar ${pillarIndex} habit ${habitIndex}`,
    starterTag: 'starter',
    starterHeading: (label) => `Quick-add ideas for ${label}`,
    starterFullHint: 'All 8 filled. Edit any box below.',
    starterTapHint: 'Tap an idea to fill the next empty box',
  },
  fullGrid: {
    regionAria: 'Full 9 by 9 Mandala Chart',
    coreTitle: '★ 2027 Core Block',
    liveSynced: 'Live-synced',
    subtitlePlaceholder: 'Year of Focus',
    subtitleAria: '2027 private subtitle',
    pillarCompleteAria: (index) => `Pillar ${index} complete, 8 of 8 habits`,
    unlockedTitle: '8/8 Complete!',
    pillarPlaceholder: (index) => `Area ${index}`,
    centerPillarAria: (index) => `Center pillar ${index} title`,
    focusPillarAria: (index) => `Focus pillar ${index} from core`,
    editLink: 'edit ↗',
    defaultPillarLabel: 'Area',
    zoomAria: (index) => `Zoom pillar ${index}`,
    zoomBtn: 'Zoom ↗',
    outerCenterAria: (index) => `Outer block ${index} center title`,
    outerHabitAria: (blockIndex, habitIndex) =>
      `Outer block ${blockIndex} habit ${habitIndex}`,
  },
  minimap: {
    navAria: 'Mandala 3x3 block navigator',
    heading: 'Jump to any 3×3 block',
    habitsCount: (count) => `${count}/64 habits`,
    centerAria: 'Jump to center 2027 block',
    centerLabel: 'Center',
    pillarAria: (index, title, filled) =>
      `Jump to pillar ${index}: ${title}, ${filled} of 8 habits`,
    pillarFallback: (index) => `Area ${index}`,
  },
  themePicker: {
    groupAria: 'Paper visual theme',
    paperLabel: 'Paper:',
    sunriseSuffix: ' (Sunrise)',
  },
  howModal: {
    title: 'What is a 9×9 Mandala Chart?',
    subtitle: 'Turn one big New Year hope into 64 daily steps you can actually keep.',
    closeAria: 'Close how it works',
    stickmanTitle: 'Stickman sweeping up tiny lucky habits',
    methodPill: 'The Shohei Ohtani Method',
    methodMeta: 'Mandalart · Open Window 64',
    p1Before: 'Created in Japan by Yasuo Matsumura and made famous by ',
    p1Mid1: ' in high school, the 9×9 Mandala Chart splits one main goal into ',
    p1Pillars: '8 areas',
    p1Mid2: ', then breaks each area into ',
    p1Habits: '8 daily habits',
    p1End: '.',
    p2Before: 'Ohtani made ',
    p2Luck: 'Luck',
    p2Mid1: ' one of his 8 areas, with small daily habits like ',
    p2Trash: 'Pick up stray litter',
    p2And: ' and ',
    p2Greet: 'Greet people warmly',
    p2End: ' so he could practice his own luck every day.',
    step1Title: '1. Pick 8 areas',
    step1Before: 'Fill the 8 boxes around ',
    step1After: '. Each area copies straight into its own outer 3×3 block.',
    step2Title: '2. Add 64 small habits',
    step2Before: 'Type your own habits or tap quick ideas. Finishing ',
    step2After: ' stamps a red seal on your overview.',
    step3Title: '3. Keep and export',
    step3Body:
      'Saves automatically in your browser. Download as a Square PNG, Phone Wallpaper, or printable A4 PDF.',
    privacyStrong: '100% private by default:',
    privacyBody:
      ' No accounts and no cloud storage of your words. Anonymous category tags are only counted in 2027 Insights if you choose to share.',
    tryExample: 'Try the 2027 Example',
    gotIt: 'Got it, let us start!',
  },
  exportModal: {
    title: 'Export Your 2027 Mandala Chart',
    subtitle: (totalHabits) => `Generated right in your browser · ${totalHabits}/64 habits mapped`,
    closeAria: 'Close export modal',
    chooseFormat: '1. Choose format',
    inkSaverStrong: 'Ink-saver print style (Newspaper Zine)',
    inkSaverRest: ', crisp black & white for home printers',
    livePreview: 'Live preview',
    previewAria: (title) => `${title} preview`,
    styleLabel: (name) => `Style: ${name}`,
    alreadyCountedPill: 'Already counted in 2027 Trends ✓',
    alreadyCountedBody:
      'Your anonymous category tags were already counted once for this chart. Download as many PNGs, wallpapers, and PDFs as you like without getting counted twice.',
    optInLabel: 'Add my pillar categories anonymously to 2027 Community Insights',
    optInSub: ' (optional, none of your custom text is ever sent)',
    whatSentLabel: 'What gets sent if checked: ',
    starterPresetSuffix: (count) => ` (+ ${count} starter preset${count === 1 ? '' : 's'}, `,
    themeLabel: 'theme',
    zeroWordsStrong: '0 custom words ever leave your browser.',
    emptyShareHint:
      'Add at least one area or habit to share anonymous 2027 Trends. 0 custom words ever leave your browser.',
    privateFooter: 'Private by default · No accounts required',
    close: 'Close',
    generating: 'Generating...',
    stickmanDone: 'Stickman celebrating your anonymous contribution',
    stickmanInvite: 'Stickman inviting you to optionally join 2027 Trends',
    savedWithTrends: (title) => `Saved ${title}! Added anonymously to 2027 Trends.`,
    savedTrendsBusy: (title) =>
      `Saved ${title}! (2027 Trends was busy, so only your file was downloaded.)`,
    savedOffline: (title) => `Saved ${title}! (Offline, skipped sending anonymous trends.)`,
    savedLocal: (title) => `Saved ${title} to your device!`,
    exportError: 'Could not generate the export file. Please try again.',
    formats: {
      'square-png': {
        title: 'Square PNG',
        subtitle: 'Crisp high-res square for desktop, Instagram, or TikTok',
        buttonLabel: 'Download Square PNG',
      },
      'wallpaper-png': {
        title: 'Phone Wallpaper',
        subtitle: 'Leaves clean top headroom for your lock-screen clock',
        buttonLabel: 'Download Phone Wallpaper',
      },
      'a4-pdf': {
        title: 'Printable A4 PDF',
        subtitle: 'Print-ready poster with monthly 2027 check-in boxes',
        buttonLabel: 'Download Printable A4 PDF',
      },
    },
  },
  insights: {
    loadingText: 'Loading live 2027 community trends...',
    tiredStickmanTitle: 'Tired stickman beside an overheating counter',
    quotaPill: 'Daily counter limit reached',
    offlinePill: 'Insights temporarily offline',
    quotaHeading: 'Too many people mapped 2027 today. Check back after midnight UTC!',
    offlineHeading: 'Community Insights is offline right now',
    quotaBody:
      'Our free community counter hit its daily limit for now. Good news: your 9×9 Mandala Builder and PNG, Wallpaper, and A4 PDF exports still work 100% locally in your browser.',
    offlineBody:
      'We could not reach the live 2027 trends right now. You may be offline or the counter is briefly unavailable. Your Mandala Builder and exports still work 100% locally.',
    buildChartBtn: 'Build My 2027 Chart',
    tryAgain: 'Try Again',
    goalStickmanTitle: 'Stickman planting a 2027 flag on a mountain peak',
    tagBadge: '100% tag-based · zero personal text stored',
    updatedLabel: (time) => `Updated ${time}`,
    headlineCount: (count) =>
      `${count.toLocaleString()} ${count === 1 ? 'person has' : 'people have'} mapped their 2027`,
    headlineSub:
      'Anonymous community trends from visitors who opted in while building their 9×9 Mandala Chart. Custom resolutions stay strictly private on each person’s device.',
    buildYourChart: 'Build Your 2027 Chart',
    refreshing: 'Refreshing...',
    refresh: '↻ Refresh',
    emptyStickmanTitle: 'Friendly stickman waving beside a blank 2027 grid',
    earlyHeading: 'You are early to the 2027 sketchbook!',
    earlyZero:
      '0 charts shared so far, and we never fake numbers. Map your 2027 areas and opt in to become contributor #1.',
    earlySome: (count) =>
      `Only ${count} ${count === 1 ? 'chart' : 'charts'} shared so far. Every bar below is a real live count, never faked. Add your anonymous tags to help shape 2027 trends.`,
    earlyBtn: 'Be Among the First',
    topPillarsHeading: 'Top 2027 Pillars',
    topPillarsSub: 'Click any area to see the most-picked starter habits under it.',
    categoriesCount: (count) => `${count} categories`,
    hideBtn: 'Hide ▴',
    habitsBtn: 'Habits ▾',
    topStarterIn: (label) => `Top starter habits in ${label}`,
    pickedRatio: (picked, total) => `${picked} of ${total} starter chips picked`,
    starterTallies: 'Starter chip tallies',
    noStarterYet:
      'No starter habit chips logged under this pillar yet. Visitors may have written private custom habits, which stay strictly on their device.',
    themesHeading: 'Favorite Paper Styles',
    themesSub: 'Which sketchbook style people picked for 2027.',
    whyPrivateHeading: 'Why these trends stay private',
    whyPrivate1:
      'Only opt-in allowlisted pillar tags, starter habit IDs, and theme choices are tallied.',
    whyPrivate2: 'Anything custom you type stays 100% in your own browser’s localStorage.',
    whyPrivate3: 'Counts refresh every 60 seconds so the free counter stays fast for everyone.',
    openBuilderBtn: 'Open 9×9 Mandala Builder →',
  },
  canvas: {
    chartTitle: (year) => `${year} Mandala Chart`,
    monthlyCheckins: '2027 MONTHLY CHECK-INS:',
    footerLeft: (year) => `${year} Mandala Chart · 9×9 Open Window 64`,
    footerRight: (totalHabits) => `${totalHabits}/64 habits mapped`,
    months: ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'],
  },
  themes: {
    notebook: { name: 'Notebook Cream', tagline: 'Warm Japanese Sunrise stationery' },
    graph: { name: 'Graph Paper', tagline: 'Blue ballpoint on grid pad' },
    chalkboard: { name: 'Chalkboard', tagline: 'Matte slate & warm chalk' },
    zine: { name: 'Newspaper Zine', tagline: 'Crisp ink-saver B&W print' },
  },
  categories: {
    sleep: { label: 'Better Sleep', shortLabel: 'Sleep' },
    body: { label: 'Better Body & Fitness', shortLabel: 'Fitness' },
    nutrition: { label: 'Eat & Drink Better', shortLabel: 'Nutrition' },
    finances: { label: 'Finances & Saving', shortLabel: 'Finances' },
    study_career: { label: 'Study & Career', shortLabel: 'Career' },
    mindset: { label: 'Mindset & Calm', shortLabel: 'Mindset' },
    relationships: { label: 'Relationships & Social', shortLabel: 'People' },
    hobbies: { label: 'Hobbies & Creativity', shortLabel: 'Hobbies' },
    digital_detox: { label: 'Less Screen Time', shortLabel: 'Unplug' },
    habits_luck: { label: 'Daily Habits & Luck', shortLabel: 'Luck' },
    travel_adventure: { label: 'Explore & Travel', shortLabel: 'Explore' },
    other: { label: 'Something Else', shortLabel: 'Other' },
  },
  presets: {
    sleep_in_bed_11pm: 'In bed by 11pm',
    sleep_no_phone_bed: 'No phone in bed',
    sleep_8_hours: 'Get 8 hours of sleep',
    sleep_wake_same_time: 'Wake up same time daily',
    sleep_no_caffeine_2pm: 'No caffeine after 2pm',
    sleep_wind_down: '15-min wind-down routine',
    sleep_morning_sun: 'Morning sunlight within 30m',
    body_10k_steps: 'Walk 10,000 steps',
    body_workout_3x: 'Work out 3x a week',
    body_stretch_daily: 'Stretch for 10 min daily',
    body_run_5k: 'Train for a 5K run',
    body_strength_training: 'Lift weights 2x a week',
    body_posture_check: 'Fix desk posture daily',
    body_take_stairs: 'Take the stairs instead',
    nutrition_water_2l: 'Drink 2L water daily',
    nutrition_cook_home: 'Cook at home 5x a week',
    nutrition_veggies_daily: 'Eat veggies every meal',
    nutrition_cut_sugar: 'Cut back on sugary drinks',
    nutrition_meal_prep: 'Sunday meal prep',
    nutrition_protein_breakfast: 'High-protein breakfast',
    nutrition_less_takeout: 'Max 1 takeout per week',
    finances_track_spending: 'Track spending weekly',
    finances_emergency_fund: 'Build emergency fund',
    finances_auto_save: 'Auto-save 20% of income',
    finances_no_impulse: '48-hour rule on purchases',
    finances_cancel_subs: 'Audit & cut unused subs',
    finances_invest_monthly: 'Invest monthly on autopilot',
    finances_pack_lunch: 'Pack lunch for work/school',
    study_deep_work: '90-min deep work daily',
    study_read_12_books: 'Read 12 books in 2027',
    study_ship_project: 'Ship 1 side project',
    study_learn_skill: 'Practice a new skill 30m/day',
    study_update_portfolio: 'Update resume & portfolio',
    study_no_procrastinate: 'Start hardest task first',
    study_network_monthly: 'Coffee chat 1x a month',
    mindset_journal_daily: 'Journal 5 min daily',
    mindset_meditate: 'Meditate 10 min',
    mindset_gratitude: 'Write 3 gratitudes',
    mindset_walk_outside: 'Daily walk without earbuds',
    mindset_say_no: 'Practice saying no kindly',
    mindset_weekly_review: 'Sunday weekly reset',
    mindset_breathe_pause: '3 deep breaths when stressed',
    rel_call_family: 'Call family every week',
    rel_text_friend: 'Check in on 1 friend weekly',
    rel_host_dinner: 'Host a hangout monthly',
    rel_active_listen: 'Put phone away when talking',
    rel_remember_birthdays: 'Never miss a birthday',
    rel_meet_new_people: 'Join 1 local club or group',
    rel_send_thank_you: 'Write genuine thank-you notes',
    hobbies_draw_sketch: 'Sketch or doodle weekly',
    hobbies_play_music: 'Practice an instrument',
    hobbies_write_weekly: 'Write 1 page a week',
    hobbies_photo_walk: 'Take photos on walks',
    hobbies_bake_cook: 'Try 1 new recipe a month',
    hobbies_make_no_perfection: 'Create badly without judging',
    hobbies_learn_language: '15 min language practice',
    detox_no_scroll_morning: 'No scrolling first hour awake',
    detox_app_timers: '30-min social media cap',
    detox_grayscale_phone: 'Grayscale mode at night',
    detox_charge_outside: 'Charge phone outside bedroom',
    detox_clean_inbox: 'Unsubscribe from junk emails',
    detox_offline_sunday: 'Half-day offline on Sundays',
    detox_notifications_off: 'Mute non-human notifications',
    luck_pick_up_trash: 'Pick up stray litter (Ohtani!)',
    luck_make_bed: 'Make bed every morning',
    luck_tidy_desk: 'Clear desk before sleeping',
    luck_be_on_time: 'Arrive 5 minutes early',
    luck_greet_warmly: 'Greet everyone warmly',
    luck_read_instructions: 'Take care of my tools',
    luck_keep_promises: 'Keep small promises to self',
    travel_new_city: 'Visit 1 new place in 2027',
    travel_day_trips: 'Monthly local day trip',
    travel_hike_trail: 'Hike 6 new nature trails',
    travel_try_cafes: 'Explore new neighborhood spots',
    travel_solo_outing: 'Take myself on a solo date',
    travel_museum_park: 'Visit a museum or park monthly',
    travel_pack_light: 'Travel carry-on only',
    other_tiny_step: 'Do 5 min even on hard days',
    other_monthly_checkin: 'Monthly chart check-in',
    other_declutter_home: 'Donate 1 bag of clutter',
    other_volunteer: 'Volunteer once a quarter',
    other_fix_one_thing: 'Fix 1 annoying thing/month',
    other_celebrate_wins: 'Celebrate small wins',
  },
  exampleCustom: {
    'Keep bedroom cool & dark': 'Keep bedroom cool & dark',
    'Join Saturday park run': 'Join Saturday park run',
    'Try 1 new soup recipe/month': 'Try 1 new soup recipe/month',
    'Share notes in public': 'Share notes in public',
    'Clean shoes on Sundays': 'Clean shoes on Sundays',
    'Smile first in elevators': 'Smile first in elevators',
  },
  exampleSubtitle: 'Year of Steady Steps',
};
