import { resolveAcquisitionEntry, type AcquisitionEntry } from '@/lib/acquisition'
import { WALKTHROUGH_CTA, WALKTHROUGH_CTA_EMBARK, WALKTHROUGH_CTA_PLATFORM } from '@/lib/cta'
import type { AcquisitionAudience, AcquisitionProduct } from '@/lib/acquisition-preferences'
import { embarkSelfServeUrl, selfServeUrl } from '@/lib/site'

export interface DemoHandoffCopy {
  entry: AcquisitionEntry
  isSelfServe: boolean
  productLabel: string
  headerTitle: string
  headerBadge: string
  navLabel: string
  navAriaLabel: string
  ctaLabel: string
  railHeading: string
  railNote: string
  brandNote: string
  walkthroughHeading: string
}

/**
 * Single source of truth for whether the interactive demo ends in direct self-serve account
 * creation or a guided walkthrough request. Keeps account setup copy strictly gated behind a
 * live self-serve origin so visitors are never promised account creation and handed a walkthrough
 * request form instead.
 */
export function resolveDemoHandoff(
  product: AcquisitionProduct,
  audience: AcquisitionAudience,
): DemoHandoffCopy {
  const entry = resolveAcquisitionEntry(
    new URLSearchParams({ product, audience }),
    selfServeUrl,
    embarkSelfServeUrl,
  )
  const isSelfServe = entry.kind === 'trial'
  const productLabel = product === 'embark' ? 'Embark' : 'Portlink Platform'
  const walkthroughHeading =
    product === 'embark' ? WALKTHROUGH_CTA_EMBARK : WALKTHROUGH_CTA_PLATFORM

  return {
    entry,
    isSelfServe,
    productLabel,
    headerTitle: isSelfServe ? 'Create account' : WALKTHROUGH_CTA,
    headerBadge: isSelfServe ? 'Self-serve setup' : 'Guided walkthrough',
    navLabel: isSelfServe ? 'Create account' : WALKTHROUGH_CTA,
    navAriaLabel: isSelfServe ? 'Demo steps and account creation' : 'Demo steps and walkthrough',
    ctaLabel: isSelfServe ? 'Create your account' : WALKTHROUGH_CTA,
    railHeading: isSelfServe ? 'Ready to create your account?' : 'See this on your own operation',
    railNote: isSelfServe
      ? 'Your company name and brand colour carry straight into account creation.'
      : 'Your company name, brand colour and explored topics carry into your walkthrough request.',
    brandNote: isSelfServe
      ? 'Updates this workspace live and carries over into account creation.'
      : 'Updates this workspace live and carries over into your walkthrough request.',
    walkthroughHeading,
  }
}
