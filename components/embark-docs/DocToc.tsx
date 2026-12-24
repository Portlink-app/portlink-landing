'use client'

import { useEffect, useRef, useState } from 'react'
import type { DocHeading } from '@/lib/embark-docs'

export default function DocToc({
  headings,
  variant,
  label,
  summary,
  locale,
  contentLang,
}: {
  headings: DocHeading[]
  variant: 'desktop' | 'mobile'
  label: string
  summary: string
  locale: string
  /** Language of the headings themselves; marked when the article is English fallback inside another locale. */
  contentLang?: string
}) {
  const headingsLang = contentLang && contentLang !== locale ? contentLang : undefined
  const [activeId, setActiveId] = useState<string>('')
  const detailsRef = useRef<HTMLDetailsElement>(null)

  useEffect(() => {
    if (variant !== 'desktop' || headings.length === 0) return
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => Boolean(el))
    if (elements.length === 0) return

    const visible = new Set<string>()
    const pickActive = () => {
      for (const h of headings) {
        if (visible.has(h.id)) {
          setActiveId(h.id)
          return
        }
      }
      // Fallback: last heading whose top is above the upper reading band.
      let lastAbove = headings[0].id
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= 140) lastAbove = el.id
      }
      setActiveId(lastAbove)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        pickActive()
      },
      { rootMargin: '-96px 0px -60% 0px', threshold: 0 },
    )

    for (const el of elements) observer.observe(el)
    pickActive()

    return () => observer.disconnect()
  }, [headings, variant])

  if (headings.length === 0) return null

  if (variant === 'mobile') {
    return (
      <details ref={detailsRef} className="doc-toc-mobile" lang={locale}>
        <summary>{summary}</summary>
        <ol lang={headingsLang}>
          {headings.map((h) => (
            <li key={h.id}>
              <a
                href={`#${h.id}`}
                onClick={() => {
                  if (detailsRef.current) detailsRef.current.open = false
                }}
              >
                {h.text}
              </a>
            </li>
          ))}
        </ol>
      </details>
    )
  }

  return (
    <aside className="doc-toc" aria-label={label} lang={locale}>
      <p className="doc-toc-title">{label}</p>
      <ol lang={headingsLang}>
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={activeId === h.id ? 'location' : undefined}
              onClick={() => setActiveId(h.id)}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </aside>
  )
}
