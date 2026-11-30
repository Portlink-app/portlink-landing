/**
 * Deterministic responsive WebP derivatives and provenance manifest for Embark vertical photography.
 * Run with: node --import tsx scripts/prepare-vertical-media.mjs [--check]
 * Zero upscaling, zero external hotlinks, explicit focal points and SHA-256 verification.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const TARGET_WIDTHS = [640, 960, 1440, 1920]

const SOURCES = [
  {
    id: 'rib-boat-tours-hero',
    vertical: 'rib-boat-tours',
    slot: 'hero',
    originalFile: 'rib-boat-tours-hero.jpg',
    alt: 'Rigid inflatable boat cutting through deep blue Norwegian fjord water beneath steep misty granite cliffs',
    caption: 'RIB safari crossing a Norwegian fjord.',
    focus: { x: 0.58, y: 0.56 },
    provenance: {
      source: 'Bespoke editorial photography generated for Portlink Embark (Wave 1 pilot)',
      creator: 'Portlink AS (generated editorial asset)',
      license: 'Owned by Portlink AS for commercial publication',
      generatedAt: '2026-11-30',
    },
  },
  {
    id: 'rib-boat-tours-experience',
    vertical: 'rib-boat-tours',
    slot: 'experience',
    originalFile: 'rib-boat-tours-experience.jpg',
    alt: 'Passengers in flotation suits boarding a rigid inflatable boat at a timber harbour pontoon with a skipper checking the manifest',
    caption: 'Skipper checking guests aboard at the pontoon.',
    focus: { x: 0.5, y: 0.48 },
    provenance: {
      source: 'Bespoke editorial photography generated for Portlink Embark (Wave 1 pilot)',
      creator: 'Portlink AS (generated editorial asset)',
      license: 'Owned by Portlink AS for commercial publication',
      generatedAt: '2026-11-30',
    },
  },
  {
    id: 'floating-saunas-hero',
    vertical: 'floating-saunas',
    slot: 'hero',
    originalFile: 'floating-saunas-hero.jpg',
    alt: 'Dark charred-timber floating sauna with warm interior light and swim deck moored on calm Nordic fjord water',
    caption: 'Floating timber sauna moored on calm fjord water.',
    focus: { x: 0.52, y: 0.52 },
    provenance: {
      source: 'Bespoke editorial photography generated for Portlink Embark (Wave 1 pilot)',
      creator: 'Portlink AS (generated editorial asset)',
      license: 'Owned by Portlink AS for commercial publication',
      generatedAt: '2026-11-30',
    },
  },
  {
    id: 'floating-saunas-experience',
    vertical: 'floating-saunas',
    slot: 'experience',
    originalFile: 'floating-saunas-experience.jpg',
    alt: 'Cedar sauna benches looking out through a floor-to-ceiling glass window onto a wet plunge deck and Nordic fjord horizon',
    caption: 'Panoramic fjord view from inside a floating sauna.',
    focus: { x: 0.5, y: 0.48 },
    provenance: {
      source: 'Bespoke editorial photography generated for Portlink Embark (Wave 1 pilot)',
      creator: 'Portlink AS (generated editorial asset)',
      license: 'Owned by Portlink AS for commercial publication',
      generatedAt: '2026-11-30',
    },
  },
  {
    id: 'food-tours-hero',
    vertical: 'food-tours',
    slot: 'hero',
    originalFile: 'food-tours-hero.jpg',
    alt: 'Nordic culinary tasting spread with smoked salmon on rye, brown cheese and fjord oysters on crushed ice in a harbour food hall',
    caption: 'Nordic tasting table inside a harbourfront food hall.',
    focus: { x: 0.5, y: 0.52 },
    provenance: {
      source: 'Bespoke editorial photography generated for Portlink Embark (Wave 1 pilot)',
      creator: 'Portlink AS (generated editorial asset)',
      license: 'Owned by Portlink AS for commercial publication',
      generatedAt: '2026-11-30',
    },
  },
  {
    id: 'food-tours-experience',
    vertical: 'food-tours',
    slot: 'experience',
    originalFile: 'food-tours-experience.jpg',
    alt: 'Small group of five travellers gathered around an oak tasting counter while a local culinary guide introduces Nordic dishes',
    caption: 'Small-group tasting stop led by a local culinary guide.',
    focus: { x: 0.5, y: 0.44 },
    provenance: {
      source: 'Bespoke editorial photography generated for Portlink Embark (Wave 1 pilot)',
      creator: 'Portlink AS (generated editorial asset)',
      license: 'Owned by Portlink AS for commercial publication',
      generatedAt: '2026-11-30',
    },
  },
]

const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const publicFile = (rel) => path.join(root, 'public', rel)

async function write(file, bytes) {
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, bytes)
}

const assets = {}
let derivativeCount = 0
let largestMobile = 0
let largestDesktop = 0

for (const item of SOURCES) {
  const originalRel = `/embark-verticals/originals/${item.originalFile}`
  const input = await readFile(publicFile(originalRel))
  const sha256 = hash(input)
  const meta = await sharp(input).metadata()
  assert.ok(meta.width && meta.height, `${item.id}: missing intrinsic dimensions`)

  const widths = [...TARGET_WIDTHS.filter((w) => w < meta.width), meta.width]
  const derivatives = []

  for (const w of widths) {
    assert.ok(w <= meta.width, `${item.id}: refusing to upscale ${w} > ${meta.width}`)
    const bytes = await sharp(input)
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 82, effort: 6 })
      .toBuffer()
    const outMeta = await sharp(bytes).metadata()
    assert.equal(outMeta.width, w, `${item.id}: derivative width mismatch`)
    assert.ok(outMeta.height, `${item.id}: derivative height missing`)

    const relSrc = `/embark-verticals/responsive/${item.id}-${w}.webp`
    const dest = publicFile(relSrc)
    if (check) {
      const existing = await readFile(dest)
      assert.equal(hash(existing), hash(bytes), `${item.id}: derivative drift at ${w}px`)
    } else {
      await write(dest, bytes)
    }

    if (w <= 960) largestMobile = Math.max(largestMobile, bytes.length)
    largestDesktop = Math.max(largestDesktop, bytes.length)
    derivatives.push({ src: relSrc, width: outMeta.width, height: outMeta.height })
    derivativeCount += 1
  }

  const fallback = derivatives[derivatives.length - 1]
  assets[item.id] = {
    id: item.id,
    vertical: item.vertical,
    slot: item.slot,
    src: fallback.src,
    originalSrc: originalRel,
    width: meta.width,
    height: meta.height,
    sha256,
    alt: item.alt,
    caption: item.caption,
    focus: item.focus,
    provenance: item.provenance,
    derivatives,
  }
}

assert.ok(largestMobile <= 180 * 1024, `Mobile budget exceeded: ${largestMobile} bytes > 180 KiB`)
assert.ok(largestDesktop <= 450 * 1024, `Desktop budget exceeded: ${largestDesktop} bytes > 450 KiB`)

const manifestJson = `${JSON.stringify({ version: 1, quality: 82, assets }, null, 2)}\n`
const manifestFile = path.join(root, 'lib/embark-verticals/media-manifest.json')
if (check) {
  assert.equal(await readFile(manifestFile, 'utf8'), manifestJson, 'media-manifest.json drift')
} else {
  await write(manifestFile, manifestJson)
}

console.log(
  JSON.stringify({
    mode: check ? 'checked' : 'generated',
    assets: SOURCES.length,
    derivatives: derivativeCount,
    largestMobileBytes: largestMobile,
    largestDesktopBytes: largestDesktop,
  }),
)
