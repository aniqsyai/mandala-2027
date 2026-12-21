import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PILLAR_CATEGORIES } from '../src/shared/catalog';
import type { ContributePayload, InsightsResponse, ThemeId } from '../src/shared/types';
import { validateContributePayload } from '../worker/validation';
import {
  buildAtomicIncrementQuery,
  parseSnapshot,
  type D1DatabaseLike,
  type D1PreparedStatementLike,
} from '../worker/insightsRepo';
import worker from '../worker/index';
import {
  INSIGHTS_CACHE_TTL_MS,
  RATE_LIMIT_MAX_REQUESTS,
  resetWorkerStateForTests,
} from '../worker/handler';

/**
 * In-memory fake D1 database that enforces 1-row `insight_snapshot` semantics,
 * applies `json_set` path increments for bound `$.section.key` parameters,
 * tracks read/write counts, and supports simulating D1 quota failures.
 */
function createMockD1(initialPayload = '{}') {
  let storedPayload = initialPayload;
  let readCount = 0;
  let writeCount = 0;
  let nextReadError: Error | null = null;
  let nextWriteError: Error | null = null;
  const executedSql: Array<{ sql: string; params: unknown[] }> = [];

  function applyPathIncrement(doc: Record<string, Record<string, number>>, path: string) {
    const match = /^\$\.([a-z0-9_]+)\.([a-z0-9_]+)$/.exec(path);
    if (!match) {
      throw new Error(`Unexpected JSON path in test DB: ${path}`);
    }
    const [, section, key] = match;
    if (!doc[section]) {
      doc[section] = {};
    }
    doc[section][key] = (doc[section][key] ?? 0) + 1;
  }

  const db: D1DatabaseLike = {
    prepare(sql: string): D1PreparedStatementLike {
      let boundParams: unknown[] = [];

      const stmt: D1PreparedStatementLike = {
        bind(...values: unknown[]) {
          boundParams = values;
          return stmt;
        },
        async first<T = Record<string, unknown>>() {
          readCount += 1;
          executedSql.push({ sql, params: boundParams });
          if (nextReadError) {
            const err = nextReadError;
            nextReadError = null;
            throw err;
          }
          if (!/SELECT\s+payload\s+FROM\s+insight_snapshot\s+WHERE\s+id\s*=\s*1/i.test(sql)) {
            throw new Error(`Unexpected SELECT query: ${sql}`);
          }
          return { payload: storedPayload } as unknown as T;
        },
        async run() {
          writeCount += 1;
          executedSql.push({ sql, params: boundParams });
          if (nextWriteError) {
            const err = nextWriteError;
            nextWriteError = null;
            throw err;
          }
          if (!/UPDATE\s+insight_snapshot\s+SET\s+payload\s*=\s*json_set/i.test(sql)) {
            throw new Error(`Unexpected UPDATE query: ${sql}`);
          }
          if (!/WHERE\s+id\s*=\s*1/i.test(sql)) {
            throw new Error(`UPDATE missing WHERE id = 1: ${sql}`);
          }
          const parsed = JSON.parse(storedPayload) as Record<string, Record<string, number>>;
          for (const param of boundParams) {
            if (typeof param !== 'string') {
              throw new Error(`Expected string JSON path param, got ${typeof param}`);
            }
            applyPathIncrement(parsed, param);
          }
          storedPayload = JSON.stringify(parsed);
          return { success: true };
        },
      };

      return stmt;
    },
  };

  return {
    db,
    getReadCount: () => readCount,
    getWriteCount: () => writeCount,
    getStoredPayload: () => storedPayload,
    getExecutedSql: () => executedSql,
    failNextRead: (err: Error) => {
      nextReadError = err;
    },
    failNextWrite: (err: Error) => {
      nextWriteError = err;
    },
  };
}

