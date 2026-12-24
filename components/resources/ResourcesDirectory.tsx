'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import type { GuideProduct, TopicId } from '@/lib/guides'

export interface ResourceGuideCardItem {
  href: string
  title: string
  description: string
  product: GuideProduct
  productLabel: string
  topic: TopicId
  topicLabel: string
  authorName: string
  minutesLabel: string
  publishedLabel: string
  lang: string
  photoSrc: string
  photoSrcSet: string
  photoWidth: number
  photoHeight: number
  photoObjectPosition: string
  photoFocus: string
}

interface FilterOption<T extends string> {
  id: T
  label: string
}

export default function ResourcesDirectory({
  items,
  products,
  topics,
  activeLocale,
}: {
  items: ResourceGuideCardItem[]
  products: readonly FilterOption<GuideProduct>[]
  topics: readonly FilterOption<TopicId>[]
  activeLocale: string
}) {
  const [selectedProduct, setSelectedProduct] = useState<'all' | GuideProduct>('all')
  const [selectedTopic, setSelectedTopic] = useState<'all' | TopicId>('all')

  const filtered = useMemo(
    () =>
      items.filter((item) => {
        if (selectedProduct !== 'all' && item.product !== selectedProduct) return false
        if (selectedTopic !== 'all' && item.topic !== selectedTopic) return false
        return true
      }),
    [items, selectedProduct, selectedTopic],
  )

  const hasFilter = selectedProduct !== 'all' || selectedTopic !== 'all'
  /* Filter chrome exists in English only; inside a translated page it is marked as English (WCAG 3.1.2). */
  const en = activeLocale === 'en' ? undefined : 'en'

  return (
    <div>
      <div className="res-filters" role="region" aria-label="Filter guides" lang={en}>
        <div className="res-filter-group" role="group" aria-label="Filter by product">
          <span className="res-filter-label">Product</span>
          <button
            type="button"
            className="res-filter-btn"
            aria-pressed={selectedProduct === 'all'}
            onClick={() => setSelectedProduct('all')}
          >
            All products
          </button>
          {products.map((p) => (
            <button
              key={p.id}
              type="button"
              className="res-filter-btn"
              aria-pressed={selectedProduct === p.id}
              onClick={() => setSelectedProduct(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="res-filter-group" role="group" aria-label="Filter by topic">
          <span className="res-filter-label">Topic</span>
          <button
            type="button"
            className="res-filter-btn"
            aria-pressed={selectedTopic === 'all'}
            onClick={() => setSelectedTopic('all')}
          >
            All topics
          </button>
          {topics.map((t) => (
            <button
              key={t.id}
              type="button"
              className="res-filter-btn"
              aria-pressed={selectedTopic === t.id}
              onClick={() => setSelectedTopic(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="res-filter-status" aria-live="polite" lang={en}>
        <span>
          Showing {filtered.length} {filtered.length === 1 ? 'guide' : 'guides'}
        </span>
        {hasFilter ? (
          <button
            type="button"
            className="res-reset-btn"
            onClick={() => {
              setSelectedProduct('all')
              setSelectedTopic('all')
            }}
          >
            Clear filters
          </button>
        ) : null}
      </div>

      {filtered.length > 0 ? (
        <ul className="doc-guide-grid">
          {filtered.map((item, index) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className="doc-guide-card"
                lang={item.lang !== activeLocale ? item.lang : undefined}
              >
                <span className="doc-card-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.photoSrc}
                    srcSet={item.photoSrcSet}
                    sizes="(min-width: 1024px) 46vw, 95vw"
                    width={item.photoWidth}
                    height={item.photoHeight}
                    alt=""
                    loading={index < 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    data-focus={item.photoFocus}
                    style={{ objectPosition: item.photoObjectPosition }}
                  />
                </span>
                <div className="doc-guide-card-body">
                  <span className="doc-guide-meta">
                    {item.productLabel} · {item.topicLabel}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <span className="doc-guide-meta">
                    {item.authorName} · {item.minutesLabel} · <span className="doc-guide-date">{item.publishedLabel}</span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="res-empty-state" lang={en}>
          <h3>No published guides match this filter yet</h3>
          <p>
            New guides for Portlink Platform and Wheelhouse are in preparation. Clear the active
            filters to browse all published guides.
          </p>
          <div className="doc-cta-actions">
            <button
              type="button"
              className="commit-action"
              onClick={() => {
                setSelectedProduct('all')
                setSelectedTopic('all')
              }}
            >
              Show all published guides
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
