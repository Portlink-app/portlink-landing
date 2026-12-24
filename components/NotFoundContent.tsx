import Link from 'next/link'
import UnifiedShell from '@/components/unified/UnifiedShell'
import Hero from '@/components/unified/Hero'
import ProductMark from '@/components/brand/ProductMark'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'

/* Every unknown URL lands here, on the new design (finding E2): one way back to each product. */
export default function NotFoundContent() {
  const locale = getActiveLocale()
  const tCommon = getServerTranslator('common', locale)
  const tHome = getServerTranslator('home', locale)
  const tNav = getServerTranslator('nav', locale)
  const tCompany = getServerTranslator('company', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  return (
    <UnifiedShell access={lHref('/#access')}>
      <Hero
        access={lHref('/#access')}
        title={tCommon('notFoundTitle')}
        explore={{ href: lHref('/'), label: tCommon('notFoundHome') }}
        description={tCommon('notFoundBody')}
      />
      <section className="u-chapter" data-tone="surface" aria-labelledby="lost-title">
        <div className="unified-wrap">
          <div className="u-intro"><h2 id="lost-title">{tNav('exploreGroup')}</h2></div>
          <ul className="u-topic-index">
            <li><Link href={lHref('/platform/')}><strong><ProductMark product="platform" size={20} /></strong><span>{tHome('suitePlatformTitle')}</span></Link></li>
            <li><Link href={lHref('/embark/')}><strong><ProductMark product="embark" size={20} /></strong><span>{tHome('suiteEmbarkTitle')}</span></Link></li>
            <li><Link href={lHref('/wheelhouse/')}><strong><ProductMark product="wheelhouse" size={20} /></strong><span>{tHome('suiteWheelhouseTitle')}</span></Link></li>
            <li><Link href={lHref('/contact/')}><strong>{tNav('contact')}</strong><span>{tCompany('helpTalkCta')}</span></Link></li>
          </ul>
        </div>
      </section>
    </UnifiedShell>
  )
}
