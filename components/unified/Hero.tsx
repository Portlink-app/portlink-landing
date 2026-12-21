import type { CSSProperties, ReactNode } from 'react'
import ProductMark from '@/components/brand/ProductMark'
import type { ProductKey } from '@/lib/brand/product-marks'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'

export default function Hero({ title, description, explore, aside, children, company = false, product, access = '#access', more }: {
  title: string; description: string; explore: { href: string; label: string }; aside?: ReactNode; children?: ReactNode; company?: boolean; product?: ProductKey
  /** Where "Request a walkthrough" goes; /#access on a page without its own access section. */
  access?: string
  /** Further links in the action row (a topic page's way back to its product). */
  more?: ReactNode
}) {
  const locale = getActiveLocale()
  const tCommon = getServerTranslator('common', locale)
  const localizedAccess = localizeHref(access, locale)
  const localizedExplore = localizeHref(explore.href, locale)

  return (
    <section id="hero" className={`unified-wrap unified-hero ${company ? 'unified-hero-company' : ''} ${aside ? 'unified-hero--split' : ''}`}>
      <div className="unified-hero-top">
        <div className="unified-hero-copy">
          {product && <p className="unified-hero-product"><ProductMark product={product} size={32} /></p>}
          {/* Words in masks for the staged entrance; the text and its wrapping are unchanged. */}
          <h1>{title.split(' ').map((word, i, words) => <span key={i}><span className="u-w" style={{ '--i': i } as CSSProperties}><span>{word}</span></span>{i < words.length - 1 ? ' ' : ''}</span>)}</h1>
          <p className="lead">{description}</p>
          <div className="unified-actions">
            <a href={localizedAccess} className="commit-action" data-unified-primary>{tCommon('bookWalkthrough')}</a>
            <a href={localizedExplore} className="interactive-link">{explore.label}</a>
            {more}
          </div>
        </div>
        {aside && <div className="unified-hero-aside">{aside}</div>}
      </div>
      {children && <div className="unified-hero-evidence">{children}</div>}
    </section>
  )
}
