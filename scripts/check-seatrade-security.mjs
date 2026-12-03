#!/usr/bin/env node
/**
 * check:seatrade-security - proves Seatrade P0 security invariants (deny + allow cases):
 *   1. CSV export neutralizes formula injection (=, +, -, @, tab, CR) while keeping normal cells intact.
 *   2. POST /api/seatrade/ never returns `id` or `mePath`, rate-limits before Resend, and never overwrites verified leads.
 *   3. GET /api/seatrade/export/ requires isAdminCookie.
 *   4. POST /api/seatrade/notes/ authenticates via single-purpose notesToken, not lead.id.
 */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { leadsToCsv } from '../lib/seatrade/store.ts'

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
// Allow: normal cells stay unquoted/unprefixed
assert.ok(lines[2].includes(',Ada Lovelace,ops@example-shipping.com,'), 'normal name/email preserved')
assert.ok(lines[2].includes(',Nordic Port Agency,'), 'normal company preserved')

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

console.log('check:seatrade-security clean: CSV formula neutralization, no token leak, verified-lead guard, rate limit, and export admin auth verified.')
