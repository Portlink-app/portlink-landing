#!/usr/bin/env node
/**
 * The sign-in front doors (lib/sign-in-doors.ts): `portlink.app/<product>/login/` forwards to the app.
 *
 *   tsx scripts/check-sign-in-doors.mjs
 *       static: every door sits directly under a product page, leaves this site, is listed as a
 *       redirect route and shadows no real page.
 *   tsx scripts/check-sign-in-doors.mjs --base http://127.0.0.1:4462
 *       served: each door answers 307 with exactly its destination and carries a query string
 *       through; without the trailing slash it first takes the site's 308 to the slashed door.
 *   tsx scripts/check-sign-in-doors.mjs --live
 *       the destinations themselves answer (a sign-in page, or the app's own hop to one).
 *
 * Why a guard: a door that turns permanent is cached by browsers past any later move of the app,
 * and a door whose path becomes a real page would silently stop forwarding.
 */
import { SIGN_IN_DOORS } from '../lib/sign-in-doors.ts'
import { REDIRECT_ROUTES, SITE_ROUTES } from '../lib/routes.ts'

const args = process.argv.slice(2)
const opt = name => { const i = args.indexOf(`--${name}`); return i === -1 ? undefined : args[i + 1] }
const fails = []
const fail = message => fails.push(message)

const PRODUCTS = ['/platform/', '/wheelhouse/', '/embark/']
if (SIGN_IN_DOORS.length !== PRODUCTS.length) fail(`expected ${PRODUCTS.length} doors, found ${SIGN_IN_DOORS.length}`)
for (const product of PRODUCTS) {
  if (!SITE_ROUTES.some(r => r.path === product)) fail(`${product} is not a page in lib/routes.ts`)
  if (!SIGN_IN_DOORS.some(d => d.path === `${product}login/`)) fail(`${product}login/ has no door`)
}
for (const { path, destination } of SIGN_IN_DOORS) {
  let target
  try { target = new URL(destination) } catch { fail(`${path}: destination is not a URL`); continue }
  if (target.protocol !== 'https:') fail(`${path}: destination must be https`)
  if (target.hostname === 'portlink.app' || target.hostname === 'www.portlink.app') fail(`${path}: destination is this site, which would loop`)
  if (!REDIRECT_ROUTES.includes(path)) fail(`${path}: missing from REDIRECT_ROUTES`)
  if (SITE_ROUTES.some(r => r.path === path)) fail(`${path}: is also a page in SITE_ROUTES`)
}

const base = opt('base')?.replace(/\/$/, '')
if (base && fails.length === 0) {
  for (const { path, destination } of SIGN_IN_DOORS) {
    // Without the slash the site's own trailing-slash rule answers first (308 to the slashed door).
    for (const [request, status, expected] of [
      [path, 307, destination],
      [`${path}?next=%2Fports`, 307, `${destination}?next=%2Fports`],
      [path.replace(/\/$/, ''), 308, path],
    ]) {
      const res = await fetch(base + request, { redirect: 'manual' })
      const location = res.headers.get('location')
      if (res.status !== status) fail(`${request}: status ${res.status}, expected ${status}`)
      if (location !== expected) fail(`${request}: Location ${location}, expected ${expected}`)
    }
  }
}

if (args.includes('--live') && fails.length === 0) {
  for (const { path, destination } of SIGN_IN_DOORS) {
    const res = await fetch(destination, { redirect: 'follow' })
    if (res.status !== 200) fail(`${path}: ${destination} ended on status ${res.status}`)
    else if (!/\/login/.test(new URL(res.url).pathname)) fail(`${path}: ${destination} ended on ${res.url}, not a sign-in page`)
  }
}

if (fails.length) {
  console.error(`check-sign-in-doors: ${fails.length} problem(s)`)
  for (const message of fails) console.error(`  ✗ ${message}`)
  process.exit(1)
}
console.log(`check-sign-in-doors: ${SIGN_IN_DOORS.length} doors OK${base ? `, served by ${base}` : ''}${args.includes('--live') ? ', destinations live' : ''}`)
