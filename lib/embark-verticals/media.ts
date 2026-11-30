import manifest from './media-manifest.json'
import type { VerticalPhotoAsset } from './types'

export interface VerticalMediaManifestEntry {
  id: string
  vertical: string
  slot: 'hero' | 'experience'
  src: string
  originalSrc: string
  width: number
  height: number
  sha256: string
  alt: string
  caption: string
  focus: { x: number; y: number }
  provenance: {
    source: string
    sourceUrl: string
    creator: string
    camera: string
    license: string
    verifiedAt: string
  }
  derivatives: readonly { src: string; width: number; height: number }[]
}

const entries = manifest.assets as Record<string, VerticalMediaManifestEntry>

export function getVerticalPhoto(key: string): VerticalPhotoAsset {
  const entry = entries[key]
  if (!entry) throw new Error(`Missing vertical photo asset in media-manifest.json: ${key}`)
  return {
    id: entry.id,
    src: entry.src,
    width: entry.width,
    height: entry.height,
    alt: entry.alt,
    caption: entry.caption,
    focus: entry.focus,
    derivatives: entry.derivatives,
  }
}

export function verticalPhotoSrcSet(asset: VerticalPhotoAsset): string {
  return asset.derivatives.map((d) => `${d.src} ${d.width}w`).join(', ')
}

function centreAxisInCover(focusPct: number, visibleShare: number): number {
  if (visibleShare >= 0.999) return focusPct
  const offset = Math.min(Math.max(focusPct / 100 - visibleShare / 2, 0), 1 - visibleShare)
  return (offset / (1 - visibleShare)) * 100
}

/**
 * Computes an object-position string that centres the declared focal point inside a cover crop
 * of the given container aspect ratio, clamped to the photo edges (rule cover-focus).
 */
export function focusObjectPosition(
  photo: Pick<VerticalPhotoAsset, 'focus' | 'width' | 'height'>,
  frameAspect = 3 / 2,
): string {
  const fx = Math.round(photo.focus.x * 100)
  const fy = Math.round(photo.focus.y * 100)
  const cw = frameAspect
  const ch = 1
  const scale = Math.max(cw / photo.width, ch / photo.height)
  const vx = cw / (photo.width * scale)
  const vy = ch / (photo.height * scale)
  const x = Number(centreAxisInCover(fx, vx).toFixed(2))
  const y = Number(centreAxisInCover(fy, vy).toFixed(2))
  return `${x}% ${y}%`
}

export function focusAttribute(focus: { x: number; y: number }): string {
  return `${Math.round(focus.x * 100)} ${Math.round(focus.y * 100)}`
}
