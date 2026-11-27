/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from 'react'
import Link from 'next/link'
import { display, body } from '@/components/acquisition/fonts'
import CookieSettingsButton from '@/components/consent/CookieSettingsButton'
import SiteHeader from './SiteHeader'
import UnifiedMotion from './UnifiedMotion'
import { berthLink, symbolRectPath } from '@/lib/brand/portlink-symbol'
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

const { link } = berthLink.variants.brand

export default function UnifiedShell({ children, loader = false }: { children: ReactNode; loader?: boolean }) {
  return (
    <div data-unified data-theme="light" className={`${display.variable} ${body.variable}`}>
      <script dangerouslySetInnerHTML={{ __html: introScript(loader) }} />
      {loader && <div className="u-loader" aria-hidden="true">
        <svg viewBox="0 0 64 64"><path className="u-loader-quay" d={berthLink.quay.map(symbolRectPath).join('')} /><path className="u-loader-vessel" d={berthLink.vessel.map(symbolRectPath).join('')} /><path className="u-loader-gangway" d={symbolRectPath(berthLink.gangway)} fill={link} /></svg>
      </div>}
      <div className="u-progress" aria-hidden="true"><span /></div>
      <SiteHeader />
      <main id="main" tabIndex={-1}>
        {children}
        {/* ConsentManager portals its banner here, in flow, so it never covers footer text. */}
        <div id="product-consent" className="unified-wrap" />
      </main>
      <footer className="unified-footer" data-ds-scope="brand">
        <div className="unified-wrap unified-footer-grid">
          <div>
            <Link href="/" className="unified-wordmark unified-footer-lockup" aria-label="Portlink home">
              <img src="/brand/portlink-symbol-brand.svg" width={48} height={48} alt="" />Portlink
            </Link>
            <p>Connected software for maritime operations.</p>
            <p>Portlink AS, Oslo, Norway</p>
          </div>
          <nav aria-label="Products"><Link href="/platform/">Platform</Link><Link href="/embark/">Embark</Link><Link href="/wheelhouse/">Wheelhouse</Link><Link href="/portlink/">Port-call overview</Link></nav>
          <nav aria-label="Company"><Link href="/team/#mission">Team &amp; ethos</Link><Link href="/contact/">Contact</Link><Link href="/privacy/">Privacy</Link><Link href="/#pilot">Pilot programme</Link><CookieSettingsButton /></nav>
        </div>
      </footer>
      <UnifiedMotion />
    </div>
  )
}
