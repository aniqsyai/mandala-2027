import {
  PILLAR_CATEGORIES,
  VALID_CATEGORY_IDS,
  VALID_PRESET_IDS,
  VALID_THEME_IDS,
} from '../src/shared/catalog';
import type {
  CategoryId,
  ContributePayload,
  InsightsResponse,
  ThemeId,
} from '../src/shared/types';

export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
}

export interface WorkerEnv {
  DB: D1DatabaseLike;
}

const SAFE_KEY_RE = /^[a-z0-9_]+$/;
const MAX_PATHS_PER_JSON_SET = 20;
const THEME_IDS: readonly ThemeId[] = ['notebook', 'graph', 'chalkboard', 'zine'];

function assertSafeAllowlistedKey(
  value: string,
  allowlist: ReadonlySet<string>,
  kind: string
): void {
  if (!allowlist.has(value) || !SAFE_KEY_RE.test(value)) {
    throw new Error(`Invalid ${kind} key rejected before SQL generation.`);
  }
}

export function buildAtomicIncrementQuery(payload: ContributePayload): {
  sql: string;
  params: unknown[];
} {
  if (!Array.isArray(payload.pillars) || payload.pillars.length === 0 || payload.pillars.length > 8) {
    throw new Error('ContributePayload must contain 1-8 pillars.');
  }
  if (!Array.isArray(payload.presets) || payload.presets.length > 64) {
    throw new Error('ContributePayload presets must contain 0-64 items.');
  }

  assertSafeAllowlistedKey(payload.theme, VALID_THEME_IDS, 'theme');

  const uniquePillars: CategoryId[] = [];
  const seenPillars = new Set<string>();
  for (const pillar of payload.pillars) {
    assertSafeAllowlistedKey(pillar, VALID_CATEGORY_IDS, 'pillar');
    if (!seenPillars.has(pillar)) {
      seenPillars.add(pillar);
      uniquePillars.push(pillar);
    }
  }

  const uniquePresets: string[] = [];
  const seenPresets = new Set<string>();
  for (const preset of payload.presets) {
    assertSafeAllowlistedKey(preset, VALID_PRESET_IDS, 'preset');
    if (!seenPresets.has(preset)) {
      seenPresets.add(preset);
      uniquePresets.push(preset);
    }
  }

  const paths: string[] = [
    '$.meta.total_charts',
    ...uniquePillars.map((id) => `$.pillars.${id}`),
    ...uniquePresets.map((id) => `$.presets.${id}`),
    `$.themes.${payload.theme}`,
  ];

  // Ensure top-level JSON objects exist before nested json_set updates,
  // and chunk nested json_set calls to stay well under SQLite's function argument limit.
  let expr =
    "json_insert(payload, '$.meta', json('{}'), '$.pillars', json('{}'), '$.presets', json('{}'), '$.themes', json('{}'))";

  for (let start = 0; start < paths.length; start += MAX_PATHS_PER_JSON_SET) {
    const end = Math.min(start + MAX_PATHS_PER_JSON_SET, paths.length);
    const assignments: string[] = [];
    for (let i = start; i < end; i++) {
      const paramIndex = i + 1;
      assignments.push(`?${paramIndex}, COALESCE(json_extract(payload, ?${paramIndex}), 0) + 1`);
    }
    expr = `json_set(${expr}, ${assignments.join(', ')})`;
  }

  return {
    sql: `UPDATE insight_snapshot SET payload = ${expr} WHERE id = 1`,
    params: paths,
  };
}

function toSafeCount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return 0;
  }
  return Math.floor(value);
}

function asRecord(value: unknown): Record<string, unknown> {
  if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

export function parseSnapshot(rawJson: string, updatedAt?: string): InsightsResponse {
  let parsed: Record<string, unknown> = {};
  if (typeof rawJson === 'string' && rawJson.trim().length > 0) {
    try {
      parsed = asRecord(JSON.parse(rawJson));
    } catch {
      parsed = {};
    }
  }

  const meta = asRecord(parsed.meta);
  const rawPillars = asRecord(parsed.pillars);
  const rawPresets = asRecord(parsed.presets);
  const rawThemes = asRecord(parsed.themes);

  const pillars = {} as Record<CategoryId, number>;
  for (const category of PILLAR_CATEGORIES) {
    pillars[category.id] = toSafeCount(rawPillars[category.id]);
  }

  const themes = {} as Record<ThemeId, number>;
  for (const themeId of THEME_IDS) {
    themes[themeId] = toSafeCount(rawThemes[themeId]);
  }

  const presets: Record<string, number> = {};
  for (const [presetId, rawCount] of Object.entries(rawPresets)) {
    if (VALID_PRESET_IDS.has(presetId)) {
      const count = toSafeCount(rawCount);
      if (count > 0) {
        presets[presetId] = count;
      }
    }
  }

  return {
    totalCharts: toSafeCount(meta.total_charts),
    pillars,
    presets,
    themes,
    updatedAt: updatedAt ?? new Date().toISOString(),
  };
}

export async function recordContribution(
  db: D1DatabaseLike,
  payload: ContributePayload
): Promise<void> {
  const { sql, params } = buildAtomicIncrementQuery(payload);
  await db.prepare(sql).bind(...params).run();
}

export async function fetchInsightsSnapshot(db: D1DatabaseLike): Promise<InsightsResponse> {
  const row = await db
    .prepare('SELECT payload FROM insight_snapshot WHERE id = 1')
    .first<{ payload?: unknown }>();
  const raw = typeof row?.payload === 'string' ? row.payload : '{}';
  return parseSnapshot(raw);
}
