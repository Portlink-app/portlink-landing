/**
 * Customer brand slot only. Requested primary is preserved (`effective`); text adapts for contrast.
 *
 * Derived values for re-theming coded product samples with a visitor's colour (BrandPanel,
 * 27.11.2026). The requested colour is never used for text; every pair below is measured:
 * - `surface`: fill for brand regions. A near-white request is darkened until it stays visible
 *   on a white card (>= 1.35:1); every other request is kept as is.
 * - `onSurface`: black or white, whichever reads better on `surface` (>= 4.5:1 for any input).
 * - `tint`: a faint wash of the colour for selected rows (`surface` 12 % over white).
 * - `ink`: the colour darkened until it reads as text and as a control on both white and `tint`
 *   (>= 4.5:1), for accents, borders and selected states.
 * - `onInk`: foreground on `ink` (white, >= 4.5:1 by construction).
 */
const HEX = /^#[0-9a-f]{6}$/i
type Rgb = [number, number, number]
const toRgb = (hex: string): Rgb => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as Rgb
const toHex = (rgb: Rgb) => '#' + rgb.map(c => Math.round(Math.min(255, Math.max(0, c))).toString(16).padStart(2, '0')).join('')
const linear = (n: number) => { const c = n / 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4 }
export function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map(linear)
  return .2126 * r + .7152 * g + .0722 * b
}
export function contrastRatio(a: string, b: string) {
  const la = luminance(a), lb = luminance(b)
  return (Math.max(la, lb) + .05) / (Math.min(la, lb) + .05)
}
const mix = (from: Rgb, to: Rgb, t: number): Rgb => from.map((c, i) => c + (to[i] - c) * t) as Rgb
/** Darken `hex` toward black in small steps until `ok` holds. Black always satisfies the bounds used here. */
function darkenUntil(hex: string, ok: (candidate: string) => boolean) {
  const rgb = toRgb(hex)
  for (let t = 0; t <= 1.0001; t += 0.02) {
    const candidate = toHex(mix(rgb, [0, 0, 0], Math.min(1, t)))
    if (ok(candidate)) return candidate
  }
  return '#000000'
}

export function customerBrand(requested: string) {
  const effective = HEX.test(requested) ? requested.toLowerCase() : '#173b57'
  const black = contrastRatio(effective, '#000000'), white = contrastRatio(effective, '#ffffff')
  const surface = darkenUntil(effective, c => contrastRatio(c, '#ffffff') >= 1.35)
  const onSurface = contrastRatio(surface, '#000000') >= contrastRatio(surface, '#ffffff') ? '#000000' : '#ffffff'
  const tint = toHex(mix(toRgb(surface), [255, 255, 255], 0.88))
  const ink = darkenUntil(surface, c => contrastRatio(c, '#ffffff') >= 4.5 && contrastRatio(c, tint) >= 4.5)
  return {
    requested, effective,
    foreground: black >= white ? '#000000' : '#ffffff', contrast: Math.max(black, white),
    surface, onSurface, tint, ink, onInk: '#ffffff',
  }
}

export type CustomerBrand = ReturnType<typeof customerBrand>

/**
 * CSS custom properties for a coded sample root. Overrides the master-palette primary tokens the
 * home scenes and Wheelhouse sample already read, plus `--visitor-*` for the product samples
 * (product.css, "Visitor brand"). Returns nothing when the visitor has not chosen a colour, so every
 * sample keeps its designed default.
 */
export function brandScope(brandColor: string): Record<string, string> | undefined {
  if (!HEX.test(brandColor)) return undefined
  const b = customerBrand(brandColor)
  return {
    '--ds-primary': b.ink, '--ds-on-primary': b.onInk, '--ds-primary-ink': b.onInk, '--ds-primary-faint': b.tint,
    '--ds-accent-subtle': b.tint,
    '--visitor': b.surface, '--visitor-fg': b.onSurface, '--visitor-ink': b.ink, '--visitor-on-ink': b.onInk, '--visitor-tint': b.tint,
  }
}
