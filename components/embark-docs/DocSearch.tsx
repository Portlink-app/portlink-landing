'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'

export interface DocSearchItem {
  href: string
  title: string
  description: string
  kind: 'help' | 'guides'
  categoryLabel: string
  keyword: string
}

export default function DocSearch({ items }: { items: DocSearchItem[] }) {
  const [query, setQuery] = useState('')
  const trimmed = query.trim().toLowerCase()

  const matches = useMemo(() => {
    if (!trimmed) return []
    const terms = trimmed.split(/\s+/).filter(Boolean)
    return items.filter((item) => {
      const hay = `${item.title} ${item.description} ${item.categoryLabel} ${item.keyword}`.toLowerCase()
      return terms.every((t) => hay.includes(t))
    })
  }, [items, trimmed])

  return (
    <div className="doc-search-wrap" role="search" aria-label="Search Embark help and guides">
      <label className="doc-search-label" htmlFor="embark-doc-search">
        Search help pages and guides
      </label>
      <div className="doc-search-row">
        <input
          id="embark-doc-search"
          type="search"
          className="doc-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search tours, Vipps, Stripe, departures, QR check-in..."
          autoComplete="off"
        />
        {trimmed ? (
          <button type="button" className="doc-search-clear" onClick={() => setQuery('')}>
            Clear
          </button>
        ) : null}
      </div>
      {trimmed ? (
        <>
          <p className="doc-search-status" aria-live="polite">
            {matches.length === 0
              ? `No articles matching "${query.trim()}".`
              : `${matches.length} ${matches.length === 1 ? 'article' : 'articles'} matching "${query.trim()}".`}
          </p>
          {matches.length > 0 ? (
            <ul className="doc-search-results">
              {matches.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>
                    <span className="doc-search-title">
                      <span>{item.title}</span>
                      <span className="doc-search-kind">{item.categoryLabel}</span>
                    </span>
                    <span className="doc-search-desc">{item.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
