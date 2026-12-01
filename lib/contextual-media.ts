import manifest from './contextual-media-manifest.json'
import { focusAttribute, focusObjectPosition } from './embark-verticals/media'

export type ContextualPhotoId = keyof typeof manifest.assets

export interface ContextualPhotoAsset {
  id: ContextualPhotoId
  kind: 'ots' | 'environment'
  persona: string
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
    uiScreenSource?: string
    verifiedAt: string
  }
  derivatives: readonly { src: string; width: number; height: number }[]
}

const entries = manifest.assets as Record<ContextualPhotoId, ContextualPhotoAsset>

export function getContextualPhoto(id: ContextualPhotoId): ContextualPhotoAsset {
  const entry = entries[id]
  if (!entry) throw new Error(`Missing contextual photo asset in contextual-media-manifest.json: ${id}`)
  return entry
}

export function contextualPhotoSrcSet(asset: ContextualPhotoAsset): string {
  return asset.derivatives.map((d) => `${d.src} ${d.width}w`).join(', ')
}

export { focusAttribute, focusObjectPosition }
