/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from 'react'
import Link from 'next/link'
import { display, body } from '@/components/acquisition/fonts'
import CookieSettingsButton from '@/components/consent/CookieSettingsButton'
import SiteHeader from './SiteHeader'
import UnifiedMotion from './UnifiedMotion'
import '@/app/master-palette.css'
import './unified.css'

export default function UnifiedShell({ children }: { children: ReactNode }) {
  return (
    <div data-unified data-theme="light" className={`${display.variable} ${body.variable}`}>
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
