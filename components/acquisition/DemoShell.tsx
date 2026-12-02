'use client'

import { useEffect, useRef, useState, type ComponentType } from 'react'
import { ArrowRight, X } from 'lucide-react'
import ProductMark from '@/components/brand/ProductMark'
import { useProductSession } from './ProductSession'
import { resolveDemoHandoff } from './demo-handoff'
import { demoTopicMeta } from './journey-content'
import DemoBrandBar from './DemoBrandBar'
import styles from './ProductJourney.module.css'

export default function DemoShell({
  topic,
  onClose,
  onRestore,
}: {
  topic: string
  onClose: () => void
  onRestore: () => void
}) {
  const s = useProductSession()
  const ref = useRef<HTMLDialogElement>(null)
  const restore = useRef(onRestore)
  const [Body, setBody] = useState<ComponentType<{ topic: string }> | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    restore.current = onRestore
  }, [onRestore])

  useEffect(() => {
    let live = true
    import('./ProductDemo')
      .then((m) => { if (live) setBody(() => m.default) })
      .catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [])

  useEffect(() => {
    const dialog = ref.current
    const previous = document.body.style.overflow
    dialog?.showModal()
    document.body.style.overflow = 'hidden'
    window.dispatchEvent(new Event('portlink:dialog-state'))
    return () => {
      dialog?.close()
      document.body.style.overflow = previous
      window.dispatchEvent(new Event('portlink:dialog-state'))
      restore.current()
    }
  }, [])

  useEffect(() => {
    ref.current?.scrollTo({ top: 0, behavior: 'auto' })
  }, [topic])

  const isSignup = topic === 'signup'
  const handoff = resolveDemoHandoff(s.product, s.preferences.audience)
  const topicMeta = demoTopicMeta[s.product][topic]
  const headerTitle = isSignup
    ? handoff.headerTitle
    : (topicMeta?.tabLabel ?? 'Interactive demo')

  // data-unified: the modal is part of the unified design, so CaptureFrame and tokens apply inside it.
  return (
    <dialog
      ref={ref}
      data-unified=""
      data-theme="light"
      data-lenis-prevent=""
      data-testid="product-demo-dialog"
      className={`pp pp--${s.product === 'embark' ? 'embark' : 'portlink'} ${styles.dialog}`}
      aria-labelledby="product-demo-title"
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        const controls = Array.from(
          event.currentTarget.querySelectorAll<HTMLElement>(
            'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]',
          ),
        ).filter((el) => el.getClientRects().length)
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }}
    >
      <header className={styles.demoHeader}>
        <div className={styles.demoHeaderInner}>
          <div className={styles.demoBrandTitle}>
            <ProductMark product={s.product} size={24} ground="light" />
            <span className={styles.headerDivider} aria-hidden="true">/</span>
            <h2 id="product-demo-title" className={styles.headerHeading}>
              {headerTitle}
            </h2>
            <span className={styles.sampleTag}>
              {isSignup ? handoff.headerBadge : 'Interactive sample'}
            </span>
          </div>

          <div className={styles.demoHeaderActions}>
            <DemoBrandBar />
            {!isSignup && (
              <button
                type="button"
                className={styles.headerSignupBtn}
                data-testid="demo-header-signup-cta"
                onClick={() => s.open('signup')}
              >
                <span>{handoff.ctaLabel}</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            )}
            <button
              type="button"
              className={styles.closeBtn}
              aria-label="Close demo"
              autoFocus
              onClick={onClose}
            >
              <X size={18} aria-hidden="true" />
              <span className={styles.closeLabel}>Close</span>
            </button>
          </div>
        </div>
      </header>

      <div className={styles.dialogContent}>
        {Body ? (
          <Body topic={topic} />
        ) : (
          <section className={styles.loadingState} role="status">
            <p>
              {failed
                ? 'The interactive example could not load. The topic page remains readable.'
                : 'Loading the interactive workspace...'}
            </p>
            <button type="button" className={styles.secondaryActionBtn} onClick={onClose}>
              Return to readable topic
            </button>
          </section>
        )}
      </div>
    </dialog>
  )
}
