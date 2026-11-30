#!/usr/bin/env node
/**
 * Copy voice gate (ASSESSMENT-2026-11-28.md, section G and fix plan step 1).
 *
 * Portlink's buyers are cruise lines, port agents and large tour operators. Copy states a commitment
 * and a process; it never says who in particular reads a request or that the company is small.
 *
 *   node scripts/check-copy-voice.mjs           source: fails on a banned phrase in app/, components/
 *                                               or lib/ outside comments and the allowlist below.
 *   node scripts/check-copy-voice.mjs --built   also reads every prerendered page in .next and fails
 *                                               on the internal label "D14" in visible text or alt text.
 *   node scripts/check-copy-voice.mjs --selftest proves each pattern fires on a planted line.
 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs'
import { join, relative } from 'node:path'

const ROOT = new URL('..', import.meta.url).pathname
export const BANNED = [
  [/David or Kris|Kris or David/i, 'names who reads a request'],
  [/Kris og David|David og Kris/i, 'names who reads a request (Norwegian)'],
  [/no sales team/i, 'small-company signal'],
  [/\bone of us\b/i, 'small-company signal'],
  [/no self-serve/i, 'reads as no documentation'],
  [/founding cohort/i, 'small-company signal'],
  [/small team/i, 'small-company signal'],
  [/straight to David/i, 'names who reads a request'],
  [/we read every one/i, 'names who reads a request'],
  [/Talk soon/i, 'informal sign-off'],
]
/** Files allowed to contain a banned phrase, with the reason. */
const ALLOW = new Map([
  ['scripts/check-copy-voice.mjs', 'this gate'],
])

const files = []
const walk = dir => {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name.startsWith('.')) continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(tsx?|mjs|json)$/.test(name)) files.push(p)
  }
}

/** Removes // and block comments, keeping line numbers. Strings stay. */
const stripComments = src => src
  .replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '))
  .replace(/\{\s*\/\*[\s\S]*?\*\/\s*\}/g, m => m.replace(/[^\n]/g, ' '))
  .replace(/(^|[^:'"`])\/\/.*$/gm, '$1')

function scan(text, rel, problems) {
  const lines = stripComments(text).split('\n')
  lines.forEach((line, i) => {
    for (const [re, why] of BANNED) if (re.test(line)) problems.push(`${rel}:${i + 1}: "${line.trim().slice(0, 90)}" (${why})`)
  })
}

if (process.argv.includes('--selftest')) {
  let ok = true
  for (const [re] of BANNED) {
    const sample = re.source.split('|')[0].replace(/\\b/g, '').replace(/\\/g, '')
    const problems = []
    scan(`const a = '${sample}'`, 'selftest', problems)
    const inComment = []
    scan(`// ${sample}`, 'selftest', inComment)
    if (problems.length !== 1 || inComment.length !== 0) { ok = false; console.log(`selftest FAIL for ${re}`) }
  }
  console.log(ok ? 'copy voice selftest: ok' : 'copy voice selftest: FAIL')
  process.exit(ok ? 0 : 1)
}

const problems = []
for (const dir of ['app', 'components', 'lib']) walk(join(ROOT, dir))
for (const f of files) {
  const rel = relative(ROOT, f)
  if (ALLOW.has(rel)) continue
  scan(readFileSync(f, 'utf8'), rel, problems)
}

if (process.argv.includes('--built')) {
  const app = join(ROOT, '.next/server/app')
  if (!existsSync(app)) { console.log('copy voice: no build at .next/server/app'); process.exit(1) }
  const pages = []
  const walkBuilt = dir => { for (const n of readdirSync(dir)) { const p = join(dir, n); if (statSync(p).isDirectory()) walkBuilt(p); else if (n.endsWith('.html')) pages.push(p) } }
  walkBuilt(app)
  for (const page of pages) {
    const html = readFileSync(page, 'utf8').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
    const visible = html.replace(/<[^>]+?\balt="([^"]*)"[^>]*>/g, ' $1 ').replace(/<[^>]+>/g, ' ')
    if (/\bD14\b/.test(visible)) problems.push(`${relative(ROOT, page)}: internal label "D14" visible to visitors`)
    for (const [re, why] of BANNED) if (re.test(visible)) problems.push(`${relative(ROOT, page)}: ${re} (${why})`)
  }
}

if (problems.length) { console.log(`copy voice: ${problems.length} FAIL`); problems.forEach(p => console.log(`  ${p}`)); process.exit(1) }
console.log('copy voice: 0 FAIL')
