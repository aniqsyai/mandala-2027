import {
  CATEGORY_BY_ID,
  PRESET_LABEL_BY_ID,
  VALID_CATEGORY_IDS,
  VALID_PRESET_IDS,
  VALID_THEME_IDS,
} from './catalog';
import type {
  CategoryId,
  ContributePayload,
  EightHabits,
  EightPillars,
  HabitCell,
  MandalaChartState,
  PillarBlock,
  ThemeId,
} from './types';

export const STORAGE_KEY = 'mandala2027:v1';
export const RECEIPT_KEY = 'mandala2027:receipt:v1';

function createEmptyHabits(): EightHabits {
  return [
    { text: '', presetId: null },
    { text: '', presetId: null },
    { text: '', presetId: null },
    { text: '', presetId: null },
    { text: '', presetId: null },
    { text: '', presetId: null },
    { text: '', presetId: null },
    { text: '', presetId: null },
  ];
}

function createEmptyPillar(): PillarBlock {
  return {
    title: '',
    categoryId: 'other',
    habits: createEmptyHabits(),
  };
}

export function createEmptyChart(theme: ThemeId = 'notebook'): MandalaChartState {
  const safeTheme: ThemeId = VALID_THEME_IDS.has(theme) ? theme : 'notebook';
  return {
    version: 1,
    yearLabel: '2027',
    subtitle: '',
    theme: safeTheme,
    pillars: [
      createEmptyPillar(),
      createEmptyPillar(),
      createEmptyPillar(),
      createEmptyPillar(),
      createEmptyPillar(),
      createEmptyPillar(),
      createEmptyPillar(),
      createEmptyPillar(),
    ],
  };
}

function replacePillar(
  pillars: EightPillars,
  pillarIndex: number,
  nextPillar: PillarBlock
): EightPillars {
  const copy = [...pillars] as EightPillars;
  copy[pillarIndex] = nextPillar;
  return copy;
}

function replaceHabit(
  habits: EightHabits,
  habitIndex: number,
  nextHabit: HabitCell
): EightHabits {
  const copy = [...habits] as EightHabits;
  copy[habitIndex] = nextHabit;
  return copy;
}

export function syncPillarTitle(
  state: MandalaChartState,
  pillarIndex: number,
  title: string
): MandalaChartState {
  if (pillarIndex < 0 || pillarIndex >= 8) {
    return state;
  }
  const current = state.pillars[pillarIndex];
  if (current.title === title) {
    return state;
  }
  return {
    ...state,
    pillars: replacePillar(state.pillars, pillarIndex, {
      ...current,
      title,
    }),
  };
}

export function setPillarCategory(
  state: MandalaChartState,
  pillarIndex: number,
  categoryId: CategoryId,
  fillTitleIfEmpty = false
): MandalaChartState {
  if (pillarIndex < 0 || pillarIndex >= 8 || !VALID_CATEGORY_IDS.has(categoryId)) {
    return state;
  }
  const current = state.pillars[pillarIndex];
  let nextTitle = current.title;
  if (fillTitleIfEmpty && current.title.trim() === '' && categoryId !== 'other') {
    const spec = CATEGORY_BY_ID.get(categoryId);
    if (spec) {
      nextTitle = spec.label;
    }
  }
  if (current.categoryId === categoryId && current.title === nextTitle) {
    return state;
  }
  return {
    ...state,
    pillars: replacePillar(state.pillars, pillarIndex, {
      ...current,
      categoryId,
      title: nextTitle,
    }),
  };
}

export function setHabitText(
  state: MandalaChartState,
  pillarIndex: number,
  habitIndex: number,
  text: string
): MandalaChartState {
  if (pillarIndex < 0 || pillarIndex >= 8 || habitIndex < 0 || habitIndex >= 8) {
    return state;
  }
  const pillar = state.pillars[pillarIndex];
  const currentCell = pillar.habits[habitIndex];

  let nextPresetId: string | null = currentCell.presetId;
  if (nextPresetId !== null) {
    const expectedLabel = PRESET_LABEL_BY_ID.get(nextPresetId);
    if (!expectedLabel || text.trim() !== expectedLabel) {
      nextPresetId = null;
    }
  }

  if (currentCell.text === text && currentCell.presetId === nextPresetId) {
    return state;
  }

  return {
    ...state,
    pillars: replacePillar(state.pillars, pillarIndex, {
      ...pillar,
      habits: replaceHabit(pillar.habits, habitIndex, {
        text,
        presetId: nextPresetId,
      }),
    }),
  };
}

export function applyStarterPreset(
  state: MandalaChartState,
  pillarIndex: number,
  presetId: string,
  labelOverride?: string
): MandalaChartState {
  if (pillarIndex < 0 || pillarIndex >= 8) {
    return state;
  }
  const presetLabel = labelOverride?.trim() || PRESET_LABEL_BY_ID.get(presetId);
  if (!presetLabel) {
    return state;
  }

  const pillar = state.pillars[pillarIndex];
  const emptyIndex = pillar.habits.findIndex((h) => h.text.trim() === '');
  if (emptyIndex === -1) {
    return state;
  }

  return {
    ...state,
    pillars: replacePillar(state.pillars, pillarIndex, {
      ...pillar,
      habits: replaceHabit(pillar.habits, emptyIndex, {
        text: presetLabel,
        presetId,
      }),
    }),
  };
}

export function countBlockFilled(block: PillarBlock): number {
  let count = 0;
  for (const habit of block.habits) {
    if (habit.text.trim().length > 0) {
      count += 1;
    }
  }
  return count;
}

export function countTotalHabits(state: MandalaChartState): number {
  let total = 0;
  for (const pillar of state.pillars) {
    total += countBlockFilled(pillar);
  }
  return total;
}

