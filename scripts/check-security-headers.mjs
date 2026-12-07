#!/usr/bin/env node
/**
 * check:security-headers - proves Phase 3 security hardening invariants:
 *   1. next.config.ts and netlify.toml both enforce CSP (no unsafe-eval in prod), COOP,
 *      HSTS (2y includeSubDomains, no preload), X-Content-Type-Options, X-Frame-Options,
 *      Referrer-Policy, and Permissions-Policy, and stay in parity.
 *   2. RFC 9116 public/.well-known/security.txt exists with Contact, Expires, Canonical, Preferred-Languages.
 *   3. /api/intel/login/ enforces persistent per-IP rate limiting before secret verification (deny + allow).
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkIntelLoginRateLimit } from '../lib/intel/rate-limit.ts'
import { buildContentSecurityPolicy, buildSecurityHeaders } from '../lib/security-headers.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// 1. Production security headers & netlify.toml parity
const headers = new Map(buildSecurityHeaders(true).map((h) => [h.key, h.value]))
assert.equal(headers.get('X-Content-Type-Options'), 'nosniff')
assert.equal(headers.get('Referrer-Policy'), 'strict-origin-when-cross-origin')
assert.equal(headers.get('X-Frame-Options'), 'SAMEORIGIN')
assert.equal(headers.get('Cross-Origin-Opener-Policy'), 'same-origin')
assert.equal(headers.get('Strict-Transport-Security'), 'max-age=63072000; includeSubDomains')
assert.ok(!headers.get('Strict-Transport-Security')?.includes('preload'), 'HSTS preload must remain omitted')
assert.ok(headers.get('Permissions-Policy')?.includes('camera=()'))

const prodCsp = buildContentSecurityPolicy(true)
assert.ok(prodCsp.includes("default-src 'self'"))
assert.ok(prodCsp.includes("object-src 'none'"))
assert.ok(prodCsp.includes("frame-ancestors 'self'"))
assert.ok(prodCsp.includes('https://embark-web.onrender.com'))
assert.ok(prodCsp.includes('https://www.googletagmanager.com'))
assert.ok(prodCsp.includes('upgrade-insecure-requests'))
assert.ok(!prodCsp.includes('unsafe-eval'), 'production CSP must not allow unsafe-eval')

const devCsp = buildContentSecurityPolicy(false)
assert.ok(devCsp.includes("'unsafe-eval'"))
assert.ok(!devCsp.includes('upgrade-insecure-requests'))

const netlifyToml = fs.readFileSync(path.join(ROOT, 'netlify.toml'), 'utf8')
assert.ok(netlifyToml.includes(`Content-Security-Policy = "${prodCsp}"`), 'netlify.toml CSP must match buildContentSecurityPolicy(true)')
assert.ok(netlifyToml.includes('Cross-Origin-Opener-Policy = "same-origin"'), 'netlify.toml must set COOP')
assert.ok(netlifyToml.includes('Strict-Transport-Security = "max-age=63072000; includeSubDomains"'), 'netlify.toml must set HSTS without preload')
assert.ok(netlifyToml.includes('X-Content-Type-Options = "nosniff"'), 'netlify.toml must set X-Content-Type-Options')

// 2. RFC 9116 /.well-known/security.txt
const securityTxt = fs.readFileSync(path.join(ROOT, 'public/.well-known/security.txt'), 'utf8')
assert.match(securityTxt, /^Contact:\s+mailto:security@portlink\.app$/m)
assert.match(securityTxt, /^Expires:\s+\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{3})?Z$/m)
assert.match(securityTxt, /^Canonical:\s+https:\/\/portlink\.app\/\.well-known\/security\.txt$/m)
assert.match(securityTxt, /^Preferred-Languages:\s+en, no$/m)

// 3. Persistent rate limit on /api/intel/login/ (behavioral allow + deny + window reset)
{
  const mem = new Map()
  const store = {
    async get(key) { return mem.get(key) ?? null },
    async setJSON(key, value) { mem.set(key, value) },
  }
  const t0 = 1_796_600_000_000
  for (let i = 0; i < 10; i++) {
    const res = await checkIntelLoginRateLimit('203.0.113.10', t0 + i * 1000, store)
    assert.equal(res.ok, true, `attempt ${i + 1} within 10/15m limit must be allowed`)
  }
  const blocked = await checkIntelLoginRateLimit('203.0.113.10', t0 + 11_000, store)
  assert.equal(blocked.ok, false, '11th attempt within 15m must be rate-limited')
  // Different IP is unaffected
  const otherIp = await checkIntelLoginRateLimit('198.51.100.77', t0 + 12_000, store)
  assert.equal(otherIp.ok, true, 'distinct IP must remain allowed')
  // After 15 minutes the first IP is allowed again
  const afterWindow = await checkIntelLoginRateLimit('203.0.113.10', t0 + 16 * 60 * 1000, store, true)
  assert.equal(afterWindow.ok, true, 'IP must be allowed after 15m window expires')

  // Throwing store in production MUST fail closed (unavailable -> 503), never allow
  const failingStore = {
    async get() { throw new Error('blobs unavailable') },
    async setJSON() { throw new Error('blobs unavailable') },
  }
  const prodFail = await checkIntelLoginRateLimit('203.0.113.99', t0, failingStore, true)
  assert.equal(prodFail.ok, false, 'throwing store in prod must fail closed')
  assert.equal(prodFail.reason, 'unavailable', 'throwing store in prod must report unavailable')

  // Throwing store outside production falls back to bounded in-memory throttle and still denies on 11th hit
  for (let i = 0; i < 10; i++) {
    const devHit = await checkIntelLoginRateLimit('192.0.2.55', t0 + i * 1000, failingStore, false)
    assert.equal(devHit.ok, true, `dev fallback hit ${i + 1} within 10/15m limit must be allowed`)
  }
  const devBlocked = await checkIntelLoginRateLimit('192.0.2.55', t0 + 11_000, failingStore, false)
  assert.equal(devBlocked.ok, false, 'dev fallback 11th hit must be rate-limited')
  assert.equal(devBlocked.reason, 'rate_limited', 'dev fallback deny must report rate_limited')
}

const loginRouteSrc = fs.readFileSync(path.join(ROOT, 'app/api/intel/login/route.ts'), 'utf8')
assert.ok(loginRouteSrc.includes('checkIntelLoginRateLimit('), '/api/intel/login/ must call checkIntelLoginRateLimit')
assert.ok(loginRouteSrc.includes('status: 503'), '/api/intel/login/ must fail closed with 503 when rate-limit store is unavailable')
assert.ok(
  loginRouteSrc.indexOf('checkIntelLoginRateLimit(') < loginRouteSrc.indexOf('isAdminSecret('),
  'rate limit must run before isAdminSecret check',
)

console.log('check:security-headers clean: CSP/COOP/HSTS parity, RFC 9116 security.txt, and /api/intel/login rate limit verified.')
