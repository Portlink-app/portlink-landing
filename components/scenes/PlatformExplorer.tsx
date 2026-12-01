'use client'

import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { useLocale, useTranslations } from 'next-intl'
import { ArrowLeft, ArrowRight, LayoutDashboard, Anchor, GitBranch, Receipt, ListChecks, MessagesSquare, ShieldCheck } from 'lucide-react'
import InlineBrandBar from '@/components/brand/InlineBrandBar'
import { isRtlLocale } from '@/lib/i18n/locales'
import { chapters } from './chapters'
import styles from './PlatformExplorer.module.css'

const icons = [LayoutDashboard, Anchor, GitBranch, Receipt, ListChecks, MessagesSquare, ShieldCheck]

const chapterKeys = [
  { label: 'ch1Label', title: 'ch1Title', body: 'ch1Body' },
  { label: 'ch2Label', title: 'ch2Title', body: 'ch2Body' },
  { label: 'ch3Label', title: 'ch3Title', body: 'ch3Body' },
  { label: 'ch4Label', title: 'ch4Title', body: 'ch4Body' },
  { label: 'ch5Label', title: 'ch5Title', body: 'ch5Body' },
  { label: 'ch6Label', title: 'ch6Title', body: 'ch6Body' },
  { label: 'ch7Label', title: 'ch7Title', body: 'ch7Body' },
] as const

/** One chapter controller. Direct fragments and browser history select the same panels as the tabs. */
export default function PlatformExplorer() {
  const locale = useLocale()
  const t = useTranslations('demos')
  const rtl = isRtlLocale(locale)
  const [active, setActive] = useState(0)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const read = () => {
      const index = chapters.findIndex((chapter) => `#${chapter.id}` === window.location.hash)
      if (index >= 0) {
        setActive(index)
        root.current?.scrollIntoView({ behavior: 'instant', block: 'start' })
      }
    }
    const frame = requestAnimationFrame(read)
    window.addEventListener('hashchange', read)
    window.addEventListener('popstate', read)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange', read)
      window.removeEventListener('popstate', read)
    }
  }, [])

  function select(index: number, focus = false) {
    setActive(index)
    window.history.replaceState(window.history.state, '', `#${chapters[index].id}`)
    if (focus) tabs.current[index]?.focus({ preventScroll: true })
  }

  function keyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight'
    const backward = rtl ? 'ArrowRight' : 'ArrowLeft'
    let next: number
    if (event.key === forward) next = (index + 1) % chapters.length
    else if (event.key === backward) next = (index - 1 + chapters.length) % chapters.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = chapters.length - 1
    else return
    event.preventDefault()
    select(next, true)
  }

  const nextIndex = (active + 1) % chapters.length
  const nextLabel = t(chapterKeys[nextIndex].label)

  return (
    <section id="dashboard" ref={root} className={styles.explorer} aria-label={t('explorerAria')}>
      {/* A stable first panel prevents hydration from collapsing a full page of previews. */}
      <noscript><style>{'#dashboard [data-platform-panel] { display: block; } #dashboard [role="tablist"], #dashboard [data-platform-next] { display: none; }'}</style></noscript>
      <div className="unified-wrap">
        <div className={styles.labelRow}>
          <h2 className={styles.title}>{t('explorerTitle')}</h2>
          <span className={styles.instruction}>{t('explorerInstruction')}</span>
        </div>
        <InlineBrandBar placeholder="Nordkyst Cruise Line" />
        <div className={styles.tabsWrap}>
          <div className={styles.tabs} role="tablist" aria-label={t('explorerTabsAria')}>
            {chapters.map((chapter, index) => {
              const Icon = icons[index]
              const keys = chapterKeys[index]
              return (
                <button key={chapter.id} ref={(node) => { tabs.current[index] = node }}
                  id={`platform-tab-${chapter.id}`} role="tab" type="button"
                  aria-selected={active === index} aria-controls={`platform-panel-${chapter.id}`}
                  tabIndex={active === index ? 0 : -1} onClick={() => select(index)}
                  onKeyDown={(event) => keyDown(event, index)}>
                  <Icon size={16} aria-hidden="true" /><span>{t(keys.label)}</span>
                </button>
              )
            })}
          </div>
        </div>
        <div className={styles.shell}>
          {chapters.map((chapter, index) => {
            const Scene = chapter.component
            const keys = chapterKeys[index]
            return (
              <div key={chapter.id} id={`platform-panel-${chapter.id}`} role="tabpanel" data-platform-panel
                aria-labelledby={`platform-tab-${chapter.id}`} tabIndex={0}
                hidden={active !== index} className={styles.panel}>
                {/* Legacy section fragments remain real targets even before JavaScript is available. */}
                {chapter.id !== 'dashboard' && <span id={chapter.id} className={styles.anchor} />}
                <div className={styles.copy}>
                  <div><h3>{t(keys.title)}</h3></div>
                  <p>{t(keys.body)}</p>
                </div>
                <div className={styles.stage} data-brand-scope=""><Scene /></div>
              </div>
            )
          })}
          <div className={styles.footer}>
            <span>{t('explorerFooterNote')}</span>
            <button type="button" data-platform-next onClick={() => select(nextIndex, true)}>
              {active === chapters.length - 1
                ? t('explorerBackToOverview')
                : t('explorerExploreNext', { surface: nextLabel.toLocaleLowerCase(locale) })}
              {rtl ? <ArrowLeft size={16} aria-hidden="true" /> : <ArrowRight size={16} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
