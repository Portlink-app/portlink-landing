#!/usr/bin/env node
/**
 * Copies the Portlink brand marks into public/brand/marks/, byte for byte.
 *
 * Source, never edited here: the reviewed and refined Alphabet set,
 * /Users/nyx/Projects/portlink/design/brand-family-2026-11-27/review-2026-11-28/svg/refined/
 * (REVIEW.md beside it). Adopted 28.11.2026 over the earlier FINAL set (DIRECTION.md, "Symbol and
 * asset contract"): a navy tile always means a product; the company signs with the traced Portlink
 * wordmark and a bare-P favicon; W and E are drawn from the P's parts at one scale; Platform's dot is
 * the wordmark's i-dot, with a full counter fill under 24px (`*-small`); Embark's gangway is tilted.
 * Every file of the folder is copied, so a design re-cut is one run of this script.
 *
 *   node scripts/import-brand-family.mjs          copy (needs the design folder)
 *   node scripts/import-brand-family.mjs --check  verify the committed copies are complete and unedited
 *                                                 (against the source when it is present, else by digest)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const SRC = process.env.BRAND_FAMILY_SRC || '/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/review-2026-11-28/svg/refined'
const OUT = path.join(ROOT, 'public/brand/marks')
const MANIFEST = path.join(OUT, 'manifest.json')

const build = () => Object.fromEntries(readdirSync(SRC).filter(f => f.endsWith('.svg')).sort().map(f => [f, readFileSync(path.join(SRC, f), 'utf8')]))
const digest = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)

if (process.argv.includes('--check')) {
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'))
  const problems = []
  for (const [file, sum] of Object.entries(manifest.files)) {
    const p = path.join(OUT, file)
    if (!existsSync(p)) { problems.push(`${file} missing`); continue }
    if (digest(readFileSync(p, 'utf8')) !== sum) problems.push(`${file} edited`)
  }
  for (const f of readdirSync(OUT)) if (f.endsWith('.svg') && !(f in manifest.files)) problems.push(`${f} is not from the design source`)
  if (existsSync(SRC)) {
    const fresh = build()
    for (const [file, body] of Object.entries(fresh)) if (manifest.files[file] !== digest(body)) problems.push(`${file} differs from the design source`)
    for (const file of Object.keys(manifest.files)) if (!(file in fresh)) problems.push(`${file} no longer in the design source`)
  }
  if (problems.length) { console.error(`import-brand-family: ${problems.join('; ')}; run node scripts/import-brand-family.mjs`); process.exit(1) }
  console.log(`import-brand-family: ${Object.keys(manifest.files).length} refined mark files match ${existsSync(SRC) ? 'the design source' : 'their recorded digests'}`)
  process.exit(0)
}

rmSync(OUT, { recursive: true, force: true })
mkdirSync(OUT, { recursive: true })
const files = build()
for (const [file, body] of Object.entries(files)) writeFileSync(path.join(OUT, file), body)
writeFileSync(MANIFEST, JSON.stringify({ source: SRC, set: 'Alphabet, refined (review 28.11.2026)', adopted: '28.11.2026, on David\'s "you are the boss"; reversible in lib/brand/product-marks.ts', files: Object.fromEntries(Object.entries(files).map(([f, b]) => [f, digest(b)])) }, null, 2) + '\n')
console.log(`import-brand-family: wrote ${Object.keys(files).length} files to public/brand/marks/`)
