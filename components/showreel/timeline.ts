/**
 * Showreel timeline (DIRECTION.md, "Company home: the showreel"; PLAN-2026-11-27.md section 5).
 *
 * The whole home showreel is one scroll value p (0 to 1 across the track). Every animated value is
 * a pure function of p, so the driver reads p once per frame and writes styles; nothing re-renders.
 * The choreography and its timing follow the :4330 showreel David approved; the code is Portlink's
 * own. Its geometry is changed so nothing ever animates width or height: the hero card shrinks by
 * clip and the masks grow by transform, which is what keeps layout shift at zero.
 *
 * p maps onto a virtual axis v (0 to V_MAX = 4000). Chapters, in v:
 *   0 to 2000    hero card, carousel turn, the dive into the Portlink P (as g = v / 2000)
 *   1600 to 3100 products rail
 *   2575 to 3175 the camera turns and arrives at the finale while the rail leaves (2680 to 3100);
 *                the finale copy reads from 30 % of the arrival, then the finale holds to the end
 * Re-timed in fix step 3 (ASSESSMENT B10, B11): the flight's screenshot tiles are gone and the
 * arrival starts as the rail leaves, so no resting frame is an empty navy screen. The track
 * publishes V_MAX (data-sr-vmax) for the evidence and raster tools.
 */

export const PERSP = 1500
export const V_MAX = 4000
const G_MAX = 2000
const RAIL_START = 1600
const RAIL_LEN = 1500
const RAIL_END = RAIL_START + RAIL_LEN
const FLIGHT_START = RAIL_START + 0.65 * RAIL_LEN
const FLIGHT_LEN = 600
const ARRIVE_START = FLIGHT_START
const ARRIVE_LEN = 600

const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const smooth = (t: number) => t * t * (3 - 2 * t)
const inOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

export type Letter = { y: number; blur: number; opacity: number }

export type Frame = ReturnType<typeof sample>

/** Everything the stage needs at progress p. Lengths are unitless; the driver names the unit. */
export function sample(p: number) {
  const v = clamp01(p) * V_MAX
  const g = clamp01(v / G_MAX)
  const turn = clamp01(g / (2 / 15)) // hero card turns into the first carousel slot
  const open = clamp01((g - 0.1) / 0.05) // carousel opens to its radius
  const spin = clamp01((g - 0.15) / 0.25) // carousel turns -270 degrees
  const dive = clamp01((g - 0.4) / 0.35) // carousel flies back, the camera dives into the P
  const fly = dive * dive

  const rail = clamp01((v - RAIL_START) / RAIL_LEN)
  const railEnter = smooth(clamp01(rail / 0.267))
  const railPan = clamp01((rail - 0.267) / 0.453)
  const railExit = smooth(clamp01((rail - 0.72) / 0.28))

  const flight = clamp01((v - FLIGHT_START) / FLIGHT_LEN)
  const arrive = inOutCubic(clamp01((v - ARRIVE_START) / ARRIVE_LEN))
  const arriveRaw = clamp01((v - ARRIVE_START) / ARRIVE_LEN)
  const flying = v > FLIGHT_START


  const slideIn = clamp01((v - RAIL_START) / 400)
  return {
    v, g, turn, open, spin, fly,
    heroCopy: Math.max(0, 1 - turn * 1.9),
    heroPan: -turn * 100,
    tilt: 1 - turn,
    heroVisible: g < 0.75,
    cardRotate: turn * 90,
    sideScale: Math.max(open, 0.0001),
    sidesVisible: open > 0,
    companyCardOpacity: 1 - slideIn,
    // The company card's line leaves as the dive starts, so the growing P never lies over text.
    companyLead: 1 - smooth(clamp01((g - 0.4) / 0.04)),
    carouselCta: smooth(clamp01((turn - 0.9) / 0.1)) * (1 - smooth(clamp01((g - 0.4) / 0.06))),
    carouselRotate: spin * -270,
    // The marquee arrives once the card has turned into its slot, so it never meets the hero copy.
    // ...and leaves as the dive starts, so it never runs across the growing mark.
    marqueeOpacity: smooth(clamp01((turn - 0.7) / 0.3)) * (1 - smooth(clamp01((g - 0.4) / 0.06))),
    marqueeBlur: (1 - smooth(clamp01((turn - 0.7) / 0.3))) * 20,
    backdrop: clamp01((0.75 - g) / 0.03),
    // The P mask on the company card: 8 units tall at rest, then the camera goes into its stem.
    // Cubic, so the solid stem covers the whole stage by g 0.645 (1440x900 and 390x844, 15 % margin),
    // before any record letter is visible.
    maskSize: 8 + Math.pow(dive, 3) * 2800,
    panelRise: smooth(slideIn) * 100,
    recordCopy: smooth(clamp01((g - 0.69) / 0.08)),
    glow: Math.min(clamp01((v - 1200) / 350), 1 - clamp01((v - 2900) / 350)),
    railActive: v > RAIL_START && v < RAIL_END,
    railY: (1 - railEnter) * 100,
    railX: -railExit * 130,
    railScale: 1 - railExit * 0.62,
    railPan,
    rigX: flying ? -250 * Math.sin((flight * Math.PI) / 2) : 0,
    rigY: flying ? -100 * (1 - Math.cos((flight * Math.PI) / 2)) : 0,
    rigZ: flying ? 2250 * arrive : 0,
    finaleVisible: flying,
    finaleRadius: flying ? 30 * (1 - arrive) : 30,
    finaleCopy: smooth(clamp01((arriveRaw - 0.3) / 0.4)),
    finaleFrame: smooth(clamp01((arriveRaw - 0.8) / 0.2)),
    assemble: clamp01((arriveRaw - 0.15) / 0.75),
    live: {
      hero: g < 0.8,
      glow: v > 1000 && v < RAIL_END + 350,
      rail: v > RAIL_START - 600 && v < RAIL_END + 350,
      finale: v > FLIGHT_START - 300,
      /** About three screens before the finale: the sculpture builds in idle slots while still off stage. */
      finalePrep: v > FLIGHT_START - 1100,
    },
  }
}

/** Counter-scale that keeps the fourth card's panel at screen size while the carousel flies back. */
export function panelScale(f: Frame, cqmin: number, radiusUnits: number, flybackUnits: number) {
  const flyZ = f.fly * flybackUnits * cqmin
  return (PERSP + flyZ - radiusUnits * cqmin) / PERSP
}

/** Hero headline: letters drop and blur out, the last letter first. */
export function heroLetter(f: Frame, index: number, total: number): Letter {
  const delay = ((total - 1 - index) / total) * 0.4
  const e = smooth(clamp01((f.turn - delay) / 0.6))
  return { y: e * 40, blur: e * 1.5, opacity: Math.max(0, 1 - e * 1.5) }
}

/** Carousel label: letters slide up late in the turn. */
export function labelLetter(f: Frame, index: number): Letter {
  const t = clamp01((f.turn - 0.45 - index * 0.005) / 0.45)
  return { y: (1 - smooth(t)) * 150, blur: (1 - t) * 1.5, opacity: t }
}

/** "One record. Ship and shore.": letters rise into focus once the frame is navy. */
export function recordLetter(f: Frame, index: number, total: number): Letter {
  const a = clamp01((f.g - 0.65) / 0.12)
  const inv = 1 - smooth(clamp01((a - (index / total) * 0.55) / 0.45))
  return { y: inv * 70, blur: inv * 2, opacity: Math.max(0, 1 - inv * 1.3) }
}

