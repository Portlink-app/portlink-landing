#!/usr/bin/env node
/**
 * seo-report.mjs: the weekly Search Console report for portlink.app, for people and for agents.
 *
 *   node scripts/seo-report.mjs                    last 7 complete days, as a table
 *   node scripts/seo-report.mjs --json             the same as one JSON document (the agent feed)
 *   node scripts/seo-report.mjs --days 28 --limit 50 --end 2026-12-04
 *   node scripts/seo-report.mjs --selftest         no network, no credential (npm run check:seo-report)
 *
 *   Exit 0 = a report was printed (it may be empty, and says so).
 *        1 = Google refused a call, or the service account cannot see the property.
 *        2 = no credential, or a bad argument. Nothing was measured.
 *
 * READ-ONLY, AND HELD TO IT. The token is requested with the `webmasters.readonly` scope, so Google
 * itself refuses a write made with it, and this file only ever sends three calls: sites.list,
 * sitemaps.list and searchAnalytics.query (a POST that reads). The selftest fails if any other
 * method or path leaves the process. Setup (verifying the domain, adding the property, submitting
 * the sitemap) is a different scope and is deliberately not in here: docs/SEARCH-CONSOLE.md.
 *
 * CREDENTIAL. The key of service account `seo-agent` in Google Cloud project `portlink-seo-agent`
 * (owned by admin@portlink.app; never the Bakke & Co project). Either of:
 *   GOOGLE_SEO_SA_KEY                the key file's JSON, injected by `op run --env-file=.env.op`
 *   GOOGLE_APPLICATION_CREDENTIALS   a path to the key file
 * The key is never printed. No dependency is added: the JWT is signed with node:crypto.
 *
 * AN EMPTY REPORT IS NOT A FAILED ONE, AND THE TWO MUST NEVER LOOK ALIKE. Search Console answers a
 * property nobody searched for with no `rows` at all, which is also what a wrong property name or a
 * missing permission would look like if this only ran the query. So the report first proves the
 * property is in sites.list for this service account, with a verified permission level, and exits 1
 * if it is not. Only then is "0 rows" allowed to mean "no data yet". A newly verified property has
 * no data for the first days, and Search Console data trails real time by two to three days, which
 * is why the default period ends three days ago.
 */
import { createSign, createVerify, generateKeyPairSync } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createServer } from 'node:http'

export const SITE = 'sc-domain:portlink.app'
export const SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly'
const GOOGLE = { tokenUrl: 'https://oauth2.googleapis.com/token', apiBase: 'https://www.googleapis.com/webmasters/v3' }
const LAG_DAYS = 3

export class Refused extends Error {}

const b64url = (v) => Buffer.from(v).toString('base64url')
const iso = (d) => d.toISOString().slice(0, 10)
const addDays = (d, n) => new Date(d.getTime() + n * 86400_000)

/** The period, and the equally long one just before it, both inclusive. */
export function periods({ days, end, now = new Date() }) {
  const last = end ? new Date(`${end}T00:00:00Z`) : addDays(new Date(`${iso(now)}T00:00:00Z`), -LAG_DAYS)
  if (Number.isNaN(last.getTime())) throw new RangeError(`--end is not a date: ${end}`)
  const first = addDays(last, -(days - 1))
  return {
    period: { start: iso(first), end: iso(last), days },
    previousPeriod: { start: iso(addDays(first, -days)), end: iso(addDays(first, -1)), days },
  }
}

export function loadKey(env = process.env) {
  const raw = env.GOOGLE_SEO_SA_KEY
    ?? (env.GOOGLE_APPLICATION_CREDENTIALS ? readFileSync(env.GOOGLE_APPLICATION_CREDENTIALS, 'utf8') : null)
  if (!raw) return null
  const key = JSON.parse(raw)
  if (!key.client_email || !key.private_key) throw new SyntaxError('the key has no client_email or private_key')
  return key
}

export async function accessToken(key, { tokenUrl }, scope = SCOPE) {
  const iat = Math.floor(Date.now() / 1000)
  // `aud` is the endpoint this file posts to, never the key file's own token_uri: a key file is
  // data, and it does not get to choose where a signed assertion is sent.
  const unsigned = `${b64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }))}.${b64url(JSON.stringify({
    iss: key.client_email, scope, aud: tokenUrl, iat, exp: iat + 600,
  }))}`
  const assertion = `${unsigned}.${createSign('RSA-SHA256').update(unsigned).sign(key.private_key).toString('base64url')}`
  const res = await fetch(tokenUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion }),
  })
  const body = await res.json().catch(() => ({}))
  if (!res.ok || !body.access_token) {
    throw new Refused(`token endpoint answered ${res.status}: ${body.error_description ?? body.error ?? 'no access_token'}`)
  }
  return body.access_token
}

