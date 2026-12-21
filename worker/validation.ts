import {
  VALID_CATEGORY_IDS,
  VALID_PRESET_IDS,
  VALID_THEME_IDS,
} from '../src/shared/catalog';
import type { CategoryId, ContributePayload, ThemeId } from '../src/shared/types';

export type ValidationResult =
  | { ok: true; data: ContributePayload }
  | { ok: false; error: string };

const MAX_PILLARS = 8;
const MAX_PRESETS = 64;

export function validateContributePayload(input: unknown): ValidationResult {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { ok: false, error: 'Payload must be a JSON object.' };
  }

  const record = input as Record<string, unknown>;

  if (!Array.isArray(record.pillars)) {
    return { ok: false, error: 'pillars must be an array.' };
  }
  if (record.pillars.length === 0) {
    return { ok: false, error: 'pillars must contain at least 1 category.' };
  }
  if (record.pillars.length > MAX_PILLARS) {
    return { ok: false, error: `pillars cannot contain more than ${MAX_PILLARS} items.` };
  }

  const seenPillars = new Set<CategoryId>();
  const pillars: CategoryId[] = [];
  for (const item of record.pillars) {
    if (typeof item !== 'string' || !VALID_CATEGORY_IDS.has(item)) {
      return { ok: false, error: 'pillars contains an invalid category ID.' };
    }
    const categoryId = item as CategoryId;
    if (!seenPillars.has(categoryId)) {
      seenPillars.add(categoryId);
      pillars.push(categoryId);
    }
  }

  if (!Array.isArray(record.presets)) {
    return { ok: false, error: 'presets must be an array.' };
  }
  if (record.presets.length > MAX_PRESETS) {
    return { ok: false, error: `presets cannot contain more than ${MAX_PRESETS} items.` };
  }

  const seenPresets = new Set<string>();
  const presets: string[] = [];
  for (const item of record.presets) {
    if (typeof item !== 'string' || !VALID_PRESET_IDS.has(item)) {
      return { ok: false, error: 'presets contains an invalid preset ID.' };
    }
    if (!seenPresets.has(item)) {
      seenPresets.add(item);
      presets.push(item);
    }
  }

  if (typeof record.theme !== 'string' || !VALID_THEME_IDS.has(record.theme)) {
    return { ok: false, error: 'theme must be a valid theme ID.' };
  }

  return {
    ok: true,
    data: {
      pillars,
      presets,
      theme: record.theme as ThemeId,
    },
  };
}
