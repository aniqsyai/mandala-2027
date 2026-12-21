import { beforeEach, describe, expect, it } from 'vitest';
import {
  EXAMPLE_CHART_2027,
  PILLAR_CATEGORIES,
  PRESET_TO_CATEGORY,
  VALID_CATEGORY_IDS,
  VALID_PRESET_IDS,
  VALID_THEME_IDS,
} from '../src/shared/catalog';
import { THEMES } from '../src/shared/themes';
import {
  RECEIPT_KEY,
  STORAGE_KEY,
  applyStarterPreset,
  buildAnonymousPayload,
  clearContributedReceipt,
  countBlockFilled,
  countTotalHabits,
  createEmptyChart,
  hasContributedReceipt,
  loadChartFromStorage,
  markContributedReceipt,
  saveChartToStorage,
  setHabitText,
  setPillarCategory,
  syncPillarTitle,
} from '../src/shared/chartState';
import type { CategoryId, ThemeId } from '../src/shared/types';

describe('shared catalog & themes', () => {
  it('defines all 12 pillar categories with >= 6 unique presets each', () => {
    expect(PILLAR_CATEGORIES).toHaveLength(12);

    const expectedCategories: CategoryId[] = [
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
    ];

    const actualIds = PILLAR_CATEGORIES.map((c) => c.id);
    expect(actualIds).toEqual(expectedCategories);

    const seenPresetIds = new Set<string>();
    for (const category of PILLAR_CATEGORIES) {
      expect(category.label.trim().length).toBeGreaterThan(0);
      expect(category.shortLabel.trim().length).toBeGreaterThan(0);
      expect(category.presets.length).toBeGreaterThanOrEqual(6);
      expect(VALID_CATEGORY_IDS.has(category.id)).toBe(true);

      for (const preset of category.presets) {
        expect(seenPresetIds.has(preset.id)).toBe(false);
        seenPresetIds.add(preset.id);
        expect(VALID_PRESET_IDS.has(preset.id)).toBe(true);
        expect(PRESET_TO_CATEGORY.get(preset.id)).toBe(category.id);
        // Safe identifier for SQLite JSON path construction
        expect(preset.id).toMatch(/^[a-z0-9_]+$/);
      }
    }

    expect(VALID_PRESET_IDS.size).toBe(seenPresetIds.size);
  });

  it('defines all 4 visual themes with 8 block tints and matching paper classes', () => {
    const themeIds: ThemeId[] = ['notebook', 'graph', 'chalkboard', 'zine'];
    expect(VALID_THEME_IDS.size).toBe(4);

    for (const id of themeIds) {
      expect(VALID_THEME_IDS.has(id)).toBe(true);
      const spec = THEMES[id];
      expect(spec.id).toBe(id);
      expect(spec.paperClass).toBe(`paper-${id}`);
      expect(spec.blockTints).toHaveLength(8);
    }

    expect(THEMES.notebook.paperBg).toBe('#FAF7F0');
    expect(THEMES.notebook.ink).toBe('#1F2421');
    expect(THEMES.notebook.accent).toBe('#E05A36');
    expect(THEMES.notebook.gold).toBe('#E9B44C');
    expect(THEMES.notebook.sage).toBe('#2A7B6F');
  });

  it('provides a valid EXAMPLE_CHART_2027 with all 8 pillars populated', () => {
    expect(EXAMPLE_CHART_2027.version).toBe(1);
    expect(EXAMPLE_CHART_2027.yearLabel).toBe('2027');
    expect(EXAMPLE_CHART_2027.pillars).toHaveLength(8);

    for (const pillar of EXAMPLE_CHART_2027.pillars) {
      expect(pillar.title.trim().length).toBeGreaterThan(0);
      expect(VALID_CATEGORY_IDS.has(pillar.categoryId)).toBe(true);
      expect(pillar.habits).toHaveLength(8);
      expect(countBlockFilled(pillar)).toBeGreaterThan(0);
      for (const habit of pillar.habits) {
        if (habit.presetId !== null) {
          expect(VALID_PRESET_IDS.has(habit.presetId)).toBe(true);
        }
      }
    }
  });
});

