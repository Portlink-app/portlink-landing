/** The website's one email renderer. Both MIME parts use the same escaped content blocks.
 * Colours come from the fixed email output profile in the checksum-verified @portlink/tokens package.
 * Two shapes of that profile are read: the vendored 3.1.0 (light roles only) and 3.7.0, which adds the
 * brand band roles (`brand`, `onBrand`, `brandRaised`, a teal `accent`) and an authored `dark.colors`
 * set. Every added role is optional here, so the file is correct before and after the vendor sync. */
import profiles from '@/vendor/portlink-tokens/output-profiles.json'
import { getLocaleDir } from '@/lib/i18n/locales'
import { getServerTranslator } from '@/lib/i18n/request-locale'
import { CONTACT_EMAIL } from '@/lib/site'

interface LightRoles { accent: string; onAccent: string; text: string; muted: string; canvas: string; surface: string; border: string }
interface BrandRoles { brand: string; onBrand: string; brandRaised: string }
/** The roles this renderer reads, typed over both package shapes. No `any`: the vendored JSON type is
 * checked against it at compile time, and a 3.7.0 vendor sync needs no edit here. */
export interface EmailProfile {
  colors: LightRoles & Partial<BrandRoles>
  /** 3.7.0: the authored dark set. Absent in 3.1.0, where dark readers get a reversal of the light roles. */
  dark?: { colors: LightRoles & Partial<BrandRoles> }
  typography: { fontFamily: string; headingSize: number; metaSize: number; footerSize: number; strongWeight: number; bodyLeading: number; headingLeading: number }
  radius: { control: number; surface: number; media: number }
}

const email: EmailProfile = profiles.email
const { colors: color, radius, typography: type } = email
const font = `${type.fontFamily.replace(/,sans-serif$/, '')},Roboto,Helvetica,Arial,sans-serif`
const address = 'Portlink AS · Org.nr. 937 347 553 · Schweigaards gate 15, 0191 Oslo'
const table = 'role="presentation" border="0" cellpadding="0" cellspacing="0"'
const bodyStyle = `font-family:${font};font-size:16px;line-height:${type.bodyLeading};color:${color.text};overflow-wrap:anywhere;word-break:break-word`
/** Both rasters are generated in the platform from the one artwork source (scripts/build-email-assets.mjs). */
const LOGO_URL = 'https://platform.portlink.app/portlink-logo.png'
const WORDMARK_URL = 'https://platform.portlink.app/portlink-wordmark-on-navy.png'

interface Block { html: string; text: string; action?: boolean }
export interface RenderedEmail extends Block { subject: string }

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
}

function href(url: string) {
  if (!/^(https:\/\/|mailto:)/i.test(url) || /[\r\n]/.test(url)) throw new TypeError('Unsafe email link')
  return escapeHtml(url)
}

export function replyLink(email: string, subject: string) {
  return `mailto:${encodeURIComponent(email).replace(/%40/g, '@')}?subject=${encodeURIComponent(subject.replace(/[\r\n]/g, ' '))}`
}

export function paragraph(text: string): Block {
  return { text, html: `<p style="margin:0 0 16px;${bodyStyle}">${escapeHtml(text).replace(/\r?\n/g, '<br>')}</p>` }
}

export function section(text: string): Block {
  return { text, html: `<h2 style="margin:24px 0 8px;${bodyStyle};font-weight:${type.strongWeight}">${escapeHtml(text)}</h2>` }
}

/** The score and its meaning remain side by side in clients without stylesheets.
 * The existing canvas role also darkens the panel in dark mode. */
export function scoreSummary(score: number, label: string, descriptor: string): Block {
  return {
    text: `${score} out of 100 · ${label}\n${descriptor}`,
    html: `<table ${table} width="100%" class="canvas" style="table-layout:fixed;margin:0 0 24px;background:${color.canvas};border-radius:${radius.surface}px">
      <tr><td width="32%" align="center" valign="middle" style="${bodyStyle};padding:16px 0">
        <strong style="font-size:${type.headingSize * 2}px;font-weight:${type.strongWeight};line-height:1">${score}</strong><br>
        <span style="font-size:${type.metaSize}px">out of 100</span>
      </td><td valign="middle" style="${bodyStyle};padding:16px 16px 16px 0">
        <strong style="display:inline-block;padding:4px 10px;margin-bottom:8px;background:${color.accent};color:${color.onAccent};border-radius:${radius.control}px;font-weight:${type.strongWeight}">${escapeHtml(label)}</strong>
        <p style="margin:0;${bodyStyle}">${escapeHtml(descriptor)}</p>
      </td></tr></table>`,
  }
}

