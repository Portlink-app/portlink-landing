'use client'

import { ArrowRight, Calendar, Check, CheckCircle2, RotateCcw, UserPlus } from 'lucide-react'
import ProductFragment from './ProductFragment'
import DemoSignupTransition from './DemoSignupTransition'
import VisitorName from '@/components/brand/VisitorName'
import { useProductSession } from './ProductSession'
import { resolveDemoHandoff } from './demo-handoff'
import { audienceLabels, demoRecord, demoTopicMeta, topics } from './journey-content'
import type { AcquisitionAudience } from '@/lib/acquisition-preferences'
import styles from './ProductJourney.module.css'

const PLATFORM_ROLES: readonly AcquisitionAudience[] = ['cruise', 'agent', 'tour']

export default function ProductDemo({ topic }: { topic: string }) {
  const session = useProductSession()
  const handoff = resolveDemoHandoff(session.product, session.preferences.audience)
  const topicList = topics[session.product]
  const isSignup = topic === 'signup'
  const currentTopicIndex = topicList.findIndex((t) => t.id === topic)
  const nextTopic = currentTopicIndex >= 0 && currentTopicIndex < topicList.length - 1
    ? topicList[currentTopicIndex + 1]
    : null

  const reviewed = !isSignup && Boolean(session.progress[topic])
  const record = demoRecord(
    session.product,
    session.preferences.audience,
    isSignup ? session.lastTopic : topic,
    reviewed,
  )
  const meta = !isSignup ? demoTopicMeta[session.product][topic] : null
  const exploredCount = topicList.filter((t) => session.progress[t.id]).length

  function switchAudience(next: AcquisitionAudience) {
    session.update({ ...session.preferences, audience: next })
  }

  return (
    <div className={styles.studioContainer}>
      {/* Step progression bar */}
      <nav className={styles.demoNav} aria-label={handoff.navAriaLabel}>
        <div className={styles.demoNavSteps}>
          {topicList.map((t, idx) => {
            const active = t.id === topic
            const done = Boolean(session.progress[t.id])
            const tMeta = demoTopicMeta[session.product][t.id]
            return (
              <button
                key={t.id}
                type="button"
                className={`${styles.demoTab} ${active ? styles.demoTabActive : ''}`}
                aria-pressed={active}
                data-topic={t.id}
                onClick={() => session.open(t.id)}
              >
                <span className={`${styles.stepBadge} ${done ? styles.stepBadgeDone : ''}`} aria-hidden="true">
                  {done ? <Check size={13} strokeWidth={2.5} /> : idx + 1}
                </span>
                <span>{tMeta?.tabLabel ?? t.id}</span>
              </button>
            )
          })}
        </div>

        <button
          type="button"
          className={`${styles.demoTab} ${styles.demoTabSignup} ${isSignup ? styles.demoTabSignupActive : ''}`}
          aria-pressed={isSignup}
          data-testid="demo-nav-signup"
          onClick={() => session.open('signup')}
        >
          {handoff.isSelfServe ? <UserPlus size={15} aria-hidden="true" /> : <Calendar size={15} aria-hidden="true" />}
          <span>{handoff.navLabel}</span>
        </button>
      </nav>

      {isSignup ? (
        <DemoSignupTransition />
      ) : (
        <div className={styles.demoBody}>
          {/* Main interactive stage */}
          <section className={styles.record} data-ui aria-label="Sample workspace" data-brand-scope="">
            <div className={styles.stageTopBar}>
              <div className={styles.stageTopLeft}>
                <span
                  className={styles.customerBrand}
                  style={{
                    background: 'var(--visitor-surface, #0a2342)',
                    color: 'var(--visitor-on-surface, #f2f5f9)',
                  }}
                >
                  <VisitorName fallback="Your company" /> · Sample workspace
                </span>
                {meta && <p className={styles.stageSubtitle}>{meta.subtitle}</p>}
              </div>

              {session.product === 'platform' && (
                <div className={styles.roleSwitcher} role="group" aria-label="Switch Portlink Platform role">
                  <span className={styles.roleSwitcherLabel}>Role</span>
                  <div className={styles.roleSwitcherBtns}>
                    {PLATFORM_ROLES.map((role) => {
                      const active = session.preferences.audience === role
                      return (
                        <button
                          key={role}
                          type="button"
                          className={`${styles.roleBtn} ${active ? styles.roleBtnActive : ''}`}
                          aria-pressed={active}
                          onClick={() => switchAudience(role)}
                        >
                          {audienceLabels[role]}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>

            <ProductFragment
              product={session.product}
              audience={session.preferences.audience}
              topic={topic}
              record={record}
              reviewed={reviewed}
              onInteract={() => {
                if (!record.unavailable) session.review(topic)
              }}
              onContinueToSignup={() => session.open('signup')}
              onSwitchAudience={switchAudience}
            />
          </section>

          {/* Right studio guide & progression rail */}
          <aside className={styles.studioRail} aria-label="Guided steps and next action">
            <div className={styles.railCard}>
              <div className={styles.railCardHead}>
                <h3 className={styles.railTitle}>Try in this workspace</h3>
                <span className="pp-mono">{exploredCount}/{topicList.length}</span>
              </div>

              {meta && (
                <ol className={styles.guidedList}>
                  {meta.guidedSteps.map((step, index) => (
                    <li key={step}>
                      <span className={styles.guidedNum} aria-hidden="true">{index + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              )}

              <div className={styles.recordConfirmBox}>
                <div className={styles.recordConfirmMeta}>
                  <strong>{record.title}</strong>
                  <span>Owner: {record.owner}</span>
                </div>
                {record.unavailable && (
                  <p id="topic-unavailable" className={styles.railNote}>
                    {record.unavailable}
                  </p>
                )}
                <button
                  type="button"
                  disabled={Boolean(record.unavailable)}
                  aria-describedby={record.unavailable ? 'topic-unavailable' : undefined}
                  className={styles.recordActionBtn}
                  onClick={() => session.review(topic)}
                >
                  {reviewed ? (
                    <>
                      <CheckCircle2 size={16} aria-hidden="true" />
                      Step confirmed
                    </>
                  ) : (
                    record.action
                  )}
                </button>
                {reviewed && (
                  <p role="status" className={styles.railStatus}>
                    {record.result}
                  </p>
                )}
              </div>

              <p className={styles.sampleBoundaryNote}>
                Illustrative sample workspace. Actions here send no bookings, emails or live charges.
              </p>
            </div>

            <div className={styles.railProgressCard}>
              <h3 className={styles.railTitle}>{handoff.railHeading}</h3>
              <p className={styles.railNote}>
                {handoff.railNote}
              </p>

              <div className={styles.railCtaStack}>
                <button
                  type="button"
                  className={styles.railPrimaryCta}
                  data-testid="demo-rail-signup-cta"
                  onClick={() => session.open('signup')}
                >
                  <span>{handoff.ctaLabel}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>

                {nextTopic && (
                  <button
                    type="button"
                    className={styles.railNextBtn}
                    onClick={() => session.open(nextTopic.id)}
                  >
                    <span>Next: {demoTopicMeta[session.product][nextTopic.id]?.tabLabel ?? nextTopic.id}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </button>
                )}
              </div>

              <button
                type="button"
                className={styles.quietBtn}
                onClick={session.resetDemo}
              >
                <RotateCcw size={14} aria-hidden="true" />
                Reset sample progress
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
