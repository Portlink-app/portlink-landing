'use client'

import { useEffect, useRef, useState } from 'react'
import { WALKTHROUGH_CTA } from '@/lib/cta'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ShieldCheck } from 'lucide-react'
import MotionProvider from '@/components/MotionProvider'
import ContactForm from '@/components/contact/ContactForm'
import ProductMark from '@/components/brand/ProductMark'
import VisitorName from '@/components/brand/VisitorName'
import { BRAND_PRESETS } from '@/components/brand/BrandPanel'
import { setBrand, useBrand } from '@/components/brand/useBrand'
import { resolveBrandHandoffForm } from '@/lib/acquisition'
import { customerBrand } from '@/lib/customer-brand'
import { embarkSelfServeUrl } from '@/lib/site'
import type { PilotRole } from '@/lib/access/eligibility'
import type { AcquisitionAudience } from '@/lib/acquisition-preferences'
import { useProductSession } from './ProductSession'
import { resolveDemoHandoff } from './demo-handoff'
import { audienceLabels, demoTopicMeta, topics } from './journey-content'
import styles from './ProductJourney.module.css'

const AUDIENCE_TO_PILOT_ROLE: Record<AcquisitionAudience, PilotRole> = {
  operator: 'Tour Operator',
  cruise: 'Cruise Line',
  agent: 'Port Agent',
  tour: 'Tour Operator',
}

