/**
 * The site's one walkthrough call to action, worded once.
 *
 * DIRECTION.md (13.12.2026 rescore) fixes the label as `Request a walkthrough`, with a clear
 * distinction between a request and a confirmed booking. Every English surface that cannot read
 * the `common.bookWalkthrough` message (data modules, acquisition components, guide metadata)
 * imports this constant instead of typing its own wording, so the label cannot split again
 * (23.12.2026 assessment: seven files said "Book a walkthrough" beside a header that said
 * "Request a walkthrough").
 */
export const WALKTHROUGH_CTA = 'Request a walkthrough'
export const WALKTHROUGH_CTA_PLATFORM = 'Request a Portlink Platform walkthrough'
export const WALKTHROUGH_CTA_EMBARK = 'Request an Embark walkthrough'
