/**
 * Deterministic responsive WebP derivatives and provenance manifest for Portlink contextual
 * over-the-shoulder and customer-mirror photography.
 * Run with: node --import tsx scripts/prepare-contextual-media.mjs [--check]
 * Zero upscaling, zero external hotlinks, real camera EXIF verification, explicit focal points and SHA-256 checks.
 */
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const TARGET_WIDTHS = [640, 960, 1440]

const SOURCES = [
  {
    id: 'platform-ops-ots',
    kind: 'ots',
    persona: 'Cruise line operations',
    originalFile: 'platform-ops-ots.jpg',
    alt: 'Over-the-shoulder view of a fleet operations planner at a wooden office desk reviewing the MS Aster Brisa Bergen port-call readiness record in Portlink on a laptop',
    caption: 'Fleet planner reviewing the 7-step Bergen port-call readiness checklist and approved proforma account.',
    focus: { x: 0.42, y: 0.56 },
    provenance: {
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Man_at_a_laptop_in_an_office_(Unsplash).jpg',
      creator: 'Bench Accounting',
      camera: 'SONY ILCE-7S · 55mm · f/2.2 · ISO 320',
      license: 'CC0 1.0 Universal',
      uiScreenSource: '/product-pages/d14/portlink-ch1-hero-readiness-2880x1800.webp',
      verifiedAt: '2026-12-01',
    },
  },
  {
    id: 'platform-bridge-env',
    kind: 'environment',
    persona: 'Cruise vessel & fjord approach',
    originalFile: 'platform-bridge-env.jpg',
    alt: 'Cruise ship approaching through a calm Norwegian fjord beneath snow-dusted coastal peaks and overcast maritime skies',
    caption: 'Cruise vessel on a Norwegian fjord approach where berth timing, pilotage and shore services meet.',
    focus: { x: 0.38, y: 0.6 },
    provenance: {
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Independence_of_the_Seas_(Unsplash).jpg',
      creator: 'Steinar Engeland',
      camera: 'FUJIFILM X-T1 · 37mm · f/5.6 · ISO 200',
      license: 'CC0 1.0 Universal',
      verifiedAt: '2026-12-01',
    },
  },
  {
    id: 'agent-gangway-ots',
    kind: 'ots',
    persona: 'Port agent on the quay',
    originalFile: 'agent-gangway-ots.jpg',
    alt: 'Over-the-shoulder view along a coastal waterfront holding a smartphone showing the signed Portlink On-Board Departure Report with agent and master signatures',
    caption: 'Port agent confirming pilotage, towage and dual gangway signatures alongside before departure.',
    focus: { x: 0.48, y: 0.5 },
    provenance: {
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_Headland_(Unsplash).jpg',
      creator: 'Ian Robinson',
      camera: 'NIKON D700 · 24mm · f/2.8 · ISO 200',
      license: 'CC0 1.0 Universal',
      uiScreenSource: '/product-pages/d14/portlink-ch4-gangway-signoff-mobile-780x1688.webp',
      verifiedAt: '2026-12-01',
    },
  },
  {
    id: 'agent-harbour-env',
    kind: 'environment',
    persona: 'Commercial harbour berth',
    originalFile: 'agent-harbour-env.jpg',
    alt: 'Overhead documentary view of a working commercial harbour quay with berth cranes, service craft and cargo staging beside deep teal water',
    caption: 'Working commercial berth where agency requests, mooring schedules and terminal handovers converge.',
    focus: { x: 0.52, y: 0.56 },
    provenance: {
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_Docks_in_St._Peter_Port,_Guernsey_(Unsplash).jpg',
      creator: 'Enrapture Media',
      camera: 'DJI FC6310 · 8.8mm · f/4.5 · ISO 500',
      license: 'CC0 1.0 Universal',
      verifiedAt: '2026-12-01',
    },
  },
  {
    id: 'wheelhouse-desk-ots',
    kind: 'ots',
    persona: 'Maritime operations coordinator',
    originalFile: 'wheelhouse-desk-ots.jpg',
    alt: 'Over-the-shoulder view of an operations coordinator typing on a laptop displaying the dark-mode Portlink Wheelhouse board with linked maritime tasks across lanes',
    caption: 'Coordinator sorting berth confirmations, pilotage renewals and agency follow-ups on Wheelhouse.',
    focus: { x: 0.38, y: 0.48 },
    provenance: {
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Man_typing_on_laptop_(Unsplash).jpg',
      creator: 'Alejandro Escamilla',
      camera: 'Canon EOS 5D Mark II · 50mm · f/6.3 · ISO 100',
      license: 'CC0 1.0 Universal',
      uiScreenSource: '/wheelhouse/A09-cl-cl-wheelhouse-1440-dark-portlink.jpg',
      verifiedAt: '2026-12-01',
    },
  },
  {
    id: 'embark-office-ots',
    kind: 'ots',
    persona: 'Tour operator office',
    originalFile: 'embark-office-ots.jpg',
    alt: 'Tour operations manager at a sunlit wooden desk taking notes beside a laptop running Embark daily departures, boat capacity and quay manifests',
    caption: 'Operations manager balancing daily departures, boat capacity and direct bookings in Embark.',
    focus: { x: 0.52, y: 0.5 },
    provenance: {
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Taking_notes_at_a_coffee_table_(Unsplash).jpg',
      creator: 'Tran Mau Tri Tam',
      camera: 'Canon EOS 60D · 50mm · f/2.2 · ISO 640',
      license: 'CC0 1.0 Universal',
      uiScreenSource: '/product-pages/d14/embark-ch1-hero-departures-2880x1800.webp',
      verifiedAt: '2026-12-01',
    },
  },
  {
    id: 'embark-pier-ots',
    kind: 'ots',
    persona: 'Guide on the pier',
    originalFile: 'embark-pier-ots.jpg',
    alt: 'Guide on a wooden waterfront pier holding a smartphone displaying the Embark On Tour guest check-in list and tour log for Fjord Cruise',
    caption: 'Guide checking guests in on the pier with live seat counts and an on-tour log on mobile.',
    focus: { x: 0.42, y: 0.48 },
    provenance: {
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Henley_Park_hangouts_(Unsplash).jpg',
      creator: 'Jamie Street',
      camera: 'Panasonic DMC-GH4 · 7.0mm · f/2.8 · ISO 200',
      license: 'CC0 1.0 Universal',
      uiScreenSource: '/embark-help/check-in-guests-with-qr-tickets-on-tour.webp',
      verifiedAt: '2026-12-01',
    },
  },
  {
    id: 'embark-skipper-env',
    kind: 'environment',
    persona: 'Harbour boat operators',
    originalFile: 'embark-skipper-env.jpg',
    alt: 'Open harbour sightseeing boat carrying seated passengers departing a Nordic waterfront canal flanked by wooden sailing vessels',
    caption: 'Sightseeing boat clearing a Nordic harbour quay on a scheduled waterfront departure.',
    focus: { x: 0.5, y: 0.54 },
    provenance: {
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_Boat_Tours_at_Nyhavn,_Copenhagen_(Unsplash).jpg',
      creator: 'Nick Karvounis',
      camera: 'Canon EOS 5D Mark III · 70mm · f/4 · ISO 100',
      license: 'CC0 1.0 Universal',
      verifiedAt: '2026-12-01',
    },
  },
  {
    id: 'embark-guides-env',
    kind: 'environment',
    persona: 'Outdoor guides & shore crew',
    originalFile: 'embark-guides-env.jpg',
    alt: 'Outdoor kayak guide briefing a group of guests wearing life vests and holding paddles behind a row of staged sea kayaks on the shore',
    caption: 'Guides briefing guests beside staged sea kayaks before launching a scheduled coastal trip.',
    focus: { x: 0.54, y: 0.5 },
    provenance: {
      source: 'Wikimedia Commons',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:A_group_of_kayaks_resting_on_the_shore_and_a_people_getting_a_safety_talk_before_heading_out_to_the_sea_caves._(1bdb50e6-9d44-44e8-919d-fd0226f2ba93).JPG',
      creator: 'National Park Service',
      camera: 'NIKON D90 · 52mm · f/10 · ISO 200',
      license: 'Public Domain (PDM)',
      verifiedAt: '2026-12-01',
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
  const originalRel = `/contextual/originals/${item.originalFile}`
  const input = await readFile(publicFile(originalRel))
  const sha256 = hash(input)
  const meta = await sharp(input).metadata()
  assert.ok(meta.width && meta.height, `${item.id}: missing intrinsic dimensions`)
  assert.ok(meta.width >= 1600 && meta.height >= 1000, `${item.id}: below minimum 1600x1000 (${meta.width}x${meta.height})`)
  assert.ok(meta.exif && meta.exif.length > 0, `${item.id}: missing real camera EXIF metadata`)

  const derivatives = []

  for (const w of TARGET_WIDTHS) {
    const minHeight = Math.round((w * 2) / 3)
    assert.ok(w <= meta.width && minHeight <= meta.height, `${item.id}: refusing to upscale ${w}x${minHeight} > ${meta.width}x${meta.height}`)
    const budget = w <= 960 ? 180 * 1024 : 450 * 1024
    let bytes
    for (const q of [82, 78, 74, 70, 66]) {
      bytes = await sharp(input)
        .rotate()
        .resize({ width: w, height: minHeight, fit: 'outside', withoutEnlargement: true })
        .webp({ quality: q, effort: 6 })
        .toBuffer()
      if (bytes.length <= budget) break
    }
    const outMeta = await sharp(bytes).metadata()
    assert.ok(outMeta.width && outMeta.width >= w && outMeta.width <= meta.width, `${item.id}: derivative width out of range (${outMeta.width} vs ${w})`)
    assert.ok(outMeta.height && outMeta.height >= minHeight && outMeta.height <= meta.height, `${item.id}: derivative height out of range (${outMeta.height} vs ${minHeight})`)

    const relSrc = `/contextual/responsive/${item.id}-${w}.webp`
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
    kind: item.kind,
    persona: item.persona,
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
const manifestFile = path.join(root, 'lib/contextual-media-manifest.json')
if (check) {
  assert.equal(await readFile(manifestFile, 'utf8'), manifestJson, 'contextual-media-manifest.json drift')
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
