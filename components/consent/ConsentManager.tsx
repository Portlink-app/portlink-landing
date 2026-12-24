'use client'

/**
 * The consent banner, mounted once in the root layout. Entry doc: docs/CONSENT.md.
 *
 * What it does, in order:
 *   1. On /seatrade/* (archived draw), or when the browser sends Global Privacy Control: nothing.
 *   2. A choice already on record: loads the allowed tags (lib/consent.ts is the only code that can).
 *   3. No choice yet: waits for the visitor to engage, then shows the card. First layer: one
 *      sentence, Accept all and Reject all as equals, and Settings. Settings swaps the card to the
 *      per-category switches (ConsentPreferences), the same component /privacy/ uses.
 *   4. The footer's "Cookie settings" and the privacy page reopen it through requestOpen().
 *
 * WHY IT WAITS (see docs/CONSENT.md, "Consent design"). Nothing optional loads before a yes, so
 * the timing of the question is free, and asking a visitor who has just arrived and knows nothing
 * about us yet is asking at the moment trust is lowest. The card appears after a first real sign
 * of interest: a scroll past most of the first screen, a second page, or ENGAGE_MS on the page.
 */
import { createPortal } from 'react-dom'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { allChoices, choose, closeRequested, isExcludedPath, isOpenRequested, loadAllowed, subscribe } from '@/lib/consent'
import LocalizedLink from '@/components/i18n/LocalizedLink'
import ConsentPreferences from './ConsentPreferences'
import { useConsent } from './useConsent'
import styles from './Consent.module.css'

const subscribeSlot = (changed: () => void) => { const observer = new MutationObserver(changed); observer.observe(document.body, { childList: true, subtree: true }); return () => observer.disconnect() }
const readSlot = () => document.getElementById('product-consent')
const ENGAGE_MS = 12000
const ENGAGE_SCROLL = 0.6

export default function ConsentManager() {
  const pathname = usePathname()
  const t = useTranslations('company')
  const { choices, gpc } = useConsent()
  const state = choices ? 'chosen' : 'unset'
  const [layer, setLayer] = useState<'first' | 'settings'>('first')
  const [engaged, setEngaged] = useState(false)
  const [reopened, setReopened] = useState(false)
  // The path the visit started on. Reaching any other page is engagement in itself.
  const [firstPath] = useState(pathname)
  const target = useSyncExternalStore(subscribeSlot, readSlot, () => null)
  const excluded = isExcludedPath(pathname)
  const titleRef = useRef<HTMLHeadingElement>(null)

  // Reopening from the footer goes straight to the switches: that is what the visitor came for.
  // Set in the store callback, not in an effect on `reopened`, so it is one render, not two.
  useEffect(() => subscribe(() => {
    const open = isOpenRequested()
    setReopened(open)
    if (open) setLayer('settings')
  }), [])

  useEffect(() => {
    if (!excluded && choices) loadAllowed()
  }, [excluded, choices])

  // Engagement: a second page counts at once; otherwise scroll depth or time on page.
  const secondPage = pathname !== firstPath
  useEffect(() => {
    if (engaged || secondPage || excluded || state !== 'unset' || gpc) return
    const onScroll = () => { if (window.scrollY > window.innerHeight * ENGAGE_SCROLL) setEngaged(true) }
    const timer = window.setTimeout(() => setEngaged(true), ENGAGE_MS)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.clearTimeout(timer); window.removeEventListener('scroll', onScroll) }
  }, [engaged, secondPage, excluded, state, gpc])

  const visible = !excluded && !gpc && (reopened || (state === 'unset' && (engaged || secondPage)))

  // Settings unmounts the button that opened it; focus follows to the heading of the new layer.
  useEffect(() => {
    if (visible && layer === 'settings') titleRef.current?.focus()
  }, [visible, layer])

  if (!visible) return null

  const banner = (
    <section className={`${styles.banner} ${target ? styles.inline : ''}`} role="region" aria-labelledby="consent-title">
      {layer === 'first' ? (
        <>
          <p id="consent-title" className={styles.lead}>
            {t('consentLead')}
          </p>
          <div className={styles.actions}>
            <button type="button" className={styles.button} onClick={() => choose(allChoices(true))}>{t('consentAcceptAll')}</button>
            <button type="button" className={styles.button} onClick={() => choose(allChoices(false))}>{t('consentRejectAll')}</button>
          </div>
          <button type="button" className={styles.link} onClick={() => setLayer('settings')}>{t('consentSettings')}</button>
        </>
      ) : (
        <>
          <h2 id="consent-title" ref={titleRef} tabIndex={-1} className={styles.title}>{t('consentTitle')}</h2>
          <ConsentPreferences key={JSON.stringify(choices)} idPrefix="banner" />
          <p className={styles.fine}>
            <LocalizedLink href="/privacy/#choices" className={styles.more}>{t('consentPrivacyLink')}</LocalizedLink>.
            {reopened && (
              <>
                {' '}
                <button type="button" className={styles.link} onClick={closeRequested}>{t('consentCloseWithout')}</button>
              </>
            )}
          </p>
        </>
      )}
    </section>
  )
  return target ? createPortal(banner, target) : banner
}
