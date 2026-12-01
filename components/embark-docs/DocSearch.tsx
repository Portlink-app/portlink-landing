'use client'

import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { localizeHref } from '@/lib/i18n/routing'
import { isImeComposing, matchesMultiScriptQuery } from '@/lib/i18n/search'

export interface DocSearchItem {
  href: string
  title: string
  description: string
  kind: 'help' | 'guides'
  categoryLabel: string
  keyword: string
}

export default function DocSearch({ items }: { items: DocSearchItem[] }) {
  const locale = useLocale()
  const t = useTranslations('demos')
  const [query, setQuery] = useState('')
  const trimmed = query.trim()

  const matches = useMemo(() => {
    if (!trimmed) return []
    return items.filter((item) => {
      const hay = `${item.title} ${item.description} ${item.categoryLabel} ${item.keyword}`
      return matchesMultiScriptQuery(hay, trimmed, locale)
    })
  }, [items, trimmed, locale])

  return (
    <div className="doc-search-wrap" role="search" aria-label={t('docSearchAria')}>
      <label className="doc-search-label" htmlFor="embark-doc-search">
        {t('docSearchLabel')}
      </label>
      <div className="doc-search-row">
        <input
          id="embark-doc-search"
          type="search"
          className="doc-search-input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (isImeComposing(e)) return
            if (e.key === 'Escape' && query) {
              e.preventDefault()
              setQuery('')
            }
          }}
          placeholder={t('docSearchPlaceholder')}
          autoComplete="off"
        />
        {trimmed ? (
          <button type="button" className="doc-search-clear" onClick={() => setQuery('')}>
            {t('docSearchClear')}
          </button>
        ) : null}
      </div>
      {trimmed ? (
        <>
          <p className="doc-search-status" aria-live="polite">
            {matches.length === 0
              ? t('docSearchNoMatches', { query: trimmed })
              : t('docSearchMatches', { count: matches.length, query: trimmed })}
          </p>
          {matches.length > 0 ? (
            <ul className="doc-search-results">
              {matches.map((item) => (
                <li key={item.href}>
                  <Link href={localizeHref(item.href, locale)}>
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
