/* eslint-disable @next/next/no-html-link-for-pages */
import Link from 'next/link'
import ProductHeader from '@/components/product/ProductHeader'
import { DEMO_HREF, DEMO_LABEL } from '@/components/product/config'
import styles from './Docs.module.css'

/** Breadcrumb item: a label and, except for the current page, a link. */
export type Crumb = { label: string; href?: string }

/**
 * The frame every help page, guide and index shares: the Embark product header, a breadcrumb,
 * the page, a demo prompt and the product footer. Light Embark tones from app/(product)/product.css.
 */
export default function DocShell({ crumbs, children, draft }: { crumbs: Crumb[]; children: React.ReactNode; draft?: boolean }) {
  return (
    <div className="pp pp--embark">
      <ProductHeader product="embark" tone="light" />
      <main id="main" className={styles.main}>
        <div className={styles.wrap}>
          <nav aria-label="Breadcrumb" className={styles.crumbs}>
            <ol>
              {crumbs.map((c, i) => (
                <li key={c.label}>
                  {c.href && i < crumbs.length - 1 ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          {draft ? (
            <p className={styles.draft} role="note">
              Draft for review. This page is not listed in search engines until it is approved.
            </p>
          ) : null}
          {children}
          <section className={styles.cta} aria-label="Talk to us">
            <div>
              <h2>Running tours or boat trips?</h2>
              <p>We set Embark up with one of your real tours in a 20-minute call, so you can try it on your own departures.</p>
            </div>
            <a href={DEMO_HREF} className="pp-cta-btn" data-cta="demo-embark-docs">
              {DEMO_LABEL}
            </a>
          </section>
        </div>
      </main>
      <footer className="pp-footer">
        <div className="pp-wrap pp-footer-inner">
          <div className="pp-footer-links">
            <a href="/">Portlink Home</a>
            <a href="/embark/">Embark</a>
            <a href="/embark/help/">Embark help</a>
            <a href="/embark/guides/">Guides for tour operators</a>
            <a href="/privacy/">Privacy</a>
            <a href="/contact/">Contact</a>
          </div>
          <p className="pp-footer-copy">Portlink AS · Oslo, Norway · Embark is booking and operations software for tour and boat operators.</p>
        </div>
      </footer>
    </div>
  )
}
