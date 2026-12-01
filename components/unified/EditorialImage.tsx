/* eslint-disable @next/next/no-img-element */
import { focusAttribute, focusObjectPosition, type EditorialPhoto } from '@/lib/editorial-media'

/**
 * Responsive cover photograph with WebP derivatives (640/960/1440), explicit focal point
 * (`data-focus`) and computed `object-position` centering the focal point for the target frame
 * aspect ratio (`check:rasters` + `website-verify` cover-focus).
 */
export default function EditorialImage({
  photo,
  sizes,
  aspect = 3 / 2,
  eager = false,
  decorative = false,
  className,
}: {
  photo: EditorialPhoto
  sizes: string
  aspect?: number
  eager?: boolean
  decorative?: boolean
  className?: string
}) {
  const focus = focusAttribute(photo.focus)
  return (
    <span className={className} data-focus={focus}>
      <picture>
        <source type="image/webp" srcSet={photo.srcSet} sizes={sizes} />
        <img
          src={photo.src}
          alt={decorative ? '' : photo.alt}
          width={photo.width}
          height={photo.height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          data-focus={focus}
          style={{ objectPosition: focusObjectPosition(photo, aspect) }}
        />
      </picture>
    </span>
  )
}
