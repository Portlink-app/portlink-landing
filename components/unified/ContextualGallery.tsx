import Link from 'next/link'
import {
  contextualPhotoSrcSet,
  focusAttribute,
  focusObjectPosition,
  getContextualPhoto,
  type ContextualPhotoId,
} from '@/lib/contextual-media'

export interface ContextualGalleryItem {
  id: ContextualPhotoId
  role?: string
  caption?: string
  href?: string
  linkLabel?: string
}

interface ContextualGalleryProps {
  id: string
  heading: string
  lead: string
  items: readonly ContextualGalleryItem[]
  tone?: 'surface'
}

export default function ContextualGallery({ id, heading, lead, items, tone }: ContextualGalleryProps) {
  return (
    <section
      id={id}
      className="u-chapter"
      data-tone={tone}
      aria-labelledby={`${id}-title`}
    >
      <div className="unified-wrap">
        <div className="u-intro">
          <h2 id={`${id}-title`}>{heading}</h2>
          <p>{lead}</p>
        </div>
        <div className="u-context-grid">
          {items.map((item) => {
            const photo = getContextualPhoto(item.id)
            const roleLabel = item.role ?? photo.persona
            const captionText = item.caption ?? photo.caption
            return (
              <figure key={item.id} className="u-context-card">
                <div className="u-context-frame" data-focus={focusAttribute(photo.focus)}>
                  <picture>
                    <source
                      type="image/webp"
                      srcSet={contextualPhotoSrcSet(photo)}
                      sizes="(min-width: 768px) 50vw, 95vw"
                    />
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      data-focus={focusAttribute(photo.focus)}
                      style={{ objectPosition: focusObjectPosition(photo, 3 / 2) }}
                    />
                  </picture>
                </div>
                <figcaption className="u-context-caption">
                  <span className="u-context-role">{roleLabel}</span>
                  <p>{captionText}</p>
                  {item.href && item.linkLabel ? (
                    <p className="u-context-action">
                      <Link href={item.href} className="interactive-link">
                        {item.linkLabel}
                      </Link>
                    </p>
                  ) : null}
                </figcaption>
              </figure>
            )
          })}
        </div>
      </div>
    </section>
  )
}