describe('worker/validation: validateContributePayload (Review Focus #4)', () => {
  it('accepts valid payloads and deduplicates repeated pillar and preset IDs', () => {
    const result = validateContributePayload({
      pillars: ['sleep', 'body', 'sleep', 'finances'],
      presets: ['sleep_8_hours', 'body_10k_steps', 'sleep_8_hours'],
      theme: 'notebook',
    });

    expect(result).toEqual({
      ok: true,
      data: {
        pillars: ['sleep', 'body', 'finances'],
        presets: ['sleep_8_hours', 'body_10k_steps'],
        theme: 'notebook',
      },
    });
  });

  it('accepts valid payload with zero presets', () => {
    const result = validateContributePayload({
      pillars: ['habits_luck'],
      presets: [],
      theme: 'zine',
    });

    expect(result).toEqual({
      ok: true,
      data: {
        pillars: ['habits_luck'],
        presets: [],
        theme: 'zine',
      },
    });
  });

  it('rejects non-object, null, or array inputs', () => {
    expect(validateContributePayload(null).ok).toBe(false);
    expect(validateContributePayload(undefined).ok).toBe(false);
    expect(validateContributePayload('sleep').ok).toBe(false);
    expect(validateContributePayload([]).ok).toBe(false);
  });

  it('rejects empty pillars array', () => {
    const result = validateContributePayload({
      pillars: [],
      presets: [],
      theme: 'notebook',
    });

    expect(result.ok).toBe(false);
  });

  it('rejects more than 8 pillars', () => {
    const ninePillars = PILLAR_CATEGORIES.slice(0, 9).map((c) => c.id);
    const result = validateContributePayload({
      pillars: ninePillars,
      presets: [],
      theme: 'notebook',
    });

    expect(result.ok).toBe(false);

    // Also reject >8 raw entries even if duplicates
    const nineDupes = validateContributePayload({
      pillars: Array.from({ length: 9 }, () => 'sleep'),
      presets: [],
      theme: 'notebook',
    });
    expect(nineDupes.ok).toBe(false);
  });

  it('rejects more than 64 presets', () => {
    const tooManyPresets = Array.from({ length: 65 }, () => 'sleep_8_hours');
    const result = validateContributePayload({
      pillars: ['sleep'],
      presets: tooManyPresets,
      theme: 'notebook',
    });

    expect(result.ok).toBe(false);
  });

  it('rejects unknown category, preset, and theme IDs', () => {
    expect(
      validateContributePayload({
        pillars: ['not_a_real_pillar'],
        presets: [],
        theme: 'notebook',
      }).ok
    ).toBe(false);

    expect(
      validateContributePayload({
        pillars: ['sleep'],
        presets: ['custom_user_text_leak'],
        theme: 'notebook',
      }).ok
    ).toBe(false);

    expect(
      validateContributePayload({
        pillars: ['sleep'],
        presets: [],
        theme: 'purple_ai_slop',
      }).ok
    ).toBe(false);
  });

  it('rejects JSON-path injection, SQL injection, and prototype keys', () => {
    const maliciousStrings = [
      '$.meta.total_charts',
      "sleep'; DROP TABLE insight_snapshot; --",
      'pillars.sleep',
      '__proto__',
      'constructor',
      'toString',
      'sleep\n',
    ];

    for (const bad of maliciousStrings) {
      expect(
        validateContributePayload({
          pillars: [bad],
          presets: [],
          theme: 'notebook',
        }).ok
      ).toBe(false);

      expect(
        validateContributePayload({
          pillars: ['sleep'],
          presets: [bad],
          theme: 'notebook',
        }).ok
      ).toBe(false);

      expect(
        validateContributePayload({
          pillars: ['sleep'],
          presets: [],
          theme: bad,
        }).ok
      ).toBe(false);
    }
  });
});

