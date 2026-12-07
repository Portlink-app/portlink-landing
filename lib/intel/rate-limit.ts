import { createHash } from 'node:crypto'
import { intelStore } from './store'

const LOGIN_RL_WINDOW_MS = 15 * 60 * 1000
const LOGIN_RL_IP_MAX = 10

export interface LoginRateLimitStore {
  get(key: string, opts: { type: 'json' }): Promise<unknown>
  setJSON(key: string, value: unknown): Promise<unknown>
}

/**
 * Persistent per-IP rate limit for `/api/intel/login/` backed by Netlify Blobs
 * (`visitor-intel` store). Keys use SHA-256 of the IP so raw visitor IPs are
 * never stored.
 */
export async function checkIntelLoginRateLimit(
  ip: string | null,
  nowMs = Date.now(),
  store: LoginRateLimitStore = intelStore(),
): Promise<{ ok: true } | { ok: false; retryAfterSec: number }> {
  const normalized = ip?.trim() || 'unknown'
  const key = `rl/login/${createHash('sha256').update(normalized).digest('hex')}`
  const raw = (await store.get(key, { type: 'json' })) as { hits?: number[] } | null
  const cutoff = nowMs - LOGIN_RL_WINDOW_MS
  const hits = Array.isArray(raw?.hits)
    ? raw.hits.filter((ts) => typeof ts === 'number' && ts > cutoff)
    : []

  if (hits.length >= LOGIN_RL_IP_MAX) {
    const oldest = Math.min(...hits)
    const retryAfterSec = Math.max(1, Math.ceil((oldest + LOGIN_RL_WINDOW_MS - nowMs) / 1000))
    return { ok: false, retryAfterSec }
  }

  await store.setJSON(key, { hits: [...hits, nowMs] })
  return { ok: true }
}
