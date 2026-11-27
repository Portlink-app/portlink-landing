#!/usr/bin/env node
/**
 * Copies the chosen product marks into public/brand/alphabet/ (David, 27.11.2026: brand family 1,
 * "Alphabet"). Source, never edited here: /Users/nyx/Projects/portlink/design/brand-family-2026-11-27/svg/d1-alphabet/.
 * The drawings are copied byte for byte. One derived file per product, `<name>-mark-light.svg`, is
 * the designed on-navy mark with its square navy backdrop removed, so it sits on any navy ground
 * (navy cards, the footer) without a visible plate; strokes and colours are untouched.
 * Platform is Portlink's own product: it takes the family's Portlink files (today's P, unchanged).
 *
 *   node scripts/import-brand-family.mjs          copy (needs the design folder)
 *   node scripts/import-brand-family.mjs --check  verify the committed copies are complete and unedited
 *                                                 (against the source when it is present, else by digest)
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = process.env.BRAND_FAMILY_SRC || '/Users/nyx/Projects/portlink/design/brand-family-2026-11-27/svg/d1-alphabet'
const OUT = path.join(ROOT, 'public/brand/alphabet')
const MANIFEST = path.join(OUT, 'manifest.json')

const products = { embark: 'embark', wheelhouse: 'wheelhouse', platform: 'portlink' }
const variants = ['icon', 'mark', 'mark-on-navy', 'mono', 'lockup', 'lockup-on-navy']
const stripBackdrop = (svg) => svg.replace(/<rect width="64" height="64" fill="#0A2342"\/>/, '')

function build() {
  const files = {}
  for (const [name, source] of Object.entries(products)) {
    for (const v of variants) {
      if (name === 'platform' && v.startsWith('lockup')) continue // the Portlink lockup says "Portlink"; Platform is labelled in text
      files[`${name}-${v}.svg`] = readFileSync(path.join(SRC, `${source}-${v}.svg`), 'utf8')
    }
    const onNavy = readFileSync(path.join(SRC, `${source}-mark-on-navy.svg`), 'utf8')
    const light = stripBackdrop(onNavy)
    if (light === onNavy) throw new Error(`${source}-mark-on-navy.svg: backdrop not found; the source changed`)
    files[`${name}-mark-light.svg`] = light
  }
  return files
}
const digest = (s) => createHash('sha256').update(s).digest('hex').slice(0, 16)

if (process.argv.includes('--check')) {
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'))
  const problems = []
  for (const [file, sum] of Object.entries(manifest.files)) {
    const p = path.join(OUT, file)
    if (!existsSync(p)) { problems.push(`${file} missing`); continue }
    if (digest(readFileSync(p, 'utf8')) !== sum) problems.push(`${file} edited`)
  }
  if (existsSync(SRC)) {
    const fresh = build()
    for (const [file, body] of Object.entries(fresh)) if (manifest.files[file] !== digest(body)) problems.push(`${file} differs from the design source`)
  }
  if (problems.length) { console.error(`import-brand-family: ${problems.join('; ')}; run node scripts/import-brand-family.mjs`); process.exit(1) }
  console.log(`import-brand-family: ${Object.keys(manifest.files).length} Alphabet files match ${existsSync(SRC) ? 'the design source' : 'their recorded digests'}`)
  process.exit(0)
}

mkdirSync(OUT, { recursive: true })
const files = build()
for (const [file, body] of Object.entries(files)) writeFileSync(path.join(OUT, file), body)
writeFileSync(MANIFEST, JSON.stringify({ source: SRC, family: 'd1-alphabet', decided: 'David, 27.11.2026', files: Object.fromEntries(Object.entries(files).map(([f, b]) => [f, digest(b)])) }, null, 2) + '\n')
console.log(`import-brand-family: wrote ${Object.keys(files).length} files to public/brand/alphabet/`)
