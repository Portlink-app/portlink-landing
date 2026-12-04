/**
 * Portlink's own colours for the showreel's GPU work, read once at init from the CSS tokens in
 * app/master-palette.css (C6, brand contract): a Portlink colour change is one token edit, not GLSL
 * and Three.js edits. These are Portlink surfaces: they never read the visitor's --visitor-* values.
 * The fallback is the token's own value, used only if the stylesheet has not applied (it always has
 * by the time a canvas starts).
 */
const HEX = /^#([0-9a-f]{6})$/i

export function tokenHex(el: Element, name: string, fallback: string): string {
  const value = getComputedStyle(el).getPropertyValue(name).trim()
  return HEX.test(value) ? value.toLowerCase() : fallback
}

/** sRGB channels 0..1, as the shaders write them straight to gl_FragColor. */
export function tokenRgb(el: Element, name: string, fallback: string): [number, number, number] {
  const hex = tokenHex(el, name, fallback)
  return [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
}

/** Shader uniform -> token, with the token's value. */
export const SHADER_COLORS = {
  u_deep: ['--pl-gl-deep', '#040d1b'],
  u_navy: ['--pl-gl-navy', '#0a2342'],
  u_raised: ['--pl-gl-raised', '#1e3a5f'],
  u_cyan: ['--pl-gl-cyan', '#5fd1e0'],
  u_teal: ['--pl-gl-teal', '#176d7a'],
} as const
