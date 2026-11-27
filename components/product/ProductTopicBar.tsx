'use client'

import Link from 'next/link'
import { productSlug } from '@/components/acquisition/journey-content'
import { useProductSession } from '@/components/acquisition/ProductSession'

/*
 * Topic deep-link bar. Its former sibling, the "Make it yours" section, was removed on 27.11.2026:
 * name and colour now live in the header's Your brand panel (components/brand/BrandPanel.tsx).
 */
export function ProductTopicBar({
  topicId,
  title,
  summary,
}: {
  topicId: string
  title: string
  summary: string
}) {
  const s = useProductSession()
  const slug = productSlug(s.product)

  return (
    <div className="pp-topic-bar">
      <div className="pp-topic-bar-info">
        <strong>{title}:</strong>
        <span>{summary}</span>
      </div>
      <div className="pp-topic-bar-actions">
        <Link href={`/${slug}/${topicId}/`} className="pp-topic-link">
          Read about {topicId} →
        </Link>
        <button
          type="button"
          className="pp-topic-modal-btn"
          onClick={(e) => s.open(topicId, e.currentTarget)}
        >
          Explore {topicId} demo
        </button>
      </div>
    </div>
  )
}