export default function DemoSignupTransition() {
  const session = useProductSession()
  const { brand } = useBrand()
  const headingRef = useRef<HTMLHeadingElement>(null)
  const [showWalkthroughForm, setShowWalkthroughForm] = useState(false)

  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
  }, [])

  const product = session.product
  const audience = session.preferences.audience
  const mappedRole = AUDIENCE_TO_PILOT_ROLE[audience]

  const handoff = resolveDemoHandoff(product, audience)
  const { isSelfServe, productLabel } = handoff
  const showingSelfServe = isSelfServe && !showWalkthroughForm
  const embarkHandoff = resolveBrandHandoffForm(product, brand, embarkSelfServeUrl)
  const activeColor = brand.brandColor ? customerBrand(brand.brandColor) : customerBrand('#0a2342')
  const topicList = topics[product]
  const exploredCount = topicList.filter((t) => session.progress[t.id]).length

  return (
    <div className={styles.signupLayout} data-testid="demo-signup-transition">
      {/* Left column: branded workspace preview and explored summary */}
      <aside className={styles.signupSummaryCol} aria-label="Workspace summary">
        <div
          className={styles.signupPreviewCard}
          data-brand-scope=""
          style={{ borderTop: `4px solid var(--visitor-surface, ${activeColor.surface})` }}
        >
          <div className={styles.signupPreviewHead}>
            <ProductMark product={product} size={28} ground="light" />
            <span className={styles.sampleTag}>
              {showingSelfServe ? 'Ready to create' : 'Guided walkthrough'}
            </span>
          </div>

          <h3 ref={headingRef} tabIndex={-1} className={styles.signupHeading}>
            {showingSelfServe ? (
              <>Create {productLabel} for <VisitorName fallback="your team" /></>
            ) : (
              <>See {productLabel} for <VisitorName fallback="your team" /></>
            )}
          </h3>
          <p className={styles.signupLead}>
            {showingSelfServe
              ? 'Your company name and brand colour carry straight into account creation with no re-typing.'
              : 'Your selected product, brand preview and explored topics stay attached to your walkthrough request.'}
          </p>

          {/* Inline brand controls: omit Company name input when ContactForm is active beside it */}
          <div className={styles.signupBrandQuick}>
            {showingSelfServe && (
              <label className={styles.signupQuickField}>
                <span>Company name</span>
                <input
                  type="text"
                  value={brand.companyName}
                  maxLength={100}
                  autoComplete="organization"
                  placeholder="Type your company name"
                  onChange={(e) => setBrand({ companyName: e.target.value })}
                />
              </label>
            )}
            <div className={styles.signupQuickColors}>
              <span className={styles.signupQuickLabel}>Brand colour</span>
              <div className={styles.brandSwatches}>
                {BRAND_PRESETS.map(([label, value]) => (
                  <button
                    key={value}
                    type="button"
                    className={styles.brandSwatchLight}
                    aria-pressed={brand.brandColor === value}
                    aria-label={label}
                    title={label}
                    onClick={() => setBrand({ brandColor: value })}
                  >
                    <span style={{ background: value }} aria-hidden="true" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Explored topics checklist */}
          <div className={styles.signupExplored}>
            <div className={styles.signupExploredHead}>
              <strong>What you explored</strong>
              <span className="pp-mono">{exploredCount}/{topicList.length}</span>
            </div>
            <ul className={styles.signupTopicList}>
              {topicList.map((t) => {
                const done = Boolean(session.progress[t.id])
                const meta = demoTopicMeta[product][t.id]
                return (
                  <li key={t.id}>
                    <button
                      type="button"
                      className={styles.signupTopicLink}
                      onClick={() => session.open(t.id)}
                    >
                      <span className={`${styles.topicCheck} ${done ? styles.topicCheckDone : ''}`} aria-hidden="true">
                        {done ? <Check size={13} strokeWidth={2.5} /> : null}
                      </span>
                      <span>{meta?.tabLabel ?? t.id}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          {/* Truthful expectations */}
          <div className={styles.signupGuarantee}>
            <ShieldCheck size={18} aria-hidden="true" />
            <p>
              {showingSelfServe
                ? 'No card is charged during account creation. Payments and live channels stay off until you configure them.'
                : 'Within 48 hours our team sends proposed times for a live walkthrough on your own operation.'}
            </p>
          </div>

          <button
            type="button"
            className={styles.backToDemoBtn}
            onClick={() => session.open(session.lastTopic)}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to {demoTopicMeta[product][session.lastTopic]?.shortLabel ?? session.lastTopic} demo
          </button>
        </div>
      </aside>

      {/* Right column: direct self-serve creation OR walkthrough request (never mixed) */}
      <section
        className={styles.signupFormCol}
        aria-label={showingSelfServe ? 'Create account' : WALKTHROUGH_CTA}
      >
        {showingSelfServe ? (
          <div className={styles.selfServeCard} data-testid="demo-self-serve-card">
            <div className={styles.selfServeBadge}>
              <CheckCircle2 size={18} aria-hidden="true" />
              <span>Workspace ready to create</span>
            </div>
            <h4 className={styles.selfServeTitle}>Create your {productLabel} account</h4>
            <p className={styles.selfServeCopy}>
              {product === 'embark'
                ? 'Continue straight into Embark account creation with your company name and brand colour attached.'
                : `Continue into Portlink Platform onboarding tailored for ${audienceLabels[audience]}.`}
            </p>

            <dl className={styles.selfServeSpec}>
              <div>
                <dt>Product</dt>
                <dd>{productLabel}</dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{audienceLabels[audience]}</dd>
              </div>
              <div>
                <dt>Company</dt>
                <dd><VisitorName fallback="Set during signup" /></dd>
              </div>
              {brand.brandColor && (
                <div>
                  <dt>Brand colour</dt>
                  <dd className="pp-mono">{brand.brandColor}</dd>
                </div>
              )}
            </dl>

            {product === 'embark' && embarkHandoff ? (
              <form method={embarkHandoff.method} action={embarkHandoff.action}>
                <input type="hidden" name="intent" value={embarkHandoff.fields.intent} />
                {embarkHandoff.fields.company && <input type="hidden" name="company" value={embarkHandoff.fields.company} />}
                {embarkHandoff.fields.brand_primary && <input type="hidden" name="brand_primary" value={embarkHandoff.fields.brand_primary} />}
                <button type="submit" className={styles.signupPrimaryBtn}>
                  Create your Embark account
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              </form>
            ) : (
              <a
                href={product === 'embark' ? `/start/?product=embark&audience=${audience}` : `/start/?product=platform&audience=${audience}`}
                className={styles.signupPrimaryBtn}
              >
                Create your {productLabel} account
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              className={styles.secondaryLinkBtn}
              data-testid="demo-switch-walkthrough"
              onClick={() => setShowWalkthroughForm(true)}
            >
              Want a live walkthrough first? Request a walkthrough instead
            </button>
          </div>
        ) : (
          <div className={styles.assistedFormCard} data-testid="demo-walkthrough-card">
            <div className={styles.assistedFormHead}>
              <div className={styles.assistedContextRow}>
                <span className={styles.assistedContextChip}>
                  {productLabel} · {audienceLabels[audience]}
                </span>
                {isSelfServe && (
                  <button
                    type="button"
                    className={styles.secondaryLinkBtn}
                    data-testid="demo-switch-self-serve"
                    onClick={() => setShowWalkthroughForm(false)}
                  >
                    Back to direct account creation
                  </button>
                )}
              </div>
              <h4 className={styles.assistedFormTitle}>{handoff.walkthroughHeading}</h4>
              <p className={styles.assistedFormSub}>
                Share your contact details below and we will follow up with proposed times.
              </p>
            </div>
            <MotionProvider>
              <ContactForm
                key={`${product}-${audience}`}
                intent="pilot"
                lockIntent
                walkthrough
                defaultProduct={product}
                defaultRole={mappedRole}
              />
            </MotionProvider>
          </div>
        )}
      </section>
    </div>
  )
}
