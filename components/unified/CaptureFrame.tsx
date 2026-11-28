/**
 * One way to put a product capture in a box (fix plan steps 2 and 3, surface rule).
 *
 * From 640 px the frame shows the capture at a readable scale: never narrower than the width at which
 * the capture's own text renders at 11 px (readableWidth), cropped to the box around a focus point.
 * A wide box shows more of the screen; a narrow one shows less of it, never a shrunk copy. Phones,
 * and captures too soft to be shown sharp at 2x (the 1x Wheelhouse masters), get the same records
 * as a coded surface instead (components/product/ProductSurface.tsx). Pure CSS: the server HTML is
 * the final layout, so nothing shifts on hydration. CameraStage pans by moving --fx/--fy.
 */
import type { CSSProperties, ReactNode } from 'react'
import ProductSurface from '@/components/product/ProductSurface'
import { evidenceSrcSet, readableWidth, isSharp, type ProductEvidence } from '@/lib/unified-media'
import './capture-frame.css'

export type Focus = { x: number; y: number }

export default function CaptureFrame({ asset, focus = asset.focus, frameRatio = 16 / 10, eager = false, children, className }: {
  asset: ProductEvidence
  /** Centre of the part of the capture to show, as fractions of its width and height. */
  focus?: Focus
  /** Width / height of the box from 640 px. */
  frameRatio?: number
  eager?: boolean
  /** Replaces the default <picture>, e.g. a Film; it is positioned the same way. */
  children?: ReactNode
  className?: string
}) {
  const rw = readableWidth(asset)
  const style = { '--rw': `${rw}px`, '--ar': asset.width / asset.height, '--frame-ar': frameRatio, '--fx': focus.x, '--fy': focus.y } as CSSProperties
  return (
    // data-capture publishes the registry's capture spec so scripts/check-rasters.mjs measures against it (one source).
    <div className={className ? `cap ${className}` : 'cap'} data-soft={isSharp(asset) ? undefined : ''} data-capture={`${asset.capture.cssWidth} ${asset.capture.textPx}`} style={style}>
      <div className="cap-raster">
        {children ?? <picture><source type="image/webp" srcSet={evidenceSrcSet(asset)} sizes={`(max-width: 639px) 1px, ${rw}px`} /><img src={asset.src} width={asset.width} height={asset.height} alt={asset.alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" /></picture>}
      </div>
      <div className="cap-surface"><ProductSurface surface={asset.surface} decorative={false} /></div>
    </div>
  )
}
