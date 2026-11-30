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

/**
 * Computes an object-position string that centres the declared focal point in a cover crop,
 * matching the focal-point convention across Portlink landing pages.
 */
export function focusObjectPosition(focus: { x: number; y: number }): string {
  const x = Math.round(focus.x * 100)
  const y = Math.round(focus.y * 100)
  return `${x}% ${y}%`
}

export function focusAttribute(focus: { x: number; y: number }): string {
  return `${Math.round(focus.x * 100)} ${Math.round(focus.y * 100)}`
}
