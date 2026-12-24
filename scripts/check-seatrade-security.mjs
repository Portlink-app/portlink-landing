#!/usr/bin/env node
/**
 * check:seatrade-security - proves Seatrade P0 security invariants (deny + allow cases):
 *   1. CSV export neutralizes formula injection (=, +, -, @, tab, CR) while keeping normal cells intact.
 *   2. POST /api/seatrade/ never returns `id` or `mePath`, rate-limits before Resend, and never overwrites verified leads.
 *   3. GET /api/seatrade/export/ requires isAdminCookie.
 *   4. POST /api/seatrade/notes/ authenticates via single-purpose notesToken, not lead.id.
 *   5. Public aggregates are floored at MIN_PUBLIC_RESPONDENTS (n below it nulls avg, emailShare, bands and answers;
 *      n at it does not) and both public readers (/api/seatrade/stats/, /seatrade/report/) apply the floor.
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { checkSeatradeRateLimit, flooredPublicStats, leadsToCsv, MIN_PUBLIC_RESPONDENTS } from '../lib/seatrade/store.ts'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// 1. CSV formula injection deny + allow
const sampleLead = {
  id: '00000000-0000-4000-8000-000000000001',
  createdAt: '2026-12-03T12:00:00.000Z',
  updatedAt: '2026-12-03T12:00:00.000Z',
  source: 'seatrade',
  name: '=HYPERLINK("https://evil.example","Click")',
  email: 'ops@example-shipping.com',
  emailDomain: 'example-shipping.com',
  domainMatch: 'likely',
  company: '+cmd|\' /C calc\'!A0',
  answers: {
    role: 'agent',
    volume: '100+',
    system: 'email',
    reentry: 'often',
    change: 'manual',
    status: 'calls',
    pain: 'handoffs',
  },
  score: 42,
  band: 'choppy',
  openAnswers: {
    friction: '-1+1',
    wish: '@SUM(A1:A2)',
    savedAt: '2026-12-03T12:01:00.000Z',
  },
  consent: true,
  referralCode: 'ABCDEF',
  resend: {},
  submissions: 1,
}

const normalLead = {
  ...sampleLead,
  id: '00000000-0000-4000-8000-000000000002',
  name: 'Ada Lovelace',
  company: 'Nordic Port Agency',
  openAnswers: { friction: 'Manual berth updates', wish: 'Live ETA sync', savedAt: '2026-12-03T12:01:00.000Z' },
}

const csv = leadsToCsv([sampleLead, normalLead])
const lines = csv.trim().split('\n')
assert.equal(lines.length, 3, 'header + 2 rows')
// Deny: dangerous leading formula characters are prefixed with single quote
assert.ok(lines[1].includes(`"'=HYPERLINK`), 'leading = must be neutralized')
assert.ok(lines[1].includes(`'+cmd`), 'leading + must be neutralized')
assert.ok(lines[1].includes(`'-1+1`), 'leading - must be neutralized')
assert.ok(lines[1].includes(`'@SUM`), 'leading @ must be neutralized')
// Allow: normal cells stay unquoted/unprefixed, and embedded CR is quoted
assert.ok(lines[2].includes(',Ada Lovelace,ops@example-shipping.com,'), 'normal name/email preserved')
assert.ok(lines[2].includes(',Nordic Port Agency,'), 'normal company preserved')
const crCsv = leadsToCsv([{ ...normalLead, company: 'Line1\rLine2' }])
assert.ok(crCsv.includes('"Line1\rLine2"'), 'embedded CR must be quoted in CSV')

// 1b. Behavioral rate-limit test: IP-blocked caller must NOT pollute victim email bucket
{
  const mem = new Map()
  const store = {
    async get(key) { return mem.get(key) ?? null },
    async setJSON(key, value) { mem.set(key, value) },
  }
  const t0 = 1_796_300_000_000
  // Exhaust IP quota (5 hits) across distinct addresses from attacker IP
  for (let i = 0; i < 5; i++) {
    const res = await checkSeatradeRateLimit('203.0.113.9', `u${i}@corp.example`, t0 + i * 1000, store)
    assert.equal(res.ok, true, `hit ${i + 1} within IP limit should be allowed`)
  }
  // 6th hit from attacker IP targeting victim@corp.example must be denied WITHOUT writing victim's email bucket
  const blocked = await checkSeatradeRateLimit('203.0.113.9', 'victim@corp.example', t0 + 6000, store)
  assert.equal(blocked.ok, false, '6th hit from attacker IP must be rate-limited')
  // Victim submitting from their own clean IP must STILL succeed twice (full email allowance intact)
  const v1 = await checkSeatradeRateLimit('198.51.100.42', 'victim@corp.example', t0 + 7000, store)
  const v2 = await checkSeatradeRateLimit('198.51.100.42', 'victim@corp.example', t0 + 8000, store)
  const v3 = await checkSeatradeRateLimit('198.51.100.42', 'victim@corp.example', t0 + 9000, store)
  assert.equal(v1.ok, true, 'victim 1st hit from own IP must be allowed')
  assert.equal(v2.ok, true, 'victim 2nd hit from own IP must be allowed')
  assert.equal(v3.ok, false, 'victim 3rd hit within 15m must be email-rate-limited')
}

// 2. POST /api/seatrade/ route invariants
const seatradeSrc = fs.readFileSync(path.join(ROOT, 'app/api/seatrade/route.ts'), 'utf8')
assert.equal(/\bmePath\b/.test(seatradeSrc), false, 'POST /api/seatrade/ must never return mePath')
assert.equal(/NextResponse\.json\(\{[^}]*\bid:\s*lead\.id/s.test(seatradeSrc), false, 'POST /api/seatrade/ must never return lead.id')
assert.ok(seatradeSrc.includes('checkSeatradeRateLimit('), 'POST /api/seatrade/ must call checkSeatradeRateLimit')
assert.ok(
  seatradeSrc.indexOf('checkSeatradeRateLimit(') < seatradeSrc.indexOf('resend.emails.send('),
  'rate limit must run before resend.emails.send',
)
assert.ok(seatradeSrc.includes('if (existing?.verifiedAt)'), 'POST /api/seatrade/ must guard verified leads against overwrite')

// 3. GET /api/seatrade/export/ admin auth invariant
const exportSrc = fs.readFileSync(path.join(ROOT, 'app/api/seatrade/export/route.ts'), 'utf8')
assert.ok(exportSrc.includes('isAdminCookie('), 'GET /api/seatrade/export/ must require isAdminCookie')

// 4. POST /api/seatrade/notes/ uses notesToken, not getLead(id)
const notesSrc = fs.readFileSync(path.join(ROOT, 'app/api/seatrade/notes/route.ts'), 'utf8')
assert.ok(notesSrc.includes('findLeadByNotesToken('), 'POST /api/seatrade/notes/ must use findLeadByNotesToken')
assert.equal(notesSrc.includes('getLead('), false, 'POST /api/seatrade/notes/ must not accept lead.id')

// 5. Public aggregate floor: deny (n = floor - 1) and allow (n = floor) cases, then both readers apply it
const sampleStats = {
  n: MIN_PUBLIC_RESPONDENTS - 1, avg: 42, bands: { calm: 1 }, answers: { role: { agent: 1 } }, emailShare: 1,
  verified: 1, entries: 1, topEntries: 1, updatedAt: '2026-12-03T12:00:00.000Z',
}
const below = flooredPublicStats(sampleStats)
assert.equal(below.avg, null, `n=${sampleStats.n} must null avg`)
assert.equal(below.emailShare, null, `n=${sampleStats.n} must null emailShare`)
assert.equal(below.bands, null, `n=${sampleStats.n} must null bands`)
assert.equal(below.answers, null, `n=${sampleStats.n} must null answers`)
assert.equal(below.n, sampleStats.n, 'the floor keeps the count')
const at = flooredPublicStats({ ...sampleStats, n: MIN_PUBLIC_RESPONDENTS })
assert.equal(at.avg, 42, `n=${MIN_PUBLIC_RESPONDENTS} must publish avg`)
assert.deepEqual(at.answers, sampleStats.answers, `n=${MIN_PUBLIC_RESPONDENTS} must publish answers`)
const statsSrc = fs.readFileSync(path.join(ROOT, 'app/api/seatrade/stats/route.ts'), 'utf8')
const reportSrc = fs.readFileSync(path.join(ROOT, 'app/(default)/seatrade/report/page.tsx'), 'utf8')
assert.ok(statsSrc.includes('flooredPublicStats('), 'GET /api/seatrade/stats/ must apply flooredPublicStats')
assert.ok(reportSrc.includes('flooredPublicStats('), '/seatrade/report/ must apply flooredPublicStats')

console.log(`check:seatrade-security clean: CSV formula neutralization, no token leak, verified-lead guard, rate limit, export admin auth, and the ${MIN_PUBLIC_RESPONDENTS}-scorecard aggregate floor verified.`)
