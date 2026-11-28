import type { ReactNode } from 'react'
import Link from 'next/link'
import { display, body } from '@/components/acquisition/fonts'
import CookieSettingsButton from '@/components/consent/CookieSettingsButton'
import SiteHeader from './SiteHeader'
import UnifiedMotion from './UnifiedMotion'
import PortlinkP from '@/components/brand/PortlinkP'
import ProductMark from '@/components/brand/ProductMark'
import PortlinkWordmark from '@/components/brand/PortlinkWordmark'
import { visitorScript } from '@/components/brand/visitor-script'
import '@/app/master-palette.css'
import './unified.css'

/*
 * Runs while the document is parsed, before the hero paints. Only when motion is allowed does it
 * set html[data-intro], which starts the CSS entrance (unified.css, "Staged entrance"); without
 * JavaScript, with reduced motion or with Motion off nothing is ever hidden. It also sets
 * html[data-showreel], which only the home showreel reads (components/showreel/showreel.css), so its
 * track and sticky stage exist from the first paint and never shift the page. The company page also
 * asks for the intro loader, once per browser session, cleared after it has played.
 */
const introScript = (loader: boolean) => `(function(){try{var d=document.documentElement;if(matchMedia('(prefers-reduced-motion: reduce)').matches||d.dataset.motion==='off')return;d.dataset.intro='play';d.dataset.showreel='1';${loader ? "if(!sessionStorage.getItem('pl-intro')){sessionStorage.setItem('pl-intro','1');d.dataset.introLoader='1';setTimeout(function(){delete d.dataset.introLoader},1200)}" : ''}}catch(e){}})()`

const scope = { 'data-unified': '', 'data-theme': 'light', className: `${display.variable} ${body.variable}` } as const

/**
 * The one footer of the new design. Four equal columns on the grid contract: the company, its
 * products, the home page's overview anchors and the company pages. `note` adds a page's own legal
 * line under it (the Grieg Connect trademark notice).
 */
export function UnifiedFooter({ note }: { note?: ReactNode }) {
  return (
    <footer className="unified-footer" data-ds-scope="brand">
      <div className="unified-wrap unified-footer-grid">
        <div>
          <Link href="/" className="unified-wordmark unified-footer-lockup" aria-label="Portlink home">
            <PortlinkWordmark height={36} ground="navy" />
          </Link>
          <p>Connected software for maritime operations.</p>
          <p>Portlink AS, Oslo, Norway</p>
        </div>
        <nav aria-label="Products"><Link href="/platform/"><ProductMark product="platform" ground="navy" size={18} label="Platform" /></Link><Link href="/embark/"><ProductMark product="embark" ground="navy" size={18} /></Link><Link href="/wheelhouse/"><ProductMark product="wheelhouse" ground="navy" size={18} /></Link><Link href="/portlink/">Port-call overview</Link></nav>
        <nav aria-label="Overview"><Link href="/#pain">Three products</Link><Link href="/#ecosystem">Roles on one call</Link><Link href="/#dashboard">Inside the platform</Link><Link href="/#access">Book a walkthrough</Link></nav>
        <nav aria-label="Company"><Link href="/team/#mission">Team &amp; ethos</Link><Link href="/contact/">Contact</Link><Link href="/privacy/">Privacy</Link><Link href="/#pilot">Pilot partnerships</Link><a href="https://www.linkedin.com/company/portlink-app/" target="_blank" rel="noopener noreferrer">LinkedIn</a><CookieSettingsButton /></nav>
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

export default function UnifiedShell({ children, loader = false, access = '#access', motion = true, footerNote, lang }: {
  children: ReactNode
  loader?: boolean
  /** Where "Book a walkthrough" goes: the page's own #access, or /#access on a page without one. */
  access?: string
  /** false leaves out Lenis and GSAP (the Seatrade pages stay a plain column). */
  motion?: boolean
  footerNote?: ReactNode
  lang?: string
}) {
  return (
    <div {...scope}>
      <script dangerouslySetInnerHTML={{ __html: introScript(loader) }} />
      {/* Brand contract: the visitor's stored colours and name, before first paint (visitor-script.ts). */}
      <script dangerouslySetInnerHTML={{ __html: visitorScript }} />
      {loader && <div className="u-loader" aria-hidden="true">
        <PortlinkP height={96} className="u-loader-p" />
      </div>}
      <div className="u-progress" aria-hidden="true"><span /></div>
      <SiteHeader access={access} />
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
