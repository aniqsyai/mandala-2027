import type { InsightsResponse } from '../src/shared/types';
import {
  fetchInsightsSnapshot,
  recordContribution,
  type WorkerEnv,
} from './insightsRepo';
import { validateContributePayload } from './validation';

export const INSIGHTS_CACHE_TTL_MS = 60_000;
export const RATE_LIMIT_WINDOW_MS = 60_000;
export const RATE_LIMIT_MAX_REQUESTS = 10;
const MAX_RATE_LIMIT_ENTRIES = 1_000;

interface CacheEntry {
  data: InsightsResponse;
  expiresAt: number;
}

interface RateLimitBucket {
  count: number;
  resetAt: number;
}

let insightsCache: CacheEntry | null = null;
const rateLimitBuckets = new Map<string, RateLimitBucket>();

export function resetWorkerStateForTests(): void {
  insightsCache = null;
  rateLimitBuckets.clear();
}

function jsonResponse(
  body: unknown,
  status: number,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      ...extraHeaders,
    },
  });
}

function getClientIp(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP')?.trim();
  if (cfIp) return cfIp;

  const forwarded = request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim();
  if (forwarded) return forwarded;

  return 'unknown';
}

function checkRateLimit(ip: string, now: number): boolean {
  if (rateLimitBuckets.size > MAX_RATE_LIMIT_ENTRIES) {
    for (const [key, bucket] of rateLimitBuckets) {
      if (now >= bucket.resetAt) {
        rateLimitBuckets.delete(key);
      }
    }
  }

  const existing = rateLimitBuckets.get(ip);
  if (!existing || now >= existing.resetAt) {
    rateLimitBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }

  if (existing.count >= RATE_LIMIT_MAX_REQUESTS) {
    return false;
  }

  existing.count += 1;
  return true;
}

function logStructuredError(event: string, route: string, err: unknown): void {
  const message = err instanceof Error ? err.message : String(err);
  const isQuotaError = /quota|limit|exceeded|overload|429/i.test(message);
  console.error(
    JSON.stringify({
      level: 'error',
      event,
      route,
      message,
      isQuotaError,
      timestamp: new Date().toISOString(),
    })
  );
}

async function handleContribute(request: Request, env: WorkerEnv): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405, { Allow: 'POST' });
  }

  const ip = getClientIp(request);
  if (!checkRateLimit(ip, Date.now())) {
    return jsonResponse(
      { error: 'Too many requests. Please try again in a minute.' },
      429,
      { 'Retry-After': '60', 'Cache-Control': 'no-store' }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonResponse({ error: 'Invalid JSON body.' }, 400, {
      'Cache-Control': 'no-store',
    });
  }

  const validated = validateContributePayload(body);
  if (!validated.ok) {
    return jsonResponse({ error: validated.error }, 400, {
      'Cache-Control': 'no-store',
    });
  }

  try {
    await recordContribution(env.DB, validated.data);
    insightsCache = null;
    return jsonResponse({ ok: true }, 200, { 'Cache-Control': 'no-store' });
  } catch (err) {
    logStructuredError('contribute_db_error', '/api/contribute', err);
    return jsonResponse(
      {
        error:
          'Community Insights is temporarily unavailable. Your local chart and exports still work!',
      },
      503,
      { 'Cache-Control': 'no-store' }
    );
  }
}

async function handleInsights(request: Request, env: WorkerEnv): Promise<Response> {
  if (request.method !== 'GET') {
    return jsonResponse({ error: 'Method not allowed' }, 405, { Allow: 'GET' });
  }

  const now = Date.now();
  if (insightsCache && now < insightsCache.expiresAt) {
    return jsonResponse(insightsCache.data, 200, {
      'Cache-Control': 'public, max-age=60',
    });
  }

  try {
    const snapshot = await fetchInsightsSnapshot(env.DB);
    insightsCache = {
      data: snapshot,
      expiresAt: now + INSIGHTS_CACHE_TTL_MS,
    };
    return jsonResponse(snapshot, 200, {
      'Cache-Control': 'public, max-age=60',
    });
  } catch (err) {
    logStructuredError('insights_db_error', '/api/insights', err);
    return jsonResponse(
      { error: 'Community Insights is temporarily unavailable. Check back soon!' },
      503,
      { 'Cache-Control': 'no-store' }
    );
  }
}

const worker = {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/contribute') {
      return handleContribute(request, env);
    }

    if (url.pathname === '/api/insights') {
      return handleInsights(request, env);
    }

    return jsonResponse({ error: 'Not found' }, 404, { 'Cache-Control': 'no-store' });
  },
};

export default worker;