describe('chartState mutations & immutability', () => {
  it('syncPillarTitle updates the exact pillar without mutating input', () => {
    const original = createEmptyChart();
    const updated = syncPillarTitle(original, 2, 'Run a Half Marathon');

    expect(updated).not.toBe(original);
    expect(updated.pillars[2].title).toBe('Run a Half Marathon');
    expect(original.pillars[2].title).toBe('');
    expect(updated.pillars[0]).toBe(original.pillars[0]);
  });

  it('setPillarCategory updates categoryId and optionally fills empty title', () => {
    const empty = createEmptyChart();
    const withFill = setPillarCategory(empty, 0, 'sleep', true);
    expect(withFill.pillars[0].categoryId).toBe('sleep');
    expect(withFill.pillars[0].title).toBe('Better Sleep');

    // Should NOT overwrite an existing custom title
    const customTitled = syncPillarTitle(empty, 1, 'Ironman Prep');
    const keepCustom = setPillarCategory(customTitled, 1, 'body', true);
    expect(keepCustom.pillars[1].categoryId).toBe('body');
    expect(keepCustom.pillars[1].title).toBe('Ironman Prep');
  });

  it('applyStarterPreset fills first empty slot and setHabitText detaches presetId on custom edit', () => {
    const sleepCategory = PILLAR_CATEGORIES.find((c) => c.id === 'sleep')!;
    const presetA = sleepCategory.presets[0];
    const presetB = sleepCategory.presets[1];

    let state = createEmptyChart();
    state = applyStarterPreset(state, 0, presetA.id);
    expect(state.pillars[0].habits[0]).toEqual({
      text: presetA.label,
      presetId: presetA.id,
    });

    state = applyStarterPreset(state, 0, presetB.id);
    expect(state.pillars[0].habits[1]).toEqual({
      text: presetB.label,
      presetId: presetB.id,
    });
    expect(countBlockFilled(state.pillars[0])).toBe(2);
    expect(countTotalHabits(state)).toBe(2);

    // Review Focus #1: Editing a preset habit into custom text must detach presetId
    const edited = setHabitText(state, 0, 0, 'Read paperback for 20 min in bed');
    expect(edited.pillars[0].habits[0]).toEqual({
      text: 'Read paperback for 20 min in bed',
      presetId: null,
    });
    // Second slot still retains its untouched presetId
    expect(edited.pillars[0].habits[1].presetId).toBe(presetB.id);

    // Filling all 8 slots: further applyStarterPreset returns state unchanged
    let full = edited;
    for (let i = 0; i < 6; i++) {
      full = applyStarterPreset(full, 0, presetA.id);
    }
    expect(countBlockFilled(full.pillars[0])).toBe(8);
    const unchanged = applyStarterPreset(full, 0, presetB.id);
    expect(unchanged).toBe(full);
  });
});

describe('buildAnonymousPayload privacy guarantees (Review Focus #1)', () => {
  it('returns null for an untouched empty chart', () => {
    const empty = createEmptyChart();
    expect(buildAnonymousPayload(empty)).toBeNull();
  });

  it('returns strictly allowlisted IDs and ZERO custom user-typed strings', () => {
    const sleepPreset = PILLAR_CATEGORIES.find((c) => c.id === 'sleep')!.presets[0];
    const bodyPreset = PILLAR_CATEGORIES.find((c) => c.id === 'body')!.presets[0];

    let state = createEmptyChart('graph');
    state = { ...state, subtitle: 'Secret Personal Year Motto 999' };
    state = setPillarCategory(state, 0, 'sleep');
    state = syncPillarTitle(state, 0, 'My Private Sleep Pillar Title');
    state = applyStarterPreset(state, 0, sleepPreset.id);
    // Edit slot 0 so its presetId detaches
    state = setHabitText(state, 0, 0, 'My Secret Night Routine XYZ');
    // Keep slot 1 as an untouched preset
    state = applyStarterPreset(state, 0, sleepPreset.id);

    // Duplicate category on pillar 1 + untouched preset
    state = setPillarCategory(state, 1, 'sleep');
    state = syncPillarTitle(state, 1, 'Another Private Nap Goal');
    state = setPillarCategory(state, 2, 'body');
    state = syncPillarTitle(state, 2, 'Secret Gym Routine');
    state = applyStarterPreset(state, 2, bodyPreset.id);

    const payload = buildAnonymousPayload(state);
    expect(payload).not.toBeNull();
    expect(payload).toEqual({
      pillars: ['sleep', 'body'],
      presets: [sleepPreset.id, bodyPreset.id],
      theme: 'graph',
    });

    const serialized = JSON.stringify(payload);
    expect(serialized).not.toContain('Secret Personal Year Motto 999');
    expect(serialized).not.toContain('My Private Sleep Pillar Title');
    expect(serialized).not.toContain('My Secret Night Routine XYZ');
    expect(serialized).not.toContain('Another Private Nap Goal');
    expect(serialized).not.toContain('Secret Gym Routine');

    for (const p of payload!.pillars) {
      expect(VALID_CATEGORY_IDS.has(p)).toBe(true);
    }
    for (const pr of payload!.presets) {
      expect(VALID_PRESET_IDS.has(pr)).toBe(true);
    }
    expect(VALID_THEME_IDS.has(payload!.theme)).toBe(true);
  });
});

describe('localStorage persistence & corrupt recovery (Review Focus #3)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('recovers cleanly to an empty chart when localStorage has truncated/invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, '{broken json');
    const loaded = loadChartFromStorage();
    expect(loaded).toEqual(createEmptyChart());
  });

  it('recovers cleanly when localStorage has wrong schema shape', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 99, bogus: true }));
    const loaded = loadChartFromStorage();
    expect(loaded).toEqual(createEmptyChart());
  });

  it('round-trips a saved chart cleanly through localStorage', () => {
    const preset = PILLAR_CATEGORIES.find((c) => c.id === 'finances')!.presets[0];
    let chart = createEmptyChart('chalkboard');
    chart = setPillarCategory(chart, 3, 'finances', true);
    chart = applyStarterPreset(chart, 3, preset.id);

    saveChartToStorage(chart);
    const loaded = loadChartFromStorage();
    expect(loaded).toEqual(chart);
  });

  it('tracks contribution receipt via localStorage', () => {
    expect(hasContributedReceipt()).toBe(false);
    markContributedReceipt();
    expect(hasContributedReceipt()).toBe(true);
    expect(localStorage.getItem(RECEIPT_KEY)).not.toBeNull();
    clearContributedReceipt();
    expect(hasContributedReceipt()).toBe(false);
  });
});
