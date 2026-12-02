'use client'

import { useProductSession } from '@/components/acquisition/ProductSession'
import { resolveDemoHandoff } from '@/components/acquisition/demo-handoff'
import { demoRecord, demoTopicMeta } from '@/components/acquisition/journey-content'
import VisitorName from '@/components/brand/VisitorName'

/**
 * A topic page's one task: the sample record for the visitor's role, its action and what that action
 * changes, plus direct entry into the interactive demo and its configured next step.
 */
export default function TopicTask({ topicId, outcome }: { topicId: string; outcome: string }) {
  const s = useProductSession()
  const handoff = resolveDemoHandoff(s.product, s.preferences.audience)
  const reviewed = !!s.progress[topicId]
  const record = demoRecord(s.product, s.preferences.audience, topicId, reviewed)
  const label = demoTopicMeta[s.product][topicId]?.shortLabel ?? topicId
  const workspaceFallback = s.product === 'embark' ? 'Fjordland Adventures AS' : 'Nordkyst Cruise Line'
  return (
    <div className="u-task" data-brand-scope="">
      <div className="u-task-record" data-ui aria-label="Sample record">
        <p className="u-sample-label">
          <strong>Sample record</strong>
          <span>
            <VisitorName fallback={workspaceFallback} /> · Not a live account.
          </span>
        </p>
        <h3>{record.title}</h3>
        <p className="u-task-owner">Owner: {record.owner}</p>
        <dl>{record.rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      <div className="u-task-copy">
        <p role="status">{reviewed ? record.result : record.unavailable ?? outcome}</p>
        <div className="u-next">
          <button
            type="button"
            className="commit-action"
            onClick={(e) => s.open(topicId, e.currentTarget)}
          >
            Explore {label.toLowerCase()} demo
          </button>
          <button
            type="button"
            className="interactive-link"
            onClick={(e) => s.open('signup', e.currentTarget)}
          >
            {handoff.ctaLabel}
          </button>
          {record.unavailable || reviewed ? (
            <span className="u-task-status">{record.action}</span>
          ) : (
            <button
              type="button"
              className="interactive-link"
              onClick={() => s.review(topicId)}
            >
              {record.action}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
