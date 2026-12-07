import { createHash } from 'node:crypto'
import { intelStore } from './store'

const LOGIN_RL_WINDOW_MS = 15 * 60 * 1000
const LOGIN_RL_IP_MAX = 10
const DEV_FALLBACK_MAX_KEYS = 1000

const devFallbackHits = new Map<string, number[]>()

export interface LoginRateLimitStore {
  get(key: string, opts: { type: 'json' }): Promise<unknown>
  setJSON(key: string, value: unknown): Promise<unknown>
}

export type LoginRateLimitResult =
  | { ok: true }
  | { ok: false; reason: 'rate_limited'; retryAfterSec: number }
  | { ok: false; reason: 'unavailable'; retryAfterSec: number }

function checkDevMemoryFallback(key: string, nowMs: number): LoginRateLimitResult {
  const cutoff = nowMs - LOGIN_RL_WINDOW_MS
  const hits = (devFallbackHits.get(key) ?? []).filter((ts) => ts > cutoff)
  if (hits.length >= LOGIN_RL_IP_MAX) {
    const oldest = Math.min(...hits)
    const retryAfterSec = Math.max(1, Math.ceil((oldest + LOGIN_RL_WINDOW_MS - nowMs) / 1000))
    devFallbackHits.set(key, hits)
    return { ok: false, reason: 'rate_limited', retryAfterSec }
  }
  hits.push(nowMs)
  devFallbackHits.delete(key)
  devFallbackHits.set(key, hits)
  if (devFallbackHits.size > DEV_FALLBACK_MAX_KEYS) {
    const oldestKey = devFallbackHits.keys().next().value
    if (oldestKey) devFallbackHits.delete(oldestKey)
  }
  return { ok: true }
}

/**
 * Persistent per-IP rate limit for `/api/intel/login/` backed by Netlify Blobs
 * (`visitor-intel` store). Keys use SHA-256 of the IP so raw visitor IPs are
 * never stored.
 *
 * Fail-closed in production/Netlify: if the Blobs store is unavailable, return
 * `{ ok: false, reason: 'unavailable' }` so callers respond 503 rather than
 * falling through unthrottled to secret validation. Outside production/Netlify
 * (local dev without Blobs), fall back to a bounded in-memory sliding window.
 */
export async function checkIntelLoginRateLimit(
  ip: string | null,
  nowMs = Date.now(),
  store: LoginRateLimitStore | null = null,
  isProductionEnv = process.env.NODE_ENV === 'production' || Boolean(process.env.NETLIFY),
): Promise<LoginRateLimitResult> {
  const normalized = ip?.trim() || 'unknown'
  const key = `rl/login/${createHash('sha256').update(normalized).digest('hex')}`

  try {
    const resolvedStore = store ?? intelStore()
    const raw = (await resolvedStore.get(key, { type: 'json' })) as { hits?: number[] } | null
    const cutoff = nowMs - LOGIN_RL_WINDOW_MS
    const hits = Array.isArray(raw?.hits)
      ? raw.hits.filter((ts) => typeof ts === 'number' && ts > cutoff)
      : []

    if (hits.length >= LOGIN_RL_IP_MAX) {
      const oldest = Math.min(...hits)
      const retryAfterSec = Math.max(1, Math.ceil((oldest + LOGIN_RL_WINDOW_MS - nowMs) / 1000))
      return { ok: false, reason: 'rate_limited', retryAfterSec }
    }

    await resolvedStore.setJSON(key, { hits: [...hits, nowMs] })
    return { ok: true }
  } catch (err) {
    console.error('[intel/login] rate-limit store failed', err)
    if (isProductionEnv) {
      return { ok: false, reason: 'unavailable', retryAfterSec: 60 }
    }
    return checkDevMemoryFallback(key, nowMs)
  }
}