export function numberedFindings(items: readonly { title: string; body: string }[]): Block {
  return {
    text: items.map((item, i) => `${i + 1}. ${item.title}\n${item.body}`).join('\n\n'),
    html: `<ol style="margin:0 0 24px;padding-left:24px;list-style-type:decimal">${items.map(item =>
      `<li style="margin:0 0 14px;padding-left:4px"><strong style="font-weight:${type.strongWeight}">${escapeHtml(item.title)}</strong><br>${escapeHtml(item.body)}</li>`,
    ).join('')}</ol>`,
  }
}

export function fields(rows: [string, string | undefined][]): Block {
  const values = rows.filter((r): r is [string, string] => Boolean(r[1]))
  return {
    text: values.map(([label, value]) => `${label}: ${value}`).join('\n'),
    html: `<table ${table} width="100%" style="table-layout:fixed;margin-bottom:16px">${values.map(([key, value]) => `
      <tr><td valign="top" width="37%" class="muted" style="${bodyStyle};padding:6px 12px 6px 0;font-size:${type.metaSize}px;color:${color.muted}">${escapeHtml(key)}</td>
      <td valign="top" style="${bodyStyle};padding:6px 0">${escapeHtml(value)}</td></tr>`).join('')}</table>`,
  }
}

export function link(label: string, url: string): Block {
  return {
    text: `${label}: ${url}`,
    html: `<p style="margin:0 0 16px"><a style="color:${color.accent};text-decoration:underline" href="${href(url)}">${escapeHtml(label)}</a></p>`,
  }
}

/** One link for normal clients, one mutually exclusive VML branch for Word-based Outlook, both filled with the accent. */
export function ctaButton(url: string, label: string): Block {
  const safe = href(url)
  const title = escapeHtml(label)
  return {
    action: true,
    text: `${label}: ${url}`,
    html: `<table ${table} style="margin:16px 0 24px"><tr><td align="center">
      <!--[if mso]><v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${safe}" style="height:48px;width:248px;v-text-anchor:middle" arcsize="${Math.round(radius.control / 24 * 100)}%" stroke="f" fillcolor="${color.accent}"><w:anchorlock/><center style="color:${color.onAccent};font-family:Arial,sans-serif;font-weight:bold">${title}</center></v:roundrect><![endif]-->
      <!--[if !mso]><!--><a class="action" href="${safe}" style="display:inline-block;padding:12px 22px;line-height:24px;background:${color.accent};border-radius:${radius.control}px;color:${color.onAccent};font-weight:${type.strongWeight};text-decoration:none">${title}</a><!--<![endif]-->
    </td></tr></table>`,
  }
}

interface Message {
  subject: string
  heading: string
  preheader: string
  content: Block[]
  reason: string
  unsubscribe?: string
  locale?: 'en' | 'nb'
}

/** The brand band roles, or null while the vendored profile predates them. All three or none: a band
 * with the navy but without its ink or edge would be a wrong colour, not a partial one. */
export function brandBand(profile: EmailProfile): BrandRoles | null {
  const { brand, onBrand, brandRaised } = profile.colors
  return brand && onBrand && brandRaised ? { brand, onBrand, brandRaised } : null
}

/** One rule per role class for dark readers that honour authored styles (Apple Mail, Outlook.com and
 * the Outlook apps). With the 3.7.0 profile the rules paint its authored dark set, and the band keeps
 * its navy: it is the identity, not a surface. Without that set they reverse the light roles, as before. */
export function darkRules(profile: EmailProfile, prefix = ''): string {
  const night = profile.dark?.colors
  const band = night && brandBand({ ...profile, colors: night })
  const light = profile.colors
  const rules: [string, string][] = night ? [
    ['.canvas', `background:${night.canvas}!important;color:${night.text}!important`],
    ['.surface', `background:${night.surface}!important;color:${night.text}!important;border-color:${night.border}!important`],
    ['.surface td,.surface h1,.surface h2,.surface p', `color:${night.text}!important`],
    ['.surface .muted', `color:${night.muted}!important`],
    ['.surface a', `color:${night.accent}!important`],
    ['.surface a.action', `background:${night.accent}!important;color:${night.onAccent}!important`],
    ['.surface .footer', `border-color:${night.border}!important`],
    ...(band ? [['.surface .brand', `background:${band.brand}!important;color:${band.onBrand}!important;border-color:${band.brandRaised}!important`] as [string, string]] : []),
  ] : [
    ['.canvas', `background:${light.text}!important`],
    ['.surface', `background:${light.accent}!important;border-color:${light.muted}!important`],
    ['.surface td,.surface h1,.surface h2,.surface p,.surface a', `color:${light.surface}!important`],
    ['.surface a.action', `color:${light.text}!important;background:${light.surface}!important`],
    ['.surface .footer', `border-color:${light.muted}!important`],
  ]
  // Every comma-separated part takes the prefix: an unprefixed part would paint light-mode clients too.
  return rules.map(([selector, rule]) => `${selector.split(',').map(part => prefix + part).join(',')}{${rule}}`).join('')
}

