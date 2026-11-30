// Brand contract gate (fix plan step 6, gates 3 and 4). Run with tsx (imports TypeScript).
// 1. The seven edge-case colours from the assessment's brand probe derive text pairs that read at
//    >= 4.5:1 on light and on Portlink's navy grounds, fills that stay visible, and a clamped neon.
// 2. One brandScope call site remains (components/brand/useBrand.ts), and no component writes the
//    visitor or primary tokens inline: samples opt in with data-brand-scope only.
// 3. The pre-paint script and the mapping rule exist where the contract says.
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { customerBrand, contrastRatio, deriveVisitor, brandScope, DARK_GROUNDS, DERIVED_KEYS } from '../lib/customer-brand.ts'

const CASES = [
  ['red', '#e30613'], ['light', '#fff59d'], ['dark', '#050505'], ['neon', '#00ff00'],
  ['long', '#0b6e4f'], ['cjk', '#7a1fa2'], ['rtl', '#005f73'],
]
const rows = []
for (const [id, color] of CASES) {
  const b = customerBrand(color)
  const pairs = {
    'ink on white': contrastRatio(b.ink, '#ffffff'),
    'ink on tint': contrastRatio(b.ink, b.tint),
    'onInk on ink': contrastRatio(b.onInk, b.ink),
    'onFill on fill': contrastRatio(b.onFill, b.fill),
    'onSurface on surface': contrastRatio(b.onSurface, b.surface),
    ...Object.fromEntries(DARK_GROUNDS.map(g => [`inkOnDark on ${g}`, contrastRatio(b.inkOnDark, g)])),
    'onInkOnDark on inkOnDark': contrastRatio(b.onInkOnDark, b.inkOnDark),
  }
  for (const [pair, ratio] of Object.entries(pairs)) assert.ok(ratio >= 4.5, `${id} ${color}: ${pair} ${ratio.toFixed(2)} < 4.5`)
  assert.ok(contrastRatio(b.surface, '#ffffff') >= 1.35, `${id}: surface invisible on white`)
  assert.equal(b.fill, color, `${id}: small fills keep the requested colour exactly (E11)`)
  rows.push(`${id.padEnd(5)} ${color}  min text pair ${Math.min(...Object.values(pairs)).toFixed(2)}:1`)
}
assert.equal(customerBrand('#fff59d').adjusted, true, 'a light brand is flagged as adjusted for legibility')
assert.notEqual(customerBrand('#00ff00').surface, '#00ff00', 'neon is chroma-clamped for large fills')
assert.equal(deriveVisitor('red'), null)
assert.equal(brandScope(''), undefined)
for (const k of DERIVED_KEYS) assert.match(deriveVisitor('#123456')[k], /^#[0-9a-f]{6}$/)

const root = path.resolve(import.meta.dirname, '..')
const files = []
const walk = d => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!['node_modules', '.next'].includes(e.name)) walk(p) } else if (/\.(tsx?|mjs)$/.test(e.name)) files.push(p) } }
for (const d of ['app', 'components', 'lib']) walk(path.join(root, d))
const calls = [], inline = []
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8')
  const rel = path.relative(root, f)
  for (const m of src.matchAll(/\bbrandScope\(/g)) {
    const before = src.slice(Math.max(0, m.index - 16), m.index)
    if (!/function\s+$/.test(before)) calls.push(rel)
  }
  if (rel !== 'lib/customer-brand.ts' && /['"]--(visitor-[a-z-]+|ds-primary[a-z-]*)['"]\s*:/.test(src)) inline.push(rel)
}
assert.deepEqual(calls, ['components/brand/useBrand.ts'], `brandScope call sites: ${calls.join(', ') || 'none'}`)
assert.deepEqual(inline, [], `inline visitor or primary tokens in: ${inline.join(', ')}`)

const shell = fs.readFileSync(path.join(root, 'components/unified/UnifiedShell.tsx'), 'utf8')
assert.match(shell, /visitorScript/, 'UnifiedShell carries the pre-paint script')
const palette = fs.readFileSync(path.join(root, 'app/master-palette.css'), 'utf8')
assert.match(palette, /\[data-visitor-brand\] \[data-brand-scope\]/, 'master-palette.css carries the mapping rule')

console.log(`check:visitor-brand clean: 7 edge-case colours, every text pair >= 4.5:1 on light and navy grounds; 1 brandScope call site; no inline visitor tokens.\n  ${rows.join('\n  ')}`)
