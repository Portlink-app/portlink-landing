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

const WAVE1_PROVENANCE = {
  source: 'Bespoke editorial photography generated for Portlink Embark (Wave 1 pilot)',
  creator: 'Portlink AS (generated editorial asset)',
  license: 'Owned by Portlink AS for commercial publication',
  generatedAt: '2026-11-30',
}

const WAVE2_PROVENANCE = {
  source: 'Bespoke editorial photography generated for Portlink Embark (Wave 2 catalog)',
  creator: 'Portlink AS (generated editorial asset)',
  license: 'Owned by Portlink AS for commercial publication',
  generatedAt: '2026-11-30',
}

const SOURCES = [
  // Cluster A: Maritime & Water
  {
    id: 'rib-boat-tours-hero',
    vertical: 'rib-boat-tours',
    slot: 'hero',
    originalFile: 'rib-boat-tours-hero.jpg',
    alt: 'Rigid inflatable boat cutting through deep blue Norwegian fjord water beneath steep misty granite cliffs',
    caption: 'RIB safari crossing a Norwegian fjord.',
    focus: { x: 0.58, y: 0.56 },
    provenance: WAVE1_PROVENANCE,
  },
  {
    id: 'rib-boat-tours-experience',
    vertical: 'rib-boat-tours',
    slot: 'experience',
    originalFile: 'rib-boat-tours-experience.jpg',
    alt: 'Passengers in flotation suits boarding a rigid inflatable boat at a timber harbour pontoon with a skipper checking the manifest',
    caption: 'Skipper checking guests aboard at the pontoon.',
    focus: { x: 0.5, y: 0.48 },
    provenance: WAVE1_PROVENANCE,
  },
  {
    id: 'boat-sightseeing-hero',
    vertical: 'boat-sightseeing',
    slot: 'hero',
    originalFile: 'boat-sightseeing-hero.jpg',
    alt: 'Modern Nordic sightseeing catamaran cruising through a deep-blue Norwegian fjord flanked by waterfalls and pine cliffs in morning sunlight',
    caption: 'Sightseeing catamaran cruising a Norwegian fjord.',
    focus: { x: 0.52, y: 0.56 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'boat-sightseeing-experience',
    vertical: 'boat-sightseeing',
    slot: 'experience',
    originalFile: 'boat-sightseeing-experience.jpg',
    alt: 'Passengers in wool coats and rain jackets standing on the upper open deck of a fjord sightseeing boat looking out across sunlit mountains',
    caption: 'Guests watching the fjord from the open upper deck.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'whale-watching-hero',
    vertical: 'whale-watching',
    slot: 'hero',
    originalFile: 'whale-watching-hero.jpg',
    alt: 'Dark whale-watching excursion vessel on steel-blue Arctic Norwegian waters with a humpback whale fluke rising against snow-dusted coastal peaks',
    caption: 'Arctic whale-watching boat with humpback fluke on the surface.',
    focus: { x: 0.52, y: 0.54 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'whale-watching-experience',
    vertical: 'whale-watching',
    slot: 'experience',
    originalFile: 'whale-watching-experience.jpg',
    alt: 'Travellers in insulated marine suits holding binoculars on the bow deck of a whale-watching boat while a marine guide points toward the Arctic horizon',
    caption: 'Marine guide spotting whales with guests on the bow deck.',
    focus: { x: 0.5, y: 0.44 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'kayak-tours-hero',
    vertical: 'kayak-tours',
    slot: 'hero',
    originalFile: 'kayak-tours-hero.jpg',
    alt: 'Four sea kayaks gliding across glassy Norwegian fjord water reflecting steep granite cliffs and snow patches in soft morning light',
    caption: 'Small sea-kayak pod gliding across still fjord water.',
    focus: { x: 0.5, y: 0.58 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'kayak-tours-experience',
    vertical: 'kayak-tours',
    slot: 'experience',
    originalFile: 'kayak-tours-experience.jpg',
    alt: 'Sea kayak guide in a drysuit helping two guests adjust spray skirts and paddles beside sea kayaks on a timber fjord pontoon',
    caption: 'Kayak guide fitting spray skirts before launching from the pontoon.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'fishing-charters-hero',
    vertical: 'fishing-charters',
    slot: 'hero',
    originalFile: 'fishing-charters-hero.jpg',
    alt: 'Rugged Nordic aluminium sport-fishing charter boat leaving a Lofoten harbour past red wooden rorbuer cabins and jagged coastal peaks',
    caption: 'Sport-fishing charter boat leaving a Lofoten harbour.',
    focus: { x: 0.5, y: 0.55 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'fishing-charters-experience',
    vertical: 'fishing-charters',
    slot: 'experience',
    originalFile: 'fishing-charters-experience.jpg',
    alt: 'Charter skipper in yellow foul-weather bib overalls assisting two bundled-up guests reeling in a sea-angling rod on the aft deck',
    caption: 'Skipper helping charter guests haul in a catch on the aft deck.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'sailing-charters-hero',
    vertical: 'sailing-charters',
    slot: 'hero',
    originalFile: 'sailing-charters-hero.jpg',
    alt: 'White Nordic cruising yacht under full sails tacking across deep navy Scandinavian coastal fjord waters with rocky islets in golden-hour light',
    caption: 'Cruising yacht under full sail in Scandinavian fjord waters.',
    focus: { x: 0.52, y: 0.52 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'sailing-charters-experience',
    vertical: 'sailing-charters',
    slot: 'experience',
    originalFile: 'sailing-charters-experience.jpg',
    alt: 'Four charter guests relaxing in wool blankets with warm mugs in a teak sailing cockpit while the skipper trims the mainsheet at sunset',
    caption: 'Charter guests enjoying a golden-hour fjord sail in the cockpit.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'floating-saunas-hero',
    vertical: 'floating-saunas',
    slot: 'hero',
    originalFile: 'floating-saunas-hero.jpg',
    alt: 'Dark charred-timber floating sauna with warm interior light and swim deck moored on calm Nordic fjord water',
    caption: 'Floating timber sauna moored on calm fjord water.',
    focus: { x: 0.52, y: 0.52 },
    provenance: WAVE1_PROVENANCE,
  },
  {
    id: 'floating-saunas-experience',
    vertical: 'floating-saunas',
    slot: 'experience',
    originalFile: 'floating-saunas-experience.jpg',
    alt: 'Cedar sauna benches looking out through a floor-to-ceiling glass window onto a wet plunge deck and Nordic fjord horizon',
    caption: 'Panoramic fjord view from inside a floating sauna.',
    focus: { x: 0.5, y: 0.48 },
    provenance: WAVE1_PROVENANCE,
  },

  // Cluster B: Arctic, Snow & Mountain
  {
    id: 'northern-lights-tours-hero',
    vertical: 'northern-lights-tours',
    slot: 'hero',
    originalFile: 'northern-lights-tours-hero.jpg',
    alt: 'Natural green aurora borealis ribbons arching over snow-covered Norwegian fjords above a dark expedition minibus on a snowy pullout',
    caption: 'Aurora ribbons arching above an Arctic expedition chase van.',
    focus: { x: 0.5, y: 0.48 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'northern-lights-tours-experience',
    vertical: 'northern-lights-tours',
    slot: 'experience',
    originalFile: 'northern-lights-tours-experience.jpg',
    alt: 'Five travellers in thermal winter suits gathered around a campfire in deep Arctic snow with warm cups as a guide points up at green northern lights',
    caption: 'Small-group aurora campfire pause under clear northern skies.',
    focus: { x: 0.5, y: 0.5 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'dog-sledding-hero',
    vertical: 'dog-sledding',
    slot: 'hero',
    originalFile: 'dog-sledding-hero.jpg',
    alt: 'Team of Alaskan huskies pulling a wooden sled and musher along a groomed snowy pine forest trail during pink-blue Arctic twilight',
    caption: 'Husky team running a groomed Arctic forest trail at twilight.',
    focus: { x: 0.52, y: 0.54 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'dog-sledding-experience',
    vertical: 'dog-sledding',
    slot: 'experience',
    originalFile: 'dog-sledding-experience.jpg',
    alt: 'Arctic kennel guide kneeling beside harnessed huskies in crisp snow while briefing two guests standing behind their wooden dog sled',
    caption: 'Kennel musher briefing guests beside harnessed huskies.',
    focus: { x: 0.5, y: 0.48 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'snowmobile-tours-hero',
    vertical: 'snowmobile-tours',
    slot: 'hero',
    originalFile: 'snowmobile-tours-hero.jpg',
    alt: 'Line of three touring snowmobiles following a lead guide across a sunlit frozen Finnmark plateau with sweeping snowdrifts',
    caption: 'Touring snowmobile convoy crossing a sunlit Arctic plateau.',
    focus: { x: 0.52, y: 0.56 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'snowmobile-tours-experience',
    vertical: 'snowmobile-tours',
    slot: 'experience',
    originalFile: 'snowmobile-tours-experience.jpg',
    alt: 'Expedition guide in insulated helmet showing a trail route map to four riders seated on parked snowmobiles at a snowy mountain viewpoint',
    caption: 'Trail guide reviewing the plateau route with riders before launch.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'glacier-hiking-tours-hero',
    vertical: 'glacier-hiking-tours',
    slot: 'hero',
    originalFile: 'glacier-hiking-tours-hero.jpg',
    alt: 'Roped-up party of glacier hikers wearing crampons and helmets crossing sculpted blue-white glacial ice ridges beneath dark Norwegian peaks',
    caption: 'Roped glacier team traversing blue alpine ice ridges.',
    focus: { x: 0.5, y: 0.52 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'glacier-hiking-tours-experience',
    vertical: 'glacier-hiking-tours',
    slot: 'experience',
    originalFile: 'glacier-hiking-tours-experience.jpg',
    alt: 'Certified mountain guide crouching on moraine rock beside a blue ice tongue fitting crampons and checking harnesses for three hikers',
    caption: 'Glacier guide fitting crampons and checking knots before stepping on ice.',
    focus: { x: 0.5, y: 0.48 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'rafting-tours-hero',
    vertical: 'rafting-tours',
    slot: 'hero',
    originalFile: 'rafting-tours-hero.jpg',
    alt: 'Yellow inflatable whitewater raft with six helmeted paddlers and a river guide splashing through foaming turquoise Norwegian river rapids',
    caption: 'Guided whitewater raft running foaming Nordic rapids.',
    focus: { x: 0.5, y: 0.54 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'rafting-tours-experience',
    vertical: 'rafting-tours',
    slot: 'experience',
    originalFile: 'rafting-tours-experience.jpg',
    alt: 'River rafting guide in wetsuit giving a paddle briefing on a timber riverside deck to six helmeted guests beside stacked rafts',
    caption: 'River trip leader briefing paddlers at the riverside put-in.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'ski-touring-hero',
    vertical: 'ski-touring',
    slot: 'hero',
    originalFile: 'ski-touring-hero.jpg',
    alt: 'Three backcountry ski tourers skinning uphill along a sunlit snow ridge overlooking deep blue Lyngen Alps fjord water below',
    caption: 'Backcountry ski team skinning uphill above an Arctic fjord.',
    focus: { x: 0.5, y: 0.52 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'ski-touring-experience',
    vertical: 'ski-touring',
    slot: 'experience',
    originalFile: 'ski-touring-experience.jpg',
    alt: 'Alpine ski guide reviewing terrain and snowpack conditions with three backcountry skiers paused at a sunlit mountain saddle above fjord peaks',
    caption: 'IFMGA ski guide reviewing terrain with a small touring group.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },

  // Cluster C: City, Food & Land
  {
    id: 'walking-tours-hero',
    vertical: 'walking-tours',
    slot: 'hero',
    originalFile: 'walking-tours-hero.jpg',
    alt: 'Small group of travellers strolling down a sunlit cobblestoned Nordic harbourfront alley lined with colourful painted timber warehouses',
    caption: 'Guided heritage group exploring historic harbourfront timber lanes.',
    focus: { x: 0.5, y: 0.54 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'walking-tours-experience',
    vertical: 'walking-tours',
    slot: 'experience',
    originalFile: 'walking-tours-experience.jpg',
    alt: 'Local heritage guide holding a notebook while introducing historic Nordic architecture to an attentive small group on a sunny square',
    caption: 'City guide introducing historic landmarks on a sunlit square.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'food-tours-hero',
    vertical: 'food-tours',
    slot: 'hero',
    originalFile: 'food-tours-hero.jpg',
    alt: 'Nordic culinary tasting spread with smoked salmon on rye, brown cheese and fjord oysters on crushed ice in a harbour food hall',
    caption: 'Nordic tasting table inside a harbourfront food hall.',
    focus: { x: 0.5, y: 0.52 },
    provenance: WAVE1_PROVENANCE,
  },
  {
    id: 'food-tours-experience',
    vertical: 'food-tours',
    slot: 'experience',
    originalFile: 'food-tours-experience.jpg',
    alt: 'Small group of five travellers gathered around an oak tasting counter while a local culinary guide introduces Nordic dishes',
    caption: 'Small-group tasting stop led by a local culinary guide.',
    focus: { x: 0.5, y: 0.44 },
    provenance: WAVE1_PROVENANCE,
  },
  {
    id: 'bike-tours-hero',
    vertical: 'bike-tours',
    slot: 'hero',
    originalFile: 'bike-tours-hero.jpg',
    alt: 'Group of five cyclists on sleek urban e-bikes riding along a scenic Scandinavian harbour waterfront promenade in crisp morning sunlight',
    caption: 'Guided e-bike group riding along a Scandinavian waterfront cycle path.',
    focus: { x: 0.5, y: 0.54 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'bike-tours-experience',
    vertical: 'bike-tours',
    slot: 'experience',
    originalFile: 'bike-tours-experience.jpg',
    alt: 'Cycling guide adjusting saddle height and handing helmets to guests beside a tidy rack of modern grey e-bikes outside a brick waterfront hub',
    caption: 'Guide fitting e-bikes and helmets at the waterfront hub.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'bus-day-tours-hero',
    vertical: 'bus-day-tours',
    slot: 'hero',
    originalFile: 'bus-day-tours-hero.jpg',
    alt: 'Clean dark-navy modern touring coach gliding along a dramatic winding Norwegian fjord mountain road with waterfalls and valley views',
    caption: 'Touring coach climbing a scenic Norwegian fjord valley pass.',
    focus: { x: 0.52, y: 0.56 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'bus-day-tours-experience',
    vertical: 'bus-day-tours',
    slot: 'experience',
    originalFile: 'bus-day-tours-experience.jpg',
    alt: 'Coach tour leader in a navy jacket welcoming a small line of travellers boarding a modern touring minibus at a sunlit harbourfront pier',
    caption: 'Tour leader welcoming day-trip guests aboard at the pier pickup.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'wildlife-photography-tours-hero',
    vertical: 'wildlife-photography-tours',
    slot: 'hero',
    originalFile: 'wildlife-photography-tours-hero.jpg',
    alt: 'Three wildlife photographers with telephoto lenses on tripods quietly observing a wild musk ox across misty Nordic highland tundra in morning light',
    caption: 'Small-group wildlife photographers tracking musk ox on highland tundra.',
    focus: { x: 0.5, y: 0.52 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'wildlife-photography-tours-experience',
    vertical: 'wildlife-photography-tours',
    slot: 'experience',
    originalFile: 'wildlife-photography-tours-experience.jpg',
    alt: 'Photography safari guide reviewing a camera viewfinder beside two bundled-up guests on a rocky Scandinavian coastal headland above a misty fjord',
    caption: 'Photo guide reviewing field compositions with two safari guests.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },

  // Cluster D: Venues & Adventure Parks
  {
    id: 'brewery-winery-tours-hero',
    vertical: 'brewery-winery-tours',
    slot: 'hero',
    originalFile: 'brewery-winery-tours-hero.jpg',
    alt: 'Stainless steel fermentation tanks and oak cider barrels inside a sunlit Nordic brick-and-timber brewhouse with tasting flights on an oak table',
    caption: 'Nordic brewhouse tasting table beside oak barrels and fermentation tanks.',
    focus: { x: 0.5, y: 0.54 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'brewery-winery-tours-experience',
    vertical: 'brewery-winery-tours',
    slot: 'experience',
    originalFile: 'brewery-winery-tours-experience.jpg',
    alt: 'Head brewer in an apron pouring golden craft cider samples into tasting glasses across a warm wooden bar for an attentive small group of visitors',
    caption: 'Head brewer pouring a guided tasting flight across the taproom bar.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'zipline-adventure-parks-hero',
    vertical: 'zipline-adventure-parks',
    slot: 'hero',
    originalFile: 'zipline-adventure-parks-hero.jpg',
    alt: 'Guest in climbing harness and helmet gliding along a high forest zipline spanning a sunlit Nordic pine canyon and emerald river gorge',
    caption: 'Climber crossing a sunlit Nordic pine canyon by zipline.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
  },
  {
    id: 'zipline-adventure-parks-experience',
    vertical: 'zipline-adventure-parks',
    slot: 'experience',
    originalFile: 'zipline-adventure-parks-experience.jpg',
    alt: 'Adventure park instructor checking harness carabiners and safety lanyards for three guests on a timber treetop platform in a Nordic pine forest',
    caption: 'Instructor checking harnesses on the treetop launch platform.',
    focus: { x: 0.5, y: 0.46 },
    provenance: WAVE2_PROVENANCE,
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
  assert.ok(meta.width >= 1264 && meta.height >= 848, `${item.id}: below minimum 1264x848 (${meta.width}x${meta.height})`)

  const widths = [...TARGET_WIDTHS.filter((w) => w < meta.width), meta.width]
  const derivatives = []

  for (const w of widths) {
    assert.ok(w <= meta.width, `${item.id}: refusing to upscale ${w} > ${meta.width}`)
    const budget = w <= 960 ? 180 * 1024 : 450 * 1024
    let bytes
    for (const q of [82, 78, 74, 70]) {
      bytes = await sharp(input)
        .resize({ width: w, withoutEnlargement: true })
        .webp({ quality: q, effort: 6 })
        .toBuffer()
      if (bytes.length <= budget) break
    }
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