/** The header cell: the navy band carrying the white wordmark when the profile has the brand roles
 * (3.7.0), the logo on its white box until then. The band's own corners follow the card's, so a
 * client that ignores overflow:hidden still draws them round. */
export function headerCell(profile: EmailProfile): string {
  const band = brandBand(profile)
  const { radius: r, typography: t, colors: c } = profile
  if (!band) {
    return `<td class="pad" style="padding:24px 32px 0">
<img src="${LOGO_URL}" alt="Portlink" width="137" height="36" style="display:block;border:0;background:${c.surface};padding:6px;border-radius:${r.media}px">
</td>`
  }
  const corner = Math.max(0, r.surface - 1)
  return `<td class="brand pad" bgcolor="${band.brand}" style="padding:18px 32px;background:${band.brand};color:${band.onBrand};border-bottom:1px solid ${band.brandRaised};border-radius:${corner}px ${corner}px 0 0">
<img src="${WORDMARK_URL}" alt="Portlink" width="99" height="26" style="display:block;border:0;width:99px;height:26px;color:${band.onBrand};font-weight:${t.strongWeight};font-size:${t.headingSize}px">
</td>`
}

const dark = (prefix: string) => darkRules(email, prefix)

export function renderMessage({ subject, heading, preheader, content, reason, unsubscribe, locale = 'en' }: Message): RenderedEmail {
  const dir = getLocaleDir(locale)
  const tagline = getServerTranslator('common', locale)('emailFooterTagline')
  const subtitle = preheader.trim().slice(0, 90)
  const unsubscribeText = unsubscribe ? `Unsubscribe: ${unsubscribe}` : ''
  const text = [heading, ...content.map(block => block.text), reason, unsubscribeText, address, CONTACT_EMAIL, 'https://portlink.app/'].filter(Boolean).join('\n\n')
  // The meta says `light only`: the Gmail apps (since 09.2026) stop inverting and show the authored light
  // design. The CSS reset below hands Apple Mail and Outlook.com the dark rules instead; Gmail strips
  // that CSS, so the two never meet. Same reasoning as the platform frame (src/lib/email/frame.ts).
  const html = `<!doctype html>
<html lang="${locale}" dir="${dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><meta name="x-apple-disable-message-reformatting">
<title>${escapeHtml(heading)}</title>
<style>:root{color-scheme:light dark;supported-color-schemes:light dark}
@media only screen and (max-width:620px){.frame{padding:0!important}.pad{padding:20px!important}.surface,.brand{border-radius:0!important}}
@media (prefers-color-scheme:dark){${dark('')}}
${dark('[data-ogsc] ')}${dark('[data-ogsb] ')}
</style></head>
<body class="canvas" style="margin:0;padding:0;background:${color.canvas};${bodyStyle}">
<span aria-hidden="true" style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all">${escapeHtml(subtitle)}${'&zwnj;&nbsp;'.repeat(48)}</span>
<table ${table} class="canvas" width="100%" style="background:${color.canvas}"><tr><td class="frame" align="center" style="padding:24px 0">
<!--[if mso]><table ${table} width="600"><tr><td><![endif]-->
<table ${table} class="surface" width="100%" style="width:100%;max-width:600px;table-layout:fixed;background:${color.surface};border:1px solid ${color.border};border-radius:${radius.surface}px;overflow:hidden;text-align:left">
<tr>${headerCell(email)}</tr><tr><td class="pad" style="padding:24px 32px 12px;${bodyStyle}">
<h1 style="margin:0 0 18px;font-size:${type.headingSize}px;font-weight:${type.strongWeight};line-height:${type.headingLeading}">${escapeHtml(heading)}</h1>
${content.map(block => block.html).join('\n')}
</td></tr><tr><td class="footer muted pad" style="padding:18px 32px;border-top:1px solid ${color.border};font-family:${font};font-size:${type.footerSize}px;line-height:${type.bodyLeading};color:${color.muted}">
${escapeHtml(reason)}${unsubscribe ? ` <a style="color:${color.accent}" href="${href(unsubscribe)}">Unsubscribe</a>` : ''}<br><br>
${escapeHtml(address)}<br>${escapeHtml(tagline)}<br>
<a style="color:${color.accent}" href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a> · <a style="color:${color.accent}" href="https://portlink.app/">portlink.app</a>
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table></body></html>`
  return { subject: subject.replace(/[\r\n]+/g, ' '), html, text }
}