describe('worker/insightsRepo: buildAtomicIncrementQuery & parseSnapshot', () => {
  it('emits a single atomic 1-row UPDATE insight_snapshot using json_set for all allowlisted keys', () => {
    const payload: ContributePayload = {
      pillars: ['sleep', 'body'],
      presets: ['sleep_8_hours', 'body_10k_steps'],
      theme: 'graph',
    };

    const { sql, params } = buildAtomicIncrementQuery(payload);

    expect(sql).toMatch(/UPDATE\s+insight_snapshot/i);
    expect(sql).toMatch(/SET\s+payload\s*=\s*json_set\(/i);
    expect(sql).toMatch(/json_insert\(/i);
    expect(sql).toMatch(/COALESCE\(json_extract\(payload,\s*\?\d+\),\s*0\)\s*\+\s*1/i);
    expect(sql).toMatch(/WHERE\s+id\s*=\s*1/i);
    // Single statement only (no semicolon chaining)
    expect(sql.includes(';')).toBe(false);

    expect(params).toEqual([
      '$.meta.total_charts',
      '$.pillars.sleep',
      '$.pillars.body',
      '$.presets.sleep_8_hours',
      '$.presets.body_10k_steps',
      '$.themes.graph',
    ]);
  });

  it('stays within D1 100-parameter limit even at maximum payload (8 pillars + 64 presets)', () => {
    const allPresetIds = PILLAR_CATEGORIES.flatMap((c) => c.presets.map((p) => p.id)).slice(0, 64);
    const maxPayload: ContributePayload = {
      pillars: PILLAR_CATEGORIES.slice(0, 8).map((c) => c.id),
      presets: allPresetIds,
      theme: 'chalkboard',
    };

    const { sql, params } = buildAtomicIncrementQuery(maxPayload);
    // 1 total_charts + 8 pillars + 64 presets + 1 theme = 74 <= 100
    expect(params).toHaveLength(74);
    expect(params.length).toBeLessThanOrEqual(100);
    expect(sql).toMatch(/UPDATE\s+insight_snapshot/i);
    expect(sql).toMatch(/WHERE\s+id\s*=\s*1/i);
  });

  it('refuses to build query if called directly with non-allowlisted IDs (defense in depth)', () => {
    expect(() =>
      buildAtomicIncrementQuery({
        pillars: ['$.meta.total_charts' as ContributePayload['pillars'][number]],
        presets: [],
        theme: 'notebook',
      })
    ).toThrow();
  });

  it('parseSnapshot fills zero defaults for all 12 categories and 4 themes when snapshot is "{}"', () => {
    const snapshot = parseSnapshot('{}', '2026-12-21T00:00:00.000Z');

    expect(snapshot.totalCharts).toBe(0);
    expect(snapshot.updatedAt).toBe('2026-12-21T00:00:00.000Z');
    expect(Object.keys(snapshot.pillars)).toHaveLength(12);
    for (const cat of PILLAR_CATEGORIES) {
      expect(snapshot.pillars[cat.id]).toBe(0);
    }

    const expectedThemes: ThemeId[] = ['notebook', 'graph', 'chalkboard', 'zine'];
    expect(Object.keys(snapshot.themes).sort()).toEqual([...expectedThemes].sort());
    for (const t of expectedThemes) {
      expect(snapshot.themes[t]).toBe(0);
    }
    expect(snapshot.presets).toEqual({});
  });

  it('parseSnapshot reads populated counters and strips any unknown keys', () => {
    const raw = JSON.stringify({
      meta: { total_charts: 42 },
      pillars: { sleep: 30, body: 25, bogus_key: 999 },
      presets: { sleep_8_hours: 18, evil_preset: 77 },
      themes: { notebook: 35, chalkboard: 7, unknown_theme: 5 },
    });

    const snapshot = parseSnapshot(raw, '2026-12-21T12:00:00.000Z');
    expect(snapshot.totalCharts).toBe(42);
    expect(snapshot.pillars.sleep).toBe(30);
    expect(snapshot.pillars.body).toBe(25);
    expect(snapshot.pillars.finances).toBe(0);
    expect((snapshot.pillars as Record<string, number>)['bogus_key']).toBeUndefined();
    expect(snapshot.presets).toEqual({ sleep_8_hours: 18 });
    expect(snapshot.themes).toEqual({
      notebook: 35,
      graph: 0,
      chalkboard: 7,
      zine: 0,
    });
  });
});

describe('worker/index: HTTP API routes, caching, rate limiting & 503 fallback', () => {
  beforeEach(() => {
    resetWorkerStateForTests();
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-21T12:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('handles POST /api/contribute -> GET /api/insights with Cache-Control and 60s cache invalidation', async () => {
    const mock = createMockD1('{}');
    const env = { DB: mock.db };

    // 1. Initial GET hits D1 and caches for 60s
    const res1 = await worker.fetch(new Request('https://example.com/api/insights'), env);
    expect(res1.status).toBe(200);
    expect(res1.headers.get('Cache-Control')).toBe('public, max-age=60');
    const data1 = (await res1.json()) as InsightsResponse;
    expect(data1.totalCharts).toBe(0);
    expect(mock.getReadCount()).toBe(1);

    // 2. Second GET within 60s hits in-isolate memory cache (no extra D1 read)
    const res2 = await worker.fetch(new Request('https://example.com/api/insights'), env);
    expect(res2.status).toBe(200);
    expect(res2.headers.get('Cache-Control')).toBe('public, max-age=60');
    expect(mock.getReadCount()).toBe(1);

    // 3. Valid POST /api/contribute writes 1 row and invalidates cache
    const postRes = await worker.fetch(
      new Request('https://example.com/api/contribute', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'CF-Connecting-IP': '203.0.113.10',
        },
        body: JSON.stringify({
          pillars: ['sleep', 'body', 'sleep'],
          presets: ['sleep_8_hours', 'body_10k_steps'],
          theme: 'notebook',
        }),
      }),
      env
    );
    expect(postRes.status).toBe(200);
    expect(await postRes.json()).toEqual({ ok: true });
    expect(mock.getWriteCount()).toBe(1);

    // 4. Subsequent GET /api/insights sees updated counts immediately (cache was invalidated)
    const res3 = await worker.fetch(new Request('https://example.com/api/insights'), env);
    expect(res3.status).toBe(200);
    expect(res3.headers.get('Cache-Control')).toBe('public, max-age=60');
    const data3 = (await res3.json()) as InsightsResponse;
    expect(data3.totalCharts).toBe(1);
    expect(data3.pillars.sleep).toBe(1);
    expect(data3.pillars.body).toBe(1);
    expect(data3.pillars.finances).toBe(0);
    expect(data3.presets).toEqual({ sleep_8_hours: 1, body_10k_steps: 1 });
    expect(data3.themes.notebook).toBe(1);
    expect(mock.getReadCount()).toBe(2);

    // 5. After 60s TTL elapses, GET hits D1 again
    vi.advanceTimersByTime(INSIGHTS_CACHE_TTL_MS + 1);
    const res4 = await worker.fetch(new Request('https://example.com/api/insights'), env);
    expect(res4.status).toBe(200);
    expect(mock.getReadCount()).toBe(3);
  });

  it('rejects malicious or malformed POST /api/contribute with 400 before touching D1', async () => {
    const mock = createMockD1('{}');
    const env = { DB: mock.db };

    const badJsonRes = await worker.fetch(
      new Request('https://example.com/api/contribute', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'CF-Connecting-IP': '198.51.100.1' },
        body: '{not-valid-json',
      }),
      env
    );
    expect(badJsonRes.status).toBe(400);
    expect(mock.getWriteCount()).toBe(0);

    const injectionRes = await worker.fetch(
      new Request('https://example.com/api/contribute', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'CF-Connecting-IP': '198.51.100.2' },
        body: JSON.stringify({
          pillars: ['$.meta.total_charts'],
          presets: [],
          theme: 'notebook',
        }),
      }),
      env
    );
    expect(injectionRes.status).toBe(400);
    expect(mock.getWriteCount()).toBe(0);
  });

  it('enforces per-IP rate limiting on POST /api/contribute and returns 429', async () => {
    const mock = createMockD1('{}');
    const env = { DB: mock.db };
    const body = JSON.stringify({
      pillars: ['sleep'],
      presets: [],
      theme: 'notebook',
    });

    for (let i = 0; i < RATE_LIMIT_MAX_REQUESTS; i++) {
      const res = await worker.fetch(
        new Request('https://example.com/api/contribute', {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'CF-Connecting-IP': '198.51.100.42' },
          body,
        }),
        env
      );
      expect(res.status).toBe(200);
    }

    // Next request from same IP must return 429 without touching D1
    const limitedRes = await worker.fetch(
      new Request('https://example.com/api/contribute', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'CF-Connecting-IP': '198.51.100.42' },
        body,
      }),
      env
    );
    expect(limitedRes.status).toBe(429);
    const limitedJson = (await limitedRes.json()) as { error: string };
    expect(limitedJson.error).toBeTruthy();
    expect(mock.getWriteCount()).toBe(RATE_LIMIT_MAX_REQUESTS);

    // Different IP is still allowed
    const otherIpRes = await worker.fetch(
      new Request('https://example.com/api/contribute', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'CF-Connecting-IP': '198.51.100.99' },
        body,
      }),
      env
    );
    expect(otherIpRes.status).toBe(200);
  });

  it('returns graceful 503 with structured JSON error logging when D1 throws a quota error', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const mock = createMockD1('{}');
    const env = { DB: mock.db };

    mock.failNextWrite(new Error('D1_ERROR: Daily row write quota exceeded'));
    const postRes = await worker.fetch(
      new Request('https://example.com/api/contribute', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'CF-Connecting-IP': '203.0.113.55' },
        body: JSON.stringify({
          pillars: ['sleep'],
          presets: ['sleep_8_hours'],
          theme: 'notebook',
        }),
      }),
      env
    );
    expect(postRes.status).toBe(503);
    const postErrBody = (await postRes.json()) as { error: string };
    expect(postErrBody.error).toBeTruthy();

    mock.failNextRead(new Error('D1_ERROR: Daily row read quota exceeded'));
    const getRes = await worker.fetch(new Request('https://example.com/api/insights'), env);
    expect(getRes.status).toBe(503);
    const getErrBody = (await getRes.json()) as { error: string };
    expect(getErrBody.error).toBeTruthy();

    expect(errorSpy).toHaveBeenCalledTimes(2);
    const firstLog = JSON.parse(String(errorSpy.mock.calls[0][0])) as Record<string, unknown>;
    expect(firstLog.level).toBe('error');
    expect(firstLog.route).toBe('/api/contribute');
    expect(firstLog.isQuotaError).toBe(true);

    const secondLog = JSON.parse(String(errorSpy.mock.calls[1][0])) as Record<string, unknown>;
    expect(secondLog.level).toBe('error');
    expect(secondLog.route).toBe('/api/insights');
    expect(secondLog.isQuotaError).toBe(true);
  });

  it('returns 404 JSON for unknown /api/* paths and 405 for unsupported methods', async () => {
    const mock = createMockD1('{}');
    const env = { DB: mock.db };

    const unknownRes = await worker.fetch(new Request('https://example.com/api/unknown'), env);
    expect(unknownRes.status).toBe(404);
    expect(unknownRes.headers.get('content-type')).toContain('application/json');
    expect(await unknownRes.json()).toEqual({ error: 'Not found' });

    const wrongMethodRes = await worker.fetch(
      new Request('https://example.com/api/contribute', { method: 'GET' }),
      env
    );
    expect(wrongMethodRes.status).toBe(405);
  });
});
