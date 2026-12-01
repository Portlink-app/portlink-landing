'use client'

import { useProductSession } from '@/components/acquisition/ProductSession'
import { demoRecord } from '@/components/acquisition/journey-content'
import VisitorName from '@/components/brand/VisitorName'

/**
 * A topic page's one task: the sample record for the visitor's role, its action and what that action
 * changes, plus the same demo the product page opens. Sample data only; nothing is sent or saved.
 */
export default function TopicTask({ topicId, outcome }: { topicId: string; outcome: string }) {
  const s = useProductSession()
  const reviewed = !!s.progress[topicId]
  const record = demoRecord(s.product, s.preferences.audience, topicId, reviewed)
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
          <button type="button" className="commit-action" disabled={!!record.unavailable || reviewed} onClick={() => s.review(topicId)}>{record.action}</button>
          <button type="button" className="interactive-link" onClick={e => s.open(topicId, e.currentTarget)}>Open the {topicId} demo</button>
        </div>
      </div>
    </div>
  )
}
