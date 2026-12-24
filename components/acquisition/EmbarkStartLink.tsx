'use client'

import { useBrand } from '@/components/brand/useBrand'
import { resolveAcquisitionEntry, resolveBrandHandoffForm } from '@/lib/acquisition'
import type { ApprovedVerticalSlug, EmbarkTemplateId } from '@/lib/embark-verticals/types'
import { embarkSelfServeUrl } from '@/lib/site'
import { WALKTHROUGH_CTA } from '@/lib/cta'

/**
 * Embark CTA: renders the assisted /start/?product=embark&audience=operator (or `fallbackHref`) link
 * when Embark self-serve is disabled, or posts validated "Your brand" + optional vertical/template
 * preferences via POST /api/signup per SIGNUP-PREFERENCES.md when NEXT_PUBLIC_EMBARK_SELF_SERVE_URL is set.
 */
export default function EmbarkStartLink({
  audience = 'operator',
  className = 'interactive-link',
  label,
  templateId,
  vertical,
  fallbackHref,
  primary = false,
}: {
  audience?: 'operator' | 'tour'
  className?: string
  label?: string
  templateId?: EmbarkTemplateId
  vertical?: ApprovedVerticalSlug
  fallbackHref?: string
  primary?: boolean
}) {
  const { brand } = useBrand()
  const entry = resolveAcquisitionEntry(new URLSearchParams({ product: 'embark', audience }), null, embarkSelfServeUrl)
  const handoff = resolveBrandHandoffForm('embark', brand, embarkSelfServeUrl, { templateId, vertical })
  const isButtonClass = className.includes('commit-action')

  if (entry.kind === 'trial' && handoff) {
    return (
      <form method={handoff.method} action={handoff.action} style={{ display: 'inline' }}>
        <input type="hidden" name="intent" value={handoff.fields.intent} />
        {handoff.fields.company && <input type="hidden" name="company" value={handoff.fields.company} />}
        {handoff.fields.brand_primary && <input type="hidden" name="brand_primary" value={handoff.fields.brand_primary} />}
        {handoff.fields.template_id && <input type="hidden" name="template_id" value={handoff.fields.template_id} />}
        {handoff.fields.vertical && <input type="hidden" name="vertical" value={handoff.fields.vertical} />}
        <button
          type="submit"
          className={className}
          data-unified-primary={primary ? '' : undefined}
          style={
            isButtonClass
              ? { cursor: 'pointer' }
              : { background: 'none', border: 0, padding: 0, font: 'inherit', cursor: 'pointer' }
          }
        >
          {label ?? 'Start with Embark'}
        </button>
      </form>
    )
  }

  const href = entry.kind === 'trial'
    ? `/start/?product=embark&audience=${audience}`
    : (fallbackHref ?? `/start/?product=embark&audience=${audience}`)

  return (
    <a href={href} className={className} data-unified-primary={primary ? '' : undefined}>
      {entry.kind === 'trial' ? (label ?? 'Start with Embark') : (fallbackHref === '#access' ? WALKTHROUGH_CTA : 'Talk to the team')}
    </a>
  )
}
