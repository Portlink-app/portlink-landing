import type { ReactNode } from 'react'
import Link from 'next/link'
import { display, body } from '@/components/acquisition/fonts'
import CookieSettingsButton from '@/components/consent/CookieSettingsButton'
import LanguagePicker from '@/components/i18n/LanguagePicker'
import LanguageSuggestion from '@/components/i18n/LanguageSuggestion'
import MotionToggleButton from './MotionToggleButton'
import SiteHeader from './SiteHeader'
import UnifiedMotion from './UnifiedMotion'
import ProductMark from '@/components/brand/ProductMark'
import PortlinkWordmark from '@/components/brand/PortlinkWordmark'
import { visitorScript } from '@/components/brand/visitor-script'
import { getActiveLocale, getServerTranslator } from '@/lib/i18n/request-locale'
import { localizeHref } from '@/lib/i18n/routing'
import '@/app/master-palette.css'
import './unified.css'

/*
 * Runs while the document is parsed, before the hero paints. Only when motion is allowed does it
 * set html[data-intro] (one-shot hero entrance), html[data-motion-ready] (live scroll-motion
 * layout such as CameraStage), and html[data-showreel] (home showreel track and sticky stage), so
 * layout exists from the first paint and never shifts the page. Without JavaScript, with reduced
 * motion or with Motion off nothing is ever hidden. No intro loader: the H1 is readable at first
 * paint on every route (fix phase step 7, ASSESSMENT C2).
 */
const introScript = `(function(){try{var d=document.documentElement;if(d.dataset.motion==='off'||(d.dataset.motion!=='on'&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;d.dataset.intro='play';d.dataset.motionReady='1';d.dataset.showreel='1'}catch(e){}})()`

const scope = { 'data-unified': '', 'data-theme': 'light', className: `${display.variable} ${body.variable}` } as const

/**
 * The one footer of the new design. Four equal columns on the grid contract: the company, its
 * products, the home page's overview anchors and the company pages. `note` adds a page's own legal
 * line under it (the Grieg Connect trademark notice).
 */
function FooterLink({ href, locale, children }: { href: string; locale: string; children: ReactNode }) {
  return <Link href={localizeHref(href, locale)}>{children}</Link>
}

export function UnifiedFooter({ note }: { note?: ReactNode }) {
  const locale = getActiveLocale()
  const tNav = getServerTranslator('nav', locale)
  const tCommon = getServerTranslator('common', locale)
  const lHref = (href: string) => localizeHref(href, locale)

  return (
    <footer className="unified-footer" data-ds-scope="brand" data-theme="dark">
      <div className="unified-wrap unified-footer-grid">
        <div>
          <Link href={lHref('/')} className="unified-wordmark unified-footer-lockup" aria-label={tNav('homeAria')}>
            <PortlinkWordmark height={36} ground="navy" />
          </Link>
          <p>{tNav('footerTagline')}</p>
          <p>{tNav('footerEntity')}</p>
          <div style={{ marginTop: 16 }}>
            <LanguagePicker variant="footer" />
          </div>
        </div>
        <nav aria-label={tNav('products')}>
          <p className="unified-footer-heading">{tNav('products')}</p>
          <Link href={lHref('/platform/')}><ProductMark product="platform" ground="navy" size={18} label="Platform" /></Link>
          <Link href={lHref('/embark/')}><ProductMark product="embark" ground="navy" size={18} /></Link>
          <Link href={lHref('/embark/for/')}>{tNav('embarkByTourType')}</Link>
          <Link href={lHref('/wheelhouse/')}><ProductMark product="wheelhouse" ground="navy" size={18} /></Link>
        </nav>
        <nav aria-label={tNav('exploreGroup')}>
          <p className="unified-footer-heading">{tNav('exploreGroup')}</p>
          <Link href={lHref('/#pain')}>{tNav('threeProducts')}</Link>
          <Link href={lHref('/#roles')}>{tNav('rolesOnOneCall')}</Link>
          <Link href={lHref('/#dashboard')}>{tNav('insideThePlatform')}</Link>
          <Link href={lHref('/resources/')}>Resources</Link>
          <Link href={lHref('/platform/guides/')}>Platform guides</Link>
          <Link href={lHref('/wheelhouse/guides/')}>Wheelhouse guides</Link>
          <Link href={lHref('/help/')}>{tNav('helpAndSupport')}</Link>
          <Link href={lHref('/embark/help/')}>{tNav('embarkHelpCenter')}</Link>
          <Link href={lHref('/embark/guides/')}>{tNav('operatorGuides')}</Link>
          <Link href={lHref('/#access')}>{tCommon('bookWalkthrough')}</Link>
        </nav>
        <nav aria-label={tNav('companyGroup')}>
          <p className="unified-footer-heading">{tNav('companyGroup')}</p>
          <FooterLink href="/customers/vela-nordic/" locale={locale}>Customer story: Vela</FooterLink>
          <FooterLink href="/team/#mission" locale={locale}>{tNav('teamAndEthos')}</FooterLink>
          <FooterLink href="/contact/" locale={locale}>{tNav('contact')}</FooterLink>
          <FooterLink href="/privacy/" locale={locale}>{tNav('privacy')}</FooterLink>
          <Link href={lHref('/#pilot')}>{tNav('pilotPartnerships')}</Link>
          <a href="https://www.linkedin.com/company/portlink-app/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <CookieSettingsButton />
          <MotionToggleButton />
        </nav>
        {note && <div className="unified-footer-note">{note}</div>}
      </div>
    </footer>
  )
}

/**
 * The shell's header and footer alone, for a page that keeps its own body and cannot take the whole
 * shell (`/harbour/`, whose own files sit behind check:harbour-isolation). `display: contents` keeps
 * the sticky header sticky to the page, while every `[data-unified]` rule still applies.
 */
export function UnifiedHeaderChrome({ access = '/#access' }: { access?: string }) {
  return <div {...scope} className={`${scope.className} unified-chrome`}><script dangerouslySetInnerHTML={{ __html: visitorScript }} /><SiteHeader access={access} /></div>
}
export function UnifiedFooterChrome() {
  return <div {...scope} className={`${scope.className} unified-chrome`}><UnifiedFooter /></div>
}

export default function UnifiedShell({ children, access = '#access', motion = true, footerNote, lang }: {
  children: ReactNode
  /** Where "Book a walkthrough" goes: the page's own #access, or /#access on a page without one. */
  access?: string
  /** false leaves out Lenis and GSAP (the Seatrade pages stay a plain column). */
  motion?: boolean
  footerNote?: ReactNode
  lang?: string
}) {
  return (
    <div {...scope}>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      {/* Brand contract: the visitor's stored colours and name, before first paint (visitor-script.ts). */}
      <script dangerouslySetInnerHTML={{ __html: visitorScript }} />
      <div className="u-progress" aria-hidden="true"><span /></div>
      <SiteHeader access={access} />
      <LanguageSuggestion />
      <main id="main" tabIndex={-1} lang={lang}>
        {children}
        {/* ConsentManager portals its banner here, in flow, so it never covers footer text. */}
        <div id="product-consent" className="unified-wrap" />
      </main>
      <UnifiedFooter note={footerNote} />
      {motion && <UnifiedMotion />}
    </div>
  )
}
