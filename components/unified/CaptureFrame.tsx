/**
 * One way to put a product capture in a box (fix plan steps 2 and 3, surface rule).
 *
 * From 640 px the frame shows the capture at a readable scale: never narrower than the width at which
 * the capture's own text renders at 11 px (readableWidth), cropped to the box around a focus point.
 * A wide box shows more of the screen; a narrow one shows less of it, never a shrunk copy. Phones,
 * and captures too soft to be shown sharp at 2x (the 1x Wheelhouse masters), get the same records
 * as a coded surface instead (components/product/ProductSurface.tsx). Pure CSS: the server HTML is
 * the final layout, so nothing shifts on hydration. CameraStage pans by moving --fx/--fy.
 *
 * BrandedCapture (brand contract, step 6): when the master is in lib/capture-names.ts, a name layer sits
 * on the image in the same coordinate box and shows the visitor's name over the workspace label, only
 * while html[data-visitor-named] is set. A Film passed as children gets no layer (the label moves).
 */
import type { CSSProperties, ReactNode } from 'react'
import ProductSurface from '@/components/product/ProductSurface'
import VisitorName from '@/components/brand/VisitorName'
import { captureName } from '@/lib/capture-names'
import { evidenceSrcSet, readableWidth, isSharp, type ProductEvidence } from '@/lib/unified-media'
import './capture-frame.css'

export type Focus = { x: number; y: number }
export type SpotlightRegion = { x: number; y: number; w: number; h: number }

/**
 * The `sizes` of a capture (fix plan step 8, B12). The image renders max(box, readable width) wide,
 * so that is what it declares. Lazy images lead with `auto`: the browser then uses the laid-out
 * width, whatever the column (HTML `sizes=auto`, Chromium 126+). The rest is the fallback for
 * engines without `auto` and for the eager camera image: the box from its column span on the grid
 * contract (`--landing-container` 1 280, 32 px gutters, 24 px gaps from 1024; one column below), capped
 * at `maxPx` for phone frames. Below 640 px (and below 1 120 px container width for wide captures)
 * the raster is hidden behind its coded surface, so 1px.
 */
export function captureSizes(rw: number, { span = 12, maxPx, eager = false }: { span?: number; maxPx?: number; eager?: boolean } = {}): string {
  const cap = (box: string) => (maxPx ? `min(${maxPx}px, ${box})` : box)
  const wide = span >= 12 ? 'min(1280px, 100vw - 64px)' : `calc((min(1280px, 100vw - 64px) + 24px) * ${span} / 12 - 24px)`
  const list = rw > 600
    ? `(max-width: 1023px) 1px, max(${rw}px, ${cap(wide)})`
    : `(max-width: 639px) 1px, (max-width: 1023px) max(${rw}px, ${cap('100vw - 64px')}), max(${rw}px, ${cap(wide)})`
  return eager ? list : `auto, ${list}`
}

export default function CaptureFrame({ asset, focus = asset.focus, spotlight, frameRatio = 16 / 10, eager = false, span = 12, maxPx, children, className }: {
  asset: ProductEvidence
  /** Centre of the part of the capture to show, as fractions of its width and height. */
  focus?: Focus
  /** Optional highlighted UI region (fractions of the master), animated by CameraStage. */
  spotlight?: SpotlightRegion
  /** Width / height of the box from 640 px. */
  frameRatio?: number
  eager?: boolean
  /** Grid columns (of 12) the frame spans from 1024 px, for the `sizes` fallback. */
  span?: number
  /** The frame's own maximum width in CSS px (phone frames), for the `sizes` fallback. */
  maxPx?: number
  /** Replaces the default <picture>, e.g. a Film; it is positioned the same way. */
  children?: ReactNode
  className?: string
}) {
  const rw = readableWidth(asset)
  const wideCapture = rw > 600
  const name = captureName(asset.src)
  const style = {
    '--rw': `${rw}px`,
    '--ar': asset.width / asset.height,
    '--frame-ar': frameRatio,
    '--fx': focus.x,
    '--fy': focus.y,
    ...(spotlight ? { '--sx': spotlight.x, '--sy': spotlight.y, '--sw': spotlight.w, '--sh': spotlight.h } : {}),
  } as CSSProperties
  return (
    // data-capture publishes the registry's capture spec so scripts/check-rasters.mjs measures against it (one source).
    <div
      className={className ? `cap ${className}` : 'cap'}
      data-soft={isSharp(asset) ? undefined : ''}
      data-cap-wide={wideCapture ? '' : undefined}
      data-capture={`${asset.capture.cssWidth} ${asset.capture.textPx}`}
      style={style}
    >
      <div className="cap-raster">
        {!children && name && (
          <div className="cap-names" aria-hidden="true">
            <span className="cap-name" style={{ '--nx': name.x / asset.width, '--ny': name.y / asset.height, '--nw': name.w / asset.width, '--nh': name.h / asset.height, '--nfs': name.text / asset.width, '--npad': 6 / asset.width, background: name.bg, color: name.fg } as CSSProperties}>
              <VisitorName fallback={name.sample} />
            </span>
          </div>
        )}
        {spotlight && (
          <div className="cap-spotlight-layer" aria-hidden="true">
            <span className="cap-spotlight" />
          </div>
        )}
        {children ?? <picture><source type="image/webp" srcSet={evidenceSrcSet(asset)} sizes={captureSizes(rw, { span, maxPx, eager })} /><img src={asset.src} width={asset.width} height={asset.height} alt={asset.alt} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" /></picture>}
      </div>
      <div className="cap-surface"><ProductSurface surface={asset.surface} decorative={false} phone={asset.capture.cssWidth <= 420} /></div>
    </div>
  )
}
