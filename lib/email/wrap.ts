/**
 * wrap - the ONE HTML shell every email sent from portlink.app uses.
 *
 * Email clients do not resolve CSS variables, so this is the single place on the site where
 * literal hex values are allowed. They match Portlink's unified light palette flattened by hand:
 *   #eef0f4 canvas · #ffffff surface · #f7f8fa footer surface · #d6d9de border
 *   #111418 ink · #5a5e65 muted · #0a2342 navy · #176d7a teal accent
 * Shared by /api/access (pilot form) and /api/seatrade (Seatrade scorecard funnel). Do not
 * fork it per flow; pass `footerNote` for anything flow-specific (an unsubscribe line, etc.).
 */

import { DEFAULT_LOCALE, getLocaleDir, isRenderableLocale } from '@/lib/i18n/locales'
import { getServerTranslator } from '@/lib/i18n/request-locale'

export interface WrapOptions {
  /** Extra line under the standard footer, e.g. an unsubscribe link. Already-escaped HTML. */
  footerNote?: string
  /** Hidden preheader shown by inbox list views. Plain text; escaped here. */
  preheader?: string
  /** Optional BCP-47 locale for html lang/dir and footer tagline. Defaults to English. */
  locale?: string
}

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function wrap(body: string, opts: WrapOptions = {}): string {
  const locale = opts.locale && isRenderableLocale(opts.locale) ? opts.locale : DEFAULT_LOCALE
  const dir = getLocaleDir(locale)
  const tagline = escapeHtml(getServerTranslator('common', locale)('emailFooterTagline'))
  const preheader = opts.preheader
    ? `<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(opts.preheader)}</div>`
    : ''
  const footerNote = opts.footerNote
    ? `<p style="margin:10px 0 0;font-size:12px;color:#5a5e65;line-height:1.5">${opts.footerNote}</p>`
    : ''

  return `
<!DOCTYPE html>
<html lang="${escapeHtml(locale)}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#eef0f4;color:#111418;font-family:'Manrope','Inter',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased">
${preheader}
<table width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f4;padding:40px 16px">
<tr><td align="center">
<table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #d6d9de">
  <!-- Header bar -->
  <tr><td style="padding:28px 36px;border-bottom:1px solid #d6d9de">
    <img src="https://portlink.app/brand/marks/portlink-wordmark.svg" alt="Portlink" width="122" height="32" style="display:block;width:122px;height:auto;border:0" />
  </td></tr>
  <!-- Body -->
  <tr><td style="padding:36px 36px 40px;color:#111418">
    ${body}
  </td></tr>
  <!-- Footer -->
  <tr><td style="padding:20px 36px;border-top:1px solid #d6d9de;background:#f7f8fa">
    <p style="margin:0;font-size:12px;color:#5a5e65;line-height:1.5">
      Portlink AS &middot; ${tagline}<br>
      <a href="https://portlink.app" style="color:#176d7a;text-decoration:none">portlink.app</a>
    </p>
    ${footerNote}
  </td></tr>
</table>
</td></tr>
</table>
</body></html>`
}

/** A rectangular CTA button matching the unified 8 px radius that renders across email clients. */
export function ctaButton(href: string, label: string): string {
  return `<div style="margin:28px 0 0;text-align:center">
      <a href="${href}" style="display:inline-block;background:#0a2342;color:#ffffff;padding:12px 24px;border-radius:8px;font-size:14px;font-weight:600;text-decoration:none">${label}</a>
    </div>`
}
