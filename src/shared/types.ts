export type CategoryId =
  | 'sleep'
  | 'body'
  | 'nutrition'
  | 'finances'
  | 'study_career'
  | 'mindset'
  | 'relationships'
  | 'hobbies'
  | 'digital_detox'
  | 'habits_luck'
  | 'travel_adventure'
  | 'other';

export type ThemeId = 'notebook' | 'graph' | 'chalkboard' | 'zine';

export type ExportFormat = 'square-png' | 'wallpaper-png' | 'a4-pdf';

export interface HabitCell {
  text: string;
  presetId: string | null;
}

export type EightHabits = [
  HabitCell,
  HabitCell,
  HabitCell,
  HabitCell,
  HabitCell,
  HabitCell,
  HabitCell,
  HabitCell,
];

export interface PillarBlock {
  title: string;
  categoryId: CategoryId;
  habits: EightHabits;
}

export type EightPillars = [
  PillarBlock,
  PillarBlock,
  PillarBlock,
  PillarBlock,
  PillarBlock,
  PillarBlock,
  PillarBlock,
  PillarBlock,
];

export interface MandalaChartState {
  version: 1;
  yearLabel: string;
  subtitle: string;
  theme: ThemeId;
  pillars: EightPillars;
}

export interface ContributePayload {
  pillars: CategoryId[];
  presets: string[];
  theme: ThemeId;
}

export interface InsightsResponse {
  totalCharts: number;
  pillars: Record<CategoryId, number>;
  presets: Record<string, number>;
  themes: Record<ThemeId, number>;
  updatedAt: string;
}

export interface PresetSpec {
  id: string;
  label: string;
}

export interface PillarCategorySpec {
  id: CategoryId;
  label: string;
  shortLabel: string;
  presets: ReadonlyArray<PresetSpec>;
}

export interface ThemeSpec {
  id: ThemeId;
  name: string;
  tagline: string;
  paperClass: 'paper-notebook' | 'paper-graph' | 'paper-chalkboard' | 'paper-zine';
  isDark: boolean;
  paperBg: string;
  cardBg: string;
  ink: string;
  inkMuted: string;
  border: string;
  dashedBorder: string;
  accent: string;
  gold: string;
  sage: string;
  centerBg: string;
  centerCellBg: string;
  blockTints: readonly [string, string, string, string, string, string, string, string];
}
