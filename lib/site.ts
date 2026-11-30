/**
 * The origin this deployment speaks as, resolved once.
 *
 * It has to be resolved rather than hard-coded, because an absolute og:image is the only kind a
 * link-preview crawler will fetch, and a card that always points at portlink.app is unverifiable
 * on a deploy preview: the crawler would be sent to production, which either serves the old asset
 * or 404s on a new one. Netlify supplies both halves. DEPLOY_PRIME_URL is this branch's own URL,
 * so a preview advertises a card that exists and can be pasted into a debugger; URL is the site's
 * production address, used only in the production context.
 *
 * Canonical, robots and the sitemap all follow the same base. On a preview that means a
 * self-canonical and a sitemap on a preview host, which is safe because Netlify already serves
 * deploy previews with `x-robots-tag: noindex` (measured 16.09.2026: present on the preview,
 * absent on portlink.app), so nothing there is indexable to point anywhere in the first place.
 *
 * ⛔ ONE VALUE, FOUR READERS. layout.tsx, robots.ts, sitemap.ts and manifest.ts all read this.
 * A sitemap that advertises one origin while the canonical names another is the specific
 * self-contradiction crawlers report as an error, and it is exactly what four copies of this
 * expression would eventually produce.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.CONTEXT === 'production' ? process.env.URL : process.env.DEPLOY_PRIME_URL) ||
  'https://portlink.app'

/**
 * The public contact mailbox: the one address the structured data (app/layout.tsx) and the
 * Seatrade terms give for questions. Kept as `pilot@portlink.app` until David decides the role
 * mailbox that replaces it (ASSESSMENT-2026-11-28.md decision 2, finding G24); the replacement is
 * this one line, and it must be an address that exists. Mail senders (`from:`) are transport
 * identities on the verified Resend domain and are not this constant.
 */
export const CONTACT_EMAIL = 'pilot@portlink.app'

/** True only on the production deploy of the real domain. CONTEXT is inlined at build (next.config.ts). */
export const isProduction = process.env.CONTEXT === 'production'

/**
 * The self-serve sign-up on the platform (`platform.portlink.app/start`), or null while it is not
 * open. Set NEXT_PUBLIC_SELF_SERVE_URL on the Netlify site to show the trial door; unset, the page is
 * exactly what it was, because the platform side only takes real payments once its Stripe account is
 * live (portlink-platform `docs/BILLING_GO_LIVE.md`). Read at build time, like every NEXT_PUBLIC_ value.
 */
export const selfServeUrl: string | null = process.env.NEXT_PUBLIC_SELF_SERVE_URL?.replace(/\/$/, '') || null

/**
 * The self-serve sign-up on Embark (`embark.portlink.app/admin/start`), or null while invite-gated.
 * Set NEXT_PUBLIC_EMBARK_SELF_SERVE_URL to enable direct Embark onboarding and "Your brand" form handoff.
 */
export const embarkSelfServeUrl: string | null = process.env.NEXT_PUBLIC_EMBARK_SELF_SERVE_URL?.replace(/\/$/, '') || null
