/**
 * The visitor's brand colour, derived once into every value a page needs (brand contract, fix plan
 * step 6). The derived set is stored with the record (lib/acquisition-preferences.ts, record v2) so
 * the pre-paint script in UnifiedShell can apply it before first paint without doing colour math;
 * this module is the only place the math lives. Every text pair below is measured, never assumed:
 * - `fill` / `onFill`: the requested colour exactly, for small fills (badges, swatches), with black
 *   or white text, whichever reads better (>= 4.5:1 for any input). A light brand stays light (E11).
 * - `surface` / `onSurface`: large fills and accent rules. Chroma is clamped in OKLCH (C <= 0.2) so a
 *   neon request does not flood a region, and a near-white request is darkened until it shows on a
 *   white card (>= 1.35:1). `onSurface` is black or white (>= 4.5:1).
 * - `tint`: a faint wash of `surface` (12 % over white) for selected rows.
 * - `ink` / `onInk`: text, lines and controls on light grounds: darkened until >= 4.5:1 on white and
 *   on `tint`; white on top (>= 4.5:1 by construction).
 * - `inkOnDark` / `onInkOnDark`: the same role on Portlink's navy grounds: lightened until >= 4.5:1
 *   on both navies (E12); its text is navy.
 */
const HEX = /^#[0-9a-f]{6}$/i
type Rgb = [number, number, number]
const toRgb = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const toHex = (rgb: Rgb) => '#' + rgb.map(c => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')
const linear = (n: number) => { const c = n / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4 }
const gamma = (c: number) => 255 * (c <= .0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - .055)
export function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map(linear)
  return .2126 * r + .7152 * g + .0722 * b
}
export function contrastRatio(a: string, b: string) {
  const la = luminance(a), lb = luminance(b)
  return (Math.max(la, lb) + .05) / (Math.min(la, lb) + .05)
}
const mix = (from: Rgb, to: Rgb, t: number): Rgb => from.map((c, i) => c + (to[i] - c) * t) as Rgb
/** Move `hex` toward `target` in small steps until `ok` holds; the target always satisfies the bounds used here. */
function stepUntil(hex: string, target: Rgb, ok: (candidate: string) => boolean) {
  const rgb = toRgb(hex)
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const candidate = toHex(mix(rgb, target, Math.min(1, t)))
    if (ok(candidate)) return candidate
  }
  return toHex(target)
}
const BLACK: Rgb = [0, 0, 0], WHITE: Rgb = [255, 255, 255]
const bestText = (bg: string) => (contrastRatio(bg, '#000000') >= contrastRatio(bg, '#ffffff') ? '#000000' : '#ffffff')

/** OKLCH chroma clamp (Björn Ottosson's OKLab), keeping lightness and hue. */
function clampChroma(hex: string, max: number) {
  const [r, g, b] = toRgb(hex).map(linear)
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b)
  const m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b)
  const s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b)
  const L = .2104542553 * l + .793617785 * m - .0040720468 * s
  let A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s
  let B = .0259040371 * l + .7827717662 * m - .808675766 * s
  const C = Math.hypot(A, B)
  if (C <= max) return hex.toLowerCase()
  A *= max / C; B *= max / C
  const l2 = (L + .3963377774 * A + .2158037573 * B) ** 3
  const m2 = (L - .1055613458 * A - .0638541728 * B) ** 3
  const s2 = (L - .0894841775 * A - 1.291485548 * B) ** 3
  return toHex([
    gamma(4.0767416621 * l2 - 3.3077115913 * m2 + .2309699292 * s2),
    gamma(-1.2684380046 * l2 + 2.6097574011 * m2 - .3413193965 * s2),
    gamma(-.0041960863 * l2 - .7034186147 * m2 + 1.707614701 * s2),
  ])
}

/** Portlink's navy grounds (master palette); `inkOnDark` must read on both. */
export const DARK_GROUNDS = ['#0b1f33', '#0e284a'] as const

export function customerBrand(requested: string) {
  const effective = HEX.test(requested) ? requested.toLowerCase() : '#173b57'
  const fill = effective
  const surface = stepUntil(clampChroma(effective, 0.2), BLACK, c => contrastRatio(c, '#ffffff') >= 1.35)
  const tint = toHex(mix(toRgb(surface), WHITE, 0.88))
  const ink = stepUntil(surface, BLACK, c => contrastRatio(c, '#ffffff') >= 4.5 && contrastRatio(c, tint) >= 4.5)
  const inkOnDark = stepUntil(effective, WHITE, c => DARK_GROUNDS.every(g => contrastRatio(c, g) >= 4.5))
  return {
    requested, effective,
    fill, onFill: bestText(fill),
    surface, onSurface: bestText(surface), tint,
    ink, onInk: '#ffffff',
    inkOnDark, onInkOnDark: DARK_GROUNDS[0] as string,
    /** True when text and lines moved visibly away from the requested colour (the panel says so). */
    adjusted: contrastRatio(ink, effective) > 1.3,
  }
}

export type CustomerBrand = ReturnType<typeof customerBrand>
export type VisitorDerived = Pick<CustomerBrand, 'ink' | 'onInk' | 'inkOnDark' | 'onInkOnDark' | 'tint' | 'surface' | 'onSurface' | 'fill' | 'onFill'>
export const DERIVED_KEYS = ['ink', 'onInk', 'inkOnDark', 'onInkOnDark', 'tint', 'surface', 'onSurface', 'fill', 'onFill'] as const

export function deriveVisitor(color: string): VisitorDerived | null {
  if (!HEX.test(color)) return null
  const b = customerBrand(color)
  return Object.fromEntries(DERIVED_KEYS.map(k => [k, b[k]])) as VisitorDerived
}

/** CSS custom property per derived value; the pre-paint script and brandScope use this one table. */
export const VISITOR_VARS: Record<(typeof DERIVED_KEYS)[number], string> = {
  ink: '--visitor-ink', onInk: '--visitor-on-ink', inkOnDark: '--visitor-ink-on-dark', onInkOnDark: '--visitor-on-ink-on-dark',
  tint: '--visitor-tint', surface: '--visitor-surface', onSurface: '--visitor-on-surface', fill: '--visitor-fill', onFill: '--visitor-on-fill',
}

/**
 * The `--visitor-*` custom properties for a colour, or nothing when the visitor has not chosen one.
 * One caller (components/brand/useBrand.ts, applyVisitorBrand) writes them on <html>; a sample opts in
 * with `data-brand-scope` and the mapping rule in app/master-palette.css re-points its primary tokens.
 */
export function brandScope(brandColor: string): Record<string, string> | undefined {
  const d = deriveVisitor(brandColor)
  if (!d) return undefined
  return Object.fromEntries(DERIVED_KEYS.map(k => [VISITOR_VARS[k], d[k]]))
}
