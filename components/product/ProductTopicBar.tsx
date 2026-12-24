'use client'

import Link from 'next/link'
import { useLocale } from 'next-intl'
import { productSlug } from '@/components/acquisition/journey-content'
import { useProductSession } from '@/components/acquisition/ProductSession'
import { DEFAULT_LOCALE } from '@/lib/i18n/locales'

/* Copy per topic; the slug is a route segment, not a label. */
const TOPIC_LABELS: Record<string, string> = {
  planning: 'voyage and berth planning',
  coordination: 'quayside coordination',
  accounts: 'estimates and final accounts',
  departures: 'departures and guides',
  capacity: 'capacity and quay check-in',
  bookings: 'direct bookings',
}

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
  const label = TOPIC_LABELS[topicId] ?? topicId
  // The topic pages exist in English only, so the bar stays English and says so on other locales.
  const english = useLocale() === DEFAULT_LOCALE

  return (
    <div className="pp-topic-bar" lang={english ? undefined : 'en'}>
      <div className="pp-topic-bar-info">
        <strong>{title}:</strong>
        <span>{summary}</span>
      </div>
      <div className="pp-topic-bar-actions">
        <Link href={`/${slug}/${topicId}/`} className="pp-topic-link" hrefLang={english ? undefined : 'en'}>
          Read about {label} →
        </Link>
        <button
          type="button"
          className="pp-topic-modal-btn"
          onClick={(e) => s.open(topicId, e.currentTarget)}
        >
          Explore the {label} demo
        </button>
      </div>
    </div>
  )
}
