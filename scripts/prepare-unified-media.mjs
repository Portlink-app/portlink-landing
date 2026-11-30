/** Deterministic screenshot derivatives. Run with node --import tsx. No image cropping or retouching. */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { UNIFIED_MEDIA, WHEELHOUSE_ORIGINALS } from '../lib/unified-media.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const check = args.includes('--check')
const sourceFlag = args.indexOf('--source-root')
const sourceRoot = sourceFlag === -1 ? null : args[sourceFlag + 1]
assert.ok(sourceFlag === -1 || (sourceRoot && !sourceRoot.startsWith('--')), '--source-root requires a directory')
assert.ok(args.every((arg, index) => arg === '--check' || arg === '--source-root' || (sourceFlag !== -1 && index === sourceFlag + 1)), 'Unknown option')
assert.ok(!check || sourceRoot === null, '--check never imports or writes originals')
const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const publicFile = url => path.join(root, 'public', url)
const write = async (file, bytes) => {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, bytes)
}

// Copies preserve original bytes. The pin refuses a different or retouched source.
for (const original of Object.values(WHEELHOUSE_ORIGINALS)) {
  const destination = publicFile(`/wheelhouse/${original.filename.replace('.jpg', '-portlink.jpg')}`)
  let bytes
  try {
    bytes = await readFile(destination)
  } catch (error) {
    if (error.code !== 'ENOENT' || !sourceRoot || check) throw error
    bytes = await readFile(path.join(sourceRoot, original.filename))
    assert.equal(hash(bytes), original.sha256, `Source hash mismatch: ${original.filename}`)
    await write(destination, bytes)
  }
  assert.equal(hash(bytes), original.sha256, `Original hash mismatch: ${original.filename}`)
}

const rows = []
let count = 0
let largestMobile = 0
let largestDesktop = 0
for (const [key, asset] of Object.entries(UNIFIED_MEDIA)) {
  const input = await readFile(publicFile(asset.src))
  const inputHash = hash(input)
  const metadata = await sharp(input).metadata()
  assert.equal(metadata.width, asset.width, `${key}: source width`)
  assert.equal(metadata.height, asset.height, `${key}: source height`)
  const outputs = []
  for (const image of asset.derivatives) {
    assert.ok(image.width <= asset.width, `${key}: no upscaling`)
    const bytes = await sharp(input).resize({ width: image.width, withoutEnlargement: true }).webp({ quality: 85, effort: 6 }).toBuffer()
    const outputMetadata = await sharp(bytes).metadata()
    assert.equal(outputMetadata.width, image.width)
    assert.equal(outputMetadata.height, image.height)
    const destination = publicFile(image.src)
    if (check) assert.equal(hash(await readFile(destination)), hash(bytes), `${key}: derivative drift at ${image.width}`)
    else await write(destination, bytes)
    if (image.width <= 960) largestMobile = Math.max(largestMobile, bytes.length)
    if (image.width <= 1920) largestDesktop = Math.max(largestDesktop, bytes.length)
    outputs.push(`${image.width}x${image.height}: ${bytes.length} bytes`)
    count += 1
  }
  assert.equal(hash(await readFile(publicFile(asset.src))), inputHash, `${key}: original must remain unchanged`)
  rows.push(`| ${key} | ${asset.width}x${asset.height} | ${inputHash} | ${outputs.join('; ')} |`)
}
assert.ok(largestMobile <= 220 * 1024, 'Mobile image budget exceeded')
assert.ok(largestDesktop <= 600 * 1024, 'Desktop image budget exceeded')

