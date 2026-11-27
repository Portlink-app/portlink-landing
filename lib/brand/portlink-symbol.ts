/** Berth Link, the Portlink public symbol (confirmed by David 27.11.2026). The sole geometry source for SVG and mesh generation. */
export const berthLink = {
  viewBox: [0, 0, 64, 64],
  tileRadius: 12,
  clearspace: 8,
  // [x, y, width, height]. Shared edges are intentional; union before extrusion.
  quay: [[8, 8, 24, 8], [8, 16, 8, 24], [8, 40, 24, 8]],
  vessel: [[32, 16, 24, 8], [48, 24, 8, 24], [32, 48, 24, 8]],
  gangway: [16, 24, 32, 8],
  extrusion: { near: -3, far: 3, bevel: 0.75, segments: 2, triangleLimit: 2000 },
  variants: {
    light: { tile: '#ffffff', ink: '#0a2342', link: '#176d7a' },
    dark: { tile: '#16191d', ink: '#eef0f3', link: '#5fd1e0' },
    brand: { tile: '#0a2342', ink: '#f2f5f9', link: '#5fd1e0' },
  },
} as const

export type SymbolVariant = keyof typeof berthLink.variants
type Rect = readonly [number, number, number, number]

export function symbolRectPath([x, y, width, height]: Rect): string {
  return `M${x} ${y}h${width}v${height}h-${width}Z`
}

/** Filled subpaths share exact pixel edges. No strokes, filters, fonts or external resources. */
export function portlinkSymbolSvg(variant: SymbolVariant, monochrome = false): string {
  const { tile, ink, link } = berthLink.variants[variant]
  const brackets = [...berthLink.quay, ...berthLink.vessel].map(symbolRectPath).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="Portlink"><rect width="64" height="64" rx="${berthLink.tileRadius}" fill="${tile}"/><path d="${brackets}" fill="${ink}"/><path d="${symbolRectPath(berthLink.gangway)}" fill="${monochrome ? ink : link}"/></svg>\n`
}

/** Eight-unit occupancy grid for union meshing. Never extrude overlapping source boxes. */
export function symbolCells(): readonly (readonly [number, number])[] {
  const cells: [number, number][] = []
  const rectangles = [...berthLink.quay, ...berthLink.vessel, berthLink.gangway]
  for (let y = 0; y < 64; y += 8) {
    for (let x = 0; x < 64; x += 8) {
      if (rectangles.some(([rx, ry, w, h]) => x >= rx && x < rx + w && y >= ry && y < ry + h)) cells.push([x, y])
    }
  }
  return cells
}