export async function call(token, url, body) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { authorization: `Bearer ${token}`, ...(body ? { 'content-type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  })
  const text = await res.text()
  if (!res.ok) {
    let message = text.slice(0, 300)
    try { message = JSON.parse(text).error?.message ?? message } catch { /* not JSON: keep the text */ }
    throw new Refused(`${new URL(url).pathname} answered ${res.status}: ${message}`)
  }
  return text ? JSON.parse(text) : {}
}

const metrics = (r) => ({ clicks: r.clicks ?? 0, impressions: r.impressions ?? 0, ctr: r.ctr ?? 0, position: r.position ?? null })

export async function buildReport(key, { days = 7, limit = 25, end, now, endpoints = GOOGLE } = {}) {
  const { period, previousPeriod } = periods({ days, end, now })
  const token = await accessToken(key, endpoints)
  const site = `${endpoints.apiBase}/sites/${encodeURIComponent(SITE)}`

  const visible = (await call(token, `${endpoints.apiBase}/sites`)).siteEntry ?? []
  const entry = visible.find((s) => s.siteUrl === SITE)
  if (!entry || /unverified/i.test(entry.permissionLevel ?? '')) {
    throw new Refused(
      `${key.client_email} cannot read ${SITE}: `
      + (entry ? `its permission level is ${entry.permissionLevel}` : `the property is not among the ${visible.length} it can see`)
      + '. Add it under Search Console, Settings, Users and permissions (docs/SEARCH-CONSOLE.md).',
    )
  }

  const query = (range, dimensions) => call(token, `${site}/searchAnalytics/query`, {
    startDate: range.start, endDate: range.end, dimensions, rowLimit: dimensions.length ? limit : 1,
  }).then((r) => r.rows ?? [])
  const [totalRows, previousRows, queryRows, pageRows, sitemapList] = await Promise.all([
    query(period, []), query(previousPeriod, []), query(period, ['query']), query(period, ['page']),
    call(token, `${site}/sitemaps`),
  ])

  const empty = queryRows.length === 0 && pageRows.length === 0
  return {
    schema: 'portlink.seo-report/1',
    site: SITE,
    serviceAccount: key.client_email,
    permissionLevel: entry.permissionLevel,
    generatedAt: (now ?? new Date()).toISOString(),
    period,
    previousPeriod,
    totals: metrics(totalRows[0] ?? {}),
    previousTotals: metrics(previousRows[0] ?? {}),
    queries: queryRows.map((r) => ({ query: r.keys[0], ...metrics(r) })),
    pages: pageRows.map((r) => ({ page: r.keys[0], ...metrics(r) })),
    sitemaps: (sitemapList.sitemap ?? []).map((s) => ({
      path: s.path,
      lastSubmitted: s.lastSubmitted ?? null,
      lastDownloaded: s.lastDownloaded ?? null,
      isPending: s.isPending ?? false,
      errors: Number(s.errors ?? 0),
      warnings: Number(s.warnings ?? 0),
      contents: (s.contents ?? []).map((c) => ({ type: c.type, submitted: Number(c.submitted ?? 0), indexed: Number(c.indexed ?? 0) })),
    })),
    empty,
    note: empty
      ? 'Search Console returned no rows for this period. The property is readable, so this is "no data yet", not a failed call.'
      : null,
  }
}

function table(report) {
  const n = (v, d = 0) => (v === null ? '-' : v.toFixed(d))
  const row = (label, m) => `${String(m.clicks).padStart(7)} ${String(m.impressions).padStart(11)} ${n(m.ctr * 100, 1).padStart(6)}% ${n(m.position, 1).padStart(8)}  ${label}`
  const head = ' clicks impressions     ctr position'
  const out = [
    `${report.site} as ${report.serviceAccount} (${report.permissionLevel})`,
    `${report.period.start} to ${report.period.end} (${report.period.days} days), previous ${report.previousPeriod.start} to ${report.previousPeriod.end}`,
    '', head, row('this period', report.totals), row('previous period', report.previousTotals),
    '', `Top queries (${report.queries.length})`, head, ...report.queries.map((q) => row(q.query, q)),
    '', `Top pages (${report.pages.length})`, head, ...report.pages.map((p) => row(p.page, p)),
    '', `Sitemaps (${report.sitemaps.length})`,
    ...report.sitemaps.map((s) => `  ${s.path}  submitted ${s.lastSubmitted ?? '-'}  downloaded ${s.lastDownloaded ?? '-'}  pending ${s.isPending}  errors ${s.errors}  warnings ${s.warnings}`),
  ]
  if (report.note) out.push('', report.note)
  return out.join('\n')
}

function parseArgs(argv) {
  const opts = { days: 7, limit: 25, json: false, selftest: false, end: undefined }
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]
    if (a === '--json') opts.json = true
    else if (a === '--selftest') opts.selftest = true
    else if (a === '--end') opts.end = argv[++i]
    else if (a === '--days' || a === '--limit') {
      const v = Number(argv[++i])
      if (!Number.isInteger(v) || v < 1 || v > (a === '--days' ? 480 : 25000)) throw new RangeError(`${a} needs a whole number in range`)
      opts[a.slice(2)] = v
    } else throw new RangeError(`unknown argument: ${a}`)
  }
  if (opts.end !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(opts.end)) throw new RangeError('--end needs YYYY-MM-DD')
  return opts
}