export function buildAnonymousPayload(
  state: MandalaChartState,
  extraPresetLabels?: Readonly<Record<string, string>>
): ContributePayload | null {
  const pillarSet = new Set<CategoryId>();
  const presetSet = new Set<string>();

  for (const block of state.pillars) {
    const hasActiveContent =
      block.title.trim().length > 0 ||
      block.categoryId !== 'other' ||
      countBlockFilled(block) > 0;

    if (hasActiveContent && VALID_CATEGORY_IDS.has(block.categoryId)) {
      pillarSet.add(block.categoryId);
    }

    for (const habit of block.habits) {
      if (habit.presetId && VALID_PRESET_IDS.has(habit.presetId)) {
        const expectedLabel = PRESET_LABEL_BY_ID.get(habit.presetId);
        const extraLabel = extraPresetLabels?.[habit.presetId];
        const trimmed = habit.text.trim();
        // Defense in depth: only count preset if text still matches its EN or localized preset label
        if (
          (expectedLabel && trimmed === expectedLabel) ||
          (extraLabel && trimmed === extraLabel)
        ) {
          presetSet.add(habit.presetId);
        }
      }
    }
  }

  if (pillarSet.size === 0) {
    return null;
  }

  const safeTheme: ThemeId = VALID_THEME_IDS.has(state.theme)
    ? state.theme
    : 'notebook';

  return {
    pillars: Array.from(pillarSet).slice(0, 8),
    presets: Array.from(presetSet).slice(0, 64),
    theme: safeTheme,
  };
}

function sanitizeLoadedChart(raw: unknown): MandalaChartState {
  if (!raw || typeof raw !== 'object') {
    return createEmptyChart();
  }
  const obj = raw as Record<string, unknown>;
  if (obj.version !== 1 || !Array.isArray(obj.pillars)) {
    return createEmptyChart();
  }

  const theme: ThemeId =
    typeof obj.theme === 'string' && VALID_THEME_IDS.has(obj.theme)
      ? (obj.theme as ThemeId)
      : 'notebook';

  const yearLabel =
    typeof obj.yearLabel === 'string' && obj.yearLabel.trim().length > 0
      ? obj.yearLabel
      : '2027';

  const subtitle = typeof obj.subtitle === 'string' ? obj.subtitle : '';

  const pillars: PillarBlock[] = [];
  for (let i = 0; i < 8; i++) {
    const rawPillar = obj.pillars[i];
    if (!rawPillar || typeof rawPillar !== 'object') {
      pillars.push(createEmptyPillar());
      continue;
    }
    const pObj = rawPillar as Record<string, unknown>;
    const title = typeof pObj.title === 'string' ? pObj.title : '';
    const categoryId: CategoryId =
      typeof pObj.categoryId === 'string' && VALID_CATEGORY_IDS.has(pObj.categoryId)
        ? (pObj.categoryId as CategoryId)
        : 'other';

    const rawHabits = Array.isArray(pObj.habits) ? pObj.habits : [];
    const habits: HabitCell[] = [];
    for (let j = 0; j < 8; j++) {
      const rawHabit = rawHabits[j];
      if (!rawHabit || typeof rawHabit !== 'object') {
        habits.push({ text: '', presetId: null });
        continue;
      }
      const hObj = rawHabit as Record<string, unknown>;
      const text = typeof hObj.text === 'string' ? hObj.text : '';
      let presetId: string | null = null;
      if (typeof hObj.presetId === 'string' && VALID_PRESET_IDS.has(hObj.presetId)) {
        const expectedLabel = PRESET_LABEL_BY_ID.get(hObj.presetId);
        if (expectedLabel && text.trim() === expectedLabel) {
          presetId = hObj.presetId;
        }
      }
      habits.push({ text, presetId });
    }

    pillars.push({
      title,
      categoryId,
      habits: habits as EightHabits,
    });
  }

  return {
    version: 1,
    yearLabel,
    subtitle,
    theme,
    pillars: pillars as EightPillars,
  };
}

interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function getLocalStorage(): StorageLike | null {
  try {
    const candidate = (globalThis as { localStorage?: StorageLike }).localStorage;
    if (
      candidate &&
      typeof candidate.getItem === 'function' &&
      typeof candidate.setItem === 'function' &&
      typeof candidate.removeItem === 'function'
    ) {
      return candidate;
    }
    return null;
  } catch {
    return null;
  }
}

export function loadChartFromStorage(): MandalaChartState {
  try {
    const storage = getLocalStorage();
    if (!storage) {
      return createEmptyChart();
    }
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) {
      return createEmptyChart();
    }
    const parsed: unknown = JSON.parse(raw);
    return sanitizeLoadedChart(parsed);
  } catch {
    return createEmptyChart();
  }
}

export function saveChartToStorage(state: MandalaChartState): void {
  try {
    const storage = getLocalStorage();
    if (!storage) {
      return;
    }
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

export function hasContributedReceipt(): boolean {
  try {
    const storage = getLocalStorage();
    if (!storage) {
      return false;
    }
    return storage.getItem(RECEIPT_KEY) !== null;
  } catch {
    return false;
  }
}

export function markContributedReceipt(): void {
  try {
    const storage = getLocalStorage();
    if (!storage) {
      return;
    }
    storage.setItem(RECEIPT_KEY, new Date().toISOString());
  } catch {
    // Ignore storage errors
  }
}

export function clearContributedReceipt(): void {
  try {
    const storage = getLocalStorage();
    if (!storage) {
      return;
    }
    storage.removeItem(RECEIPT_KEY);
  } catch {
    // Ignore storage errors
  }
}