const doc = `# Unified landing media evidence

Execution-ID: portlink-unified-landing-20261124. Generated deterministically by scripts/prepare-unified-media.mjs.

## Scope and decisions

Only new responsive derivatives, five byte-preserved historical Wheelhouse originals, and their typed registry are owned here. Existing D14 and upstream Wheelhouse source files remain unchanged. Remove these scoped additions to reverse this preparation. No image editor, palette changes, cropping, fabricated product screen or new dependency is involved.

Chose: local responsive WebP derivatives and byte-preserved originals. Over: relying on the acquisition-only Next image configuration, or shipping full-resolution images at every size. Because: the new pages need complete screenshots at their intrinsic ratio and a bounded transfer size. Revisit-if: a shared image pipeline replaces both consumers with equivalent measured image quality.

## Consumer API

Import UNIFIED_MEDIA, ProductEvidence and evidenceSrcSet from lib/unified-media.ts. Each evidence entry supplies src, width, height, alt, caption, product, route, source, captureDate, provenance, status and derivatives. Render the complete intrinsic ratio with height:auto and object-fit:contain. Use evidenceSrcSet(asset) on a WebP source. The original src is a fallback. Never impose 16:10 on Wheelhouse or phone captures. Render asset.caption beside its image. The phone example is mobile web, never an iPhone app.

## Provenance

D14 metadata comes from the existing components/product/d14Assets.ts registry. Its cited historical master folder is PORTLINK_PRODUCT_LANDING_REFS_2026-11-05/phase5-assets-d14. No exact capture timestamp was established; captureDate is null rather than invented.

Wheelhouse originals come from portlink-platform/docs/redesign-shots/. The cited corpus manifest is portlink-platform/docs/a11y/manifest.json: source b32bde7b, capturedAt 2026-09-06T04:27:09.152Z, frozenAt 2026-09-03T16:54:32.124Z. These remain historical demonstration evidence. The five original hashes below are pinned before any import; the generator refuses a mismatch. Parent visual acceptance is recorded in UNIFIED-LANDING-TRUTH.md, not claimed as repeated by this worker.

## Verification

Generate: node --import tsx scripts/prepare-unified-media.mjs. First import only: add --source-root followed by the upstream docs/redesign-shots directory. Verify without writes: node --import tsx scripts/prepare-unified-media.mjs --check.

Every generated buffer is decoded to assert dimensions. --check regenerates into memory and compares SHA256, so corruption or generator drift fails. All source hashes are compared before and after transformation. Widths are 640, 960, 1440, 1920 and 2880 where possible, plus the native width; never upscale. Native 390px mobile gets only a 390px derivative. WebP quality 85, effort 6. Largest derivative up to 960px: ${largestMobile} bytes; up to 1920px: ${largestDesktop} bytes. Budgets 220 KiB and 600 KiB respectively.

| Evidence key | Native dimensions | Original SHA256 | Derivatives |
|---|---|---|---|
${rows.join('\n')}

## What is still unmapped

Final in-browser image legibility, responsive selection, image transfer under actual device pixel ratio, and layout belong to the parent consumer verification gate. These prepared assets do not establish current shipped capability or a live product capture.

## Media task handover

Status: asset preparation complete, consumer acceptance open. Owner: Keel integration session. Owned paths: lib/unified-media.ts, scripts/prepare-unified-media.mjs, public/wheelhouse/, public/product-pages/d14/responsive/ and this document. No commit or external write was made by the media worker. Source originals remain byte-preserved.

Next action: render UNIFIED_MEDIA entries with evidenceSrcSet and visible historical captions; validate selected network resources and complete aspect ratios on the four routes. The media worker has no running process or unresolved asset-generation dependency. Resume with the no-write --check command above. Preserve other sessions' changes. The parent should carry this handover into its existing execution state before compaction or a clean session handover.
`
const docFile = path.join(root, 'docs/UNIFIED-LANDING-MEDIA.md')
if (check) assert.equal(await readFile(docFile, 'utf8'), doc, 'Media evidence document drift')
else await write(docFile, doc)
console.log(JSON.stringify({ mode: check ? 'checked' : 'generated', originals: 5, evidenceEntries: rows.length, derivatives: count, largestMobileBytes: largestMobile, largestDesktopBytes: largestDesktop }))