/**
 * Calibration against a local stand-in for Google, so the script's own logic is exercised in CI
 * without a credential. It proves what this file does, never what Google answers.
 */
async function selftest() {
  const { privateKey, publicKey } = generateKeyPairSync('rsa', { modulusLength: 2048 })
  const key = { client_email: 'seo-agent@selftest.invalid', private_key: privateKey.export({ type: 'pkcs8', format: 'pem' }) }
  const seen = []
  let mode = 'data'
  const server = createServer(async (req, res) => {
    let raw = ''
    for await (const chunk of req) raw += chunk
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname)
    seen.push(`${req.method} ${path}`)
    const send = (status, body) => { res.writeHead(status, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)) }
    if (path === '/token') {
      const [h, c, s] = new URLSearchParams(raw).get('assertion').split('.')
      const claims = JSON.parse(Buffer.from(c, 'base64url'))
      const signed = createVerify('RSA-SHA256').update(`${h}.${c}`).verify(publicKey, Buffer.from(s, 'base64url'))
      if (!signed || claims.scope !== SCOPE || claims.iss !== key.client_email || !claims.aud.endsWith('/token')) {
        return send(400, { error: 'invalid_grant', error_description: 'selftest: bad signature, scope, issuer or audience' })
      }
      return send(200, { access_token: 'selftest-token', expires_in: 600 })
    }
    if (req.headers.authorization !== 'Bearer selftest-token') return send(401, { error: { message: 'no bearer' } })
    if (path === '/api/sites') {
      const mine = { siteUrl: SITE, permissionLevel: mode === 'unverified' ? 'siteUnverifiedUser' : 'siteFullUser' }
      return send(200, { siteEntry: [{ siteUrl: 'sc-domain:example.org', permissionLevel: 'siteOwner' }, ...(mode === 'hidden' ? [] : [mine])] })
    }
    if (path === `/api/sites/${SITE}/sitemaps`) {
      return send(200, { sitemap: [{ path: 'https://portlink.app/sitemap.xml', lastSubmitted: '2026-12-07T10:00:00.000Z', isPending: true, errors: '0', warnings: '2', contents: [{ type: 'web', submitted: '41', indexed: '0' }] }] })
    }
    if (path === `/api/sites/${SITE}/searchAnalytics/query` && req.method === 'POST') {
      if (mode === 'forbidden') return send(403, { error: { message: 'User does not have sufficient permission for site' } })
      if (mode === 'empty') return send(200, { responseAggregationType: 'byProperty' })
      const { dimensions, startDate } = JSON.parse(raw)
      if (dimensions[0] === 'query') return send(200, { rows: [{ keys: ['port call software'], clicks: 4, impressions: 90, ctr: 4 / 90, position: 7.5 }, { keys: ['portlink'], clicks: 3, impressions: 12, ctr: 0.25, position: 1.2 }] })
      if (dimensions[0] === 'page') return send(200, { rows: [{ keys: ['https://portlink.app/'], clicks: 7, impressions: 102, ctr: 7 / 102, position: 6.1 }] })
      return send(200, { rows: [startDate === '2026-11-28' ? { clicks: 7, impressions: 102, ctr: 7 / 102, position: 6.1 } : { clicks: 2, impressions: 40, ctr: 0.05, position: 9 }] })
    }
    return send(404, { error: { message: `selftest: unexpected ${req.method} ${path}` } })
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = `http://127.0.0.1:${server.address().port}`
  const run = (m) => { mode = m; return buildReport(key, { end: '2026-12-04', endpoints: { tokenUrl: `${base}/token`, apiBase: `${base}/api` } }) }
  const refused = async (m) => { try { await run(m); return 'returned a report' } catch (e) { return e instanceof Refused ? e.message : `threw ${e}` } }

  const checks = []
  const check = (name, ok, got) => checks.push({ name, ok, got })
  try {
    const p = periods({ days: 7, now: new Date('2026-12-07T20:00:00Z') })
    check('default period ends three days ago and the previous one abuts it',
      p.period.start === '2026-11-28' && p.period.end === '2026-12-04' && p.previousPeriod.start === '2026-11-21' && p.previousPeriod.end === '2026-11-27', JSON.stringify(p))

    const r = await run('data')
    check('totals, previous totals, queries and pages are read from the right calls',
      r.totals.clicks === 7 && r.previousTotals.clicks === 2 && r.queries.length === 2 && r.queries[0].query === 'port call software'
      && r.pages[0].page === 'https://portlink.app/' && r.empty === false && r.note === null, JSON.stringify(r).slice(0, 200))
    check('sitemap counts arrive as numbers',
      r.sitemaps.length === 1 && r.sitemaps[0].warnings === 2 && r.sitemaps[0].contents[0].submitted === 41 && r.sitemaps[0].isPending === true, JSON.stringify(r.sitemaps))
    check('the table prints without throwing', table(r).includes('port call software'), '')

    const e = await run('empty')
    check('no rows on a readable property is an empty report, not an error',
      e.empty === true && e.totals.clicks === 0 && e.totals.position === null && e.queries.length === 0 && typeof e.note === 'string', JSON.stringify(e).slice(0, 200))

    const hidden = await refused('hidden')
    check('a property the account cannot see is refused, never an empty report', hidden.includes('cannot read'), hidden)
    const unverified = await refused('unverified')
    check('an unverified permission level is refused', unverified.includes('siteUnverifiedUser'), unverified)
    const forbidden = await refused('forbidden')
    check('a 403 from the query is refused with Google\'s message', forbidden.includes('403') && forbidden.includes('sufficient permission'), forbidden)

    key.private_key = generateKeyPairSync('rsa', { modulusLength: 2048 }).privateKey.export({ type: 'pkcs8', format: 'pem' })
    const forged = await refused('data')
    check('control: the stand-in rejects a token signed by another key', forged.includes('token endpoint answered 400'), forged)

    const allowed = new Set(['POST /token', 'GET /api/sites', `GET /api/sites/${SITE}/sitemaps`, `POST /api/sites/${SITE}/searchAnalytics/query`])
    const strays = [...new Set(seen)].filter((s) => !allowed.has(s))
    check(`read-only: ${seen.length} requests, only token, sites.list, sitemaps.list and searchAnalytics.query`, seen.length > 0 && strays.length === 0, strays.join(', '))
  } finally {
    server.close()
  }

  for (const c of checks) console.log(`${c.ok ? 'ok  ' : 'FAIL'}  ${c.name}${c.ok ? '' : `\n      got: ${c.got}`}`)
  const failed = checks.filter((c) => !c.ok).length
  console.log(`seo-report selftest: ${checks.length - failed} of ${checks.length} passed (local stand-in, nothing from Google)`)
  return failed ? 1 : 0
}

async function main() {
  let opts
  try { opts = parseArgs(process.argv.slice(2)) } catch (e) { console.error(`seo-report: ${e.message}`); return 2 }
  if (opts.selftest) return selftest()

  let key
  try { key = loadKey() } catch (e) { console.error(`seo-report: the service account key could not be read (${e.name})`); return 2 }
  if (!key) {
    console.error('seo-report: no credential. Run it as `op run --env-file=.env.op -- node scripts/seo-report.mjs`, '
      + 'or set GOOGLE_APPLICATION_CREDENTIALS to the key file. Nothing was measured.')
    return 2
  }
  try {
    const report = await buildReport(key, opts)
    console.log(opts.json ? JSON.stringify(report, null, 2) : table(report))
    return 0
  } catch (e) {
    if (e instanceof RangeError) { console.error(`seo-report: ${e.message}`); return 2 }
    console.error(`seo-report: ${e instanceof Refused ? e.message : `the call failed before an answer (${e.cause?.code ?? e.message})`}`)
    return 1
  }
}

if (import.meta.url === new URL(process.argv[1], 'file:').href) process.exitCode = await main()
