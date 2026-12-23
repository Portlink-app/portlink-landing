/** Offline export and regression check. No route module, storage client or real token is used. */
import assert from 'node:assert/strict'
import { readFileSync, writeFileSync } from 'node:fs'

process.env.NEXT_PUBLIC_SITE_URL = 'https://portlink.app'
process.env.SEATRADE_PRIZE_NAME = 'an iPhone Duo'
globalThis.fetch = () => { throw new Error('The email gallery must not contact a service') }
const { PILOT_ROLES } = await import('../lib/access/eligibility.ts')
const { renderAccessAdmin, renderConfirmation } = await import('../lib/email/access.ts')
const { renderAlert, renderDigest, renderHavn } = await import('../lib/email/operations.ts')
const { renderE1, renderE2, renderE3, renderE4, renderVerifyReminder, renderReferralCredited, renderAdmin, renderOpenAnswers, renderExport, unsubscribeHeaders } = await import('../lib/seatrade/emails.ts')
const { score, bandFor } = await import('../lib/seatrade/scorecard.ts')
const { brandBand, darkRules, headerCell } = await import('../lib/email/wrap.ts')
const { email } = JSON.parse(readFileSync('vendor/portlink-tokens/output-profiles.json', 'utf8'))
const gallery = []
const access = 'lib/email/access.ts'
const operations = 'lib/email/operations.ts'
const seatrade = 'lib/seatrade/emails.ts'
const internal = 'Portlink operations'
const visitor = 'Seatrade participant'
const closed = new Date('2026-12-17T08:00:00Z')
const open = new Date('2026-09-16T08:00:00Z')

function add(id, title, category, audience, trigger, source, message) {
  gallery.push({ id: 'landing-' + id, title, category, audience, trigger, source, status: 'Template', ...message })
}

const base = { name: 'Avery Smith', company: 'North Fjord', email: 'avery@example.com' }
const details = {
  'Cruise Line': { fleetSize: '6', portCallsPerYear: '320', currentPdaTool: 'Spreadsheets' },
  'Port or Terminal': { cruiseCallsPerYear: '160', berths: '3', currentSystem: 'Email' },
  'Port Agent': { portsOperated: 'Bergen, Oslo', cruiseLinesServed: '4', agentSoftware: 'Shared calendar' },
  'Tour Operator': { destinationsCount: '8', groupSizeTypical: '18', bookingLeadTime: '3 months' },
  'Something else': {},
}
assert.deepEqual(Object.keys(details), PILOT_ROLES)
for (const role of PILOT_ROLES) {
  const slug = role.toLowerCase().replaceAll(' ', '-')
  const request = { ...base, role, intent: 'pilot', ...details[role] }
  add('demo-' + slug, 'Demo request · ' + role, 'Transactional', role, 'A visitor requests a product walkthrough.', access, renderConfirmation(request))
  add('demo-admin-' + slug, 'Demo lead · ' + role, 'Internal', internal, 'A visitor submits a demo request as ' + role + '.', access, renderAccessAdmin(request))
}
const build = { ...base, intent: 'build', role: 'Something else', need: 'We need to reconcile berth assignments with the arrival schedule.', timeline: 'Next quarter', existingSystems: 'Port calendar' }
add('build', 'Project enquiry received', 'Transactional', 'Website visitor', 'A visitor asks Portlink to build software.', access, renderConfirmation(build))
add('build-admin', 'New project enquiry', 'Internal', internal, 'The contact form receives a project brief.', access, renderAccessAdmin(build))
add('havn', 'Port interview responses', 'Internal', internal, 'A Norwegian port operator submits the questionnaire.', operations, renderHavn('Nordhavn', new Map([['q1', 'Vi bekrefter kaiplass på e-post.']]), new Map([['q3', ['AIS', 'Agenten']]]), closed))

const leads = 'https://portlink.app/leads/'
const company = { name: base.company, domain: 'example.com', icp: true, people: [], visits: 4, visitors: 2, score: 35, reasons: ['Two visitors', 'Opened the demo'], pages: new Map([['/platform/', 3], ['/contact/', 1]]) }
const other = { ...company, name: 'Harbour Tours', domain: 'example.org', visits: 2 }
const person = { ...base, visits: 2 }
const funnel = { visits: 8, deepScroll: 6, ctaClick: 4, formStarted: 2, formSent: 1, ctas: { demo: 3, contact: 1 } }
add('lead', 'Company activity alert', 'Internal', internal, 'One company reaches the daily alert threshold.', operations, renderAlert([company], leads))
add('leads', 'Multiple company alerts', 'Internal', internal, 'Several companies reach the alert threshold.', operations, renderAlert([company, other], leads))
add('digest', 'Website visitor digest', 'Internal', internal, 'The daily report runs after a day with identified visitors.', operations, renderDigest(funnel, [company, other], [person], leads))
add('digest-anonymous', 'Anonymous visitor digest', 'Internal', internal, 'The site receives visits with no known companies or people.', operations, renderDigest(funnel, [], [], leads))

const answers = { role: 'agent', volume: '100-500', system: 'email', reentry: 'few', change: 'email', status: 'hour', pain: 'versions' }
const lead = { ...base, id: 'preview-scorecard', answers, result: score(answers), referralCode: 'PREVIEW' }
for (const [when, suffix, label] of [[closed, '', ''], [open, '-draw', ' · 2026 draw']]) {
  const event = (trigger) => suffix ? 'Historical example. ' + trigger : trigger
  add('scorecard' + suffix, 'Friction scorecard' + label, 'Transactional', visitor, event('Someone completes the website scorecard.'), seatrade, renderE1(lead, { when }))
  add('scorecard-verified' + suffix, 'Confirmed scorecard' + label, 'Transactional', visitor, event('A confirmed participant requests the scorecard again.'), seatrade, renderE1(lead, { when, confirmed: true }))
  add('verify' + suffix, 'Confirmation reminder' + label, 'Access', visitor, event('A work email remains unconfirmed after 20 hours.'), seatrade, renderVerifyReminder(lead, when))
  add('referral' + suffix, 'Referral confirmed' + label, 'Transactional', visitor, event('An invited colleague confirms a work email.'), seatrade, renderReferralCredited(lead, 2, 1, when))
  add('benchmark' + suffix, 'Seatrade benchmark' + label, 'Marketing', visitor, event('The first scheduled follow-up shares the show benchmark.'), seatrade, renderE2(lead, when))
}
add('changes', 'Port call recommendations', 'Marketing', visitor, 'The second follow-up covers operational handoffs.', seatrade, renderE3(lead))
add('pilot', 'Seatrade pilot invitation', 'Marketing', visitor, 'The final follow-up offers a product demo.', seatrade, renderE4(lead))
add('scorecard-admin', 'New Seatrade lead', 'Internal', internal, 'A visitor completes the scorecard.', seatrade, renderAdmin({ ...lead, source: 'QR', submissions: 1, emailDomain: 'example.com', domainMatch: 'unclear' }))
add('answers', 'Seatrade follow-up answers', 'Internal', internal, 'A visitor adds free-text answers after submitting a scorecard.', seatrade, renderOpenAnswers(lead, { friction: 'The berth changed after the shuttle left.', wish: 'One shared arrival time.' }))
add('export', 'Seatrade CSV export', 'Internal', internal, 'An authenticated administrator requests the lead list.', seatrade, renderExport(12, { n: 10, avg: 54, emailShare: 0.6 }, '2026-12-17 08:00'))

assert.equal(new Set(gallery.map(row => row.id)).size, gallery.length)
// The vendored profile decides which header and which dark rules every mail carries; both shapes are
// asserted below, so the same checks hold before and after the 3.7.0 vendor sync.
const band = brandBand(email)
const night = email.dark?.colors
for (const { id, html, text, subject, audience } of gallery) {
  assert.ok(text.length && subject.length && Buffer.byteLength(html) < 102400, id)
  // Gmail keeps at most 16 384 characters of style; past that it drops the block and the dark rules with it.
  assert.ok((html.match(/<style>([^]*?)<\/style>/)?.[1].length ?? Infinity) < 16384, id + ' style block too long for Gmail')
  for (const value of ['role="presentation"', 'max-width:600px', 'prefers-color-scheme:dark', '[data-ogsc]', '[data-ogsb]', 'mso-hide:all', email.typography.fontFamily.split(',')[0], email.colors.canvas, email.colors.surface, email.colors.text,
    // The Gmail apps honour `light only` (09.2026); the CSS reset hands Apple Mail and Outlook.com the dark rules.
    '<meta name="color-scheme" content="light only">', '<meta name="supported-color-schemes" content="light only">', '<meta name="x-apple-disable-message-reformatting">', ':root{color-scheme:light dark',
    ...(band ? [`bgcolor="${band.brand}"`, `border-bottom:1px solid ${band.brandRaised}`, 'portlink-wordmark-on-navy.png" alt="Portlink" width="99" height="26"'] : ['portlink-logo.png" alt="Portlink" width="137" height="36"']),
    ...(night ? [`.canvas{background:${night.canvas}!important;color:${night.text}!important}`, `.surface a.action{background:${night.accent}!important;color:${night.onAccent}!important}`] : [`.canvas{background:${email.colors.text}!important}`]),
  ]) {
    assert.ok(html.includes(value), id + ' lacks ' + value)
  }
  assert.ok(!html.includes(band ? 'portlink-logo.png' : 'portlink-wordmark-on-navy.png'), id + ' draws both header variants')
  assert.doesNotMatch(html, /<script|javascript:|[?&]k=|<iframe|[\u2013\u2014]/i, id)
  assert.doesNotMatch(text, /[?&]k=|[\u2013\u2014]/, id)
  if (html.includes('class="action"')) assert.ok(html.includes('<v:roundrect'), id)
  if (audience === visitor) {
    const headers = unsubscribeHeaders(lead.id)
    const url = headers['List-Unsubscribe'].slice(1, -1)
    assert.ok(html.includes(url) && text.includes(url), id)
    assert.equal(headers['List-Unsubscribe-Post'], 'List-Unsubscribe=One-Click')
    if (!id.endsWith('-draw')) assert.doesNotMatch(text, /iPhone Duo|your entry is active|entries close/i)
  }
}
// Check the scorecard hierarchy in both MIME parts, across every score band.
for (const value of [0, 55, 100]) {
  const band = bandFor(value)
  const result = { ...lead.result, score: value, band }
  const mail = renderE1({ ...lead, result }, { when: closed })
  assert.ok(mail.html.includes(`>${value}</strong><br>`))
  assert.ok(mail.html.includes(`>${band.label}</strong>`))
  assert.ok(mail.text.includes(`${value} out of 100 · ${band.label}`))
  assert.equal(mail.html.match(/<li /g)?.length, result.findings.length)
  result.findings.forEach((item, index) => assert.ok(mail.text.includes(`${index + 1}. ${item.title}\n${item.body}`)))
  assert.ok(mail.html.indexOf('out of 100') < mail.html.indexOf('<ol '))
  assert.ok(mail.html.indexOf('</ol>') < mail.html.indexOf('Confirm my email'))
}
const { QUESTION_IDS, ANSWER_MAX } = await import('../lib/havn/questions.ts')
const answersAtLimit = new Map([...QUESTION_IDS].map(id => [id, 'å'.repeat(ANSWER_MAX)]))
const report = renderHavn('Nordhavn', answersAtLimit, new Map(), closed)
assert.ok(Buffer.byteLength(report.html) < 102400)
assert.ok(report.attachments[0].content.toString().includes('å'.repeat(ANSWER_MAX)))
assert.equal(report.text.split('å'.repeat(ANSWER_MAX)).length - 1, QUESTION_IDS.size)
const hostile = renderAccessAdmin({ ...build, name: 'Sam\r\nBcc: a@example.com', need: '<script>alert(1)</script>' })
assert.doesNotMatch(hostile.subject, /[\r\n]/)
assert.match(hostile.html, /&lt;script&gt;/)
assert.doesNotMatch(hostile.html, /<script>/)
assert.match(hostile.text, /<script>/)
// Known positive and known negative for the profile reader, independent of what is vendored. The 3.1.0 shape
// (light roles only) must keep the logo box and the reversal of the light roles; the 3.7.0 shape (brand roles
// and an authored dark set, values from the @portlink/tokens 3.7.0 release) must draw the navy band and paint
// the dark set, with no light role reversed into it.
const roles = ['accent', 'onAccent', 'text', 'muted', 'canvas', 'surface', 'border']
const lightOnly = { ...email, colors: Object.fromEntries(roles.map(role => [role, email.colors[role]])), dark: undefined }
const trio = { brand: '#0A2342', onBrand: '#FFFFFF', brandRaised: '#1E3A5F' }
const released = {
  ...email,
  colors: { ...lightOnly.colors, accent: '#176D7A', onAccent: '#FFFFFF', ...trio },
  dark: { colors: { accent: '#6BD9D4', onAccent: '#062B2E', text: '#F2F2F3', muted: '#A6A6AD', canvas: '#0E0E10', surface: '#19191C', border: '#26262B', ...trio } },
}
assert.equal(brandBand(lightOnly), null)
assert.deepEqual(brandBand(released), trio)
assert.equal(brandBand({ ...released, colors: { ...released.colors, brandRaised: undefined } }), null, 'two of three brand roles is not a band')
const logoBox = headerCell(lightOnly)
assert.ok(logoBox.includes('portlink-logo.png') && logoBox.includes(`background:${lightOnly.colors.surface};padding:6px`), 'the 3.1.0 shape keeps the logo box')
assert.doesNotMatch(logoBox, /bgcolor|wordmark|class="brand/)
const navyBand = headerCell(released)
for (const value of ['class="brand pad"', 'bgcolor="#0A2342"', 'background:#0A2342', 'color:#FFFFFF', 'border-bottom:1px solid #1E3A5F', 'border-radius:11px 11px 0 0', 'portlink-wordmark-on-navy.png" alt="Portlink" width="99" height="26"']) {
  assert.ok(navyBand.includes(value), 'the 3.7.0 band lacks ' + value)
}
assert.doesNotMatch(navyBand, /portlink-logo\.png|padding:6px/)
const reversal = darkRules(lightOnly)
for (const value of [`.canvas{background:${lightOnly.colors.text}!important}`, `.surface{background:${lightOnly.colors.accent}!important;border-color:${lightOnly.colors.muted}!important}`, `.surface a.action{color:${lightOnly.colors.text}!important;background:${lightOnly.colors.surface}!important}`, `.surface .footer{border-color:${lightOnly.colors.muted}!important}`]) {
  assert.ok(reversal.includes(value), 'the 3.1.0 reversal lacks ' + value)
}
assert.doesNotMatch(reversal, /\.brand|\.muted/)
const authored = darkRules(released)
for (const value of ['.canvas{background:#0E0E10!important;color:#F2F2F3!important}', '.surface{background:#19191C!important;color:#F2F2F3!important;border-color:#26262B!important}', '.surface td,.surface h1,.surface h2,.surface p{color:#F2F2F3!important}', '.surface .muted{color:#A6A6AD!important}', '.surface a{color:#6BD9D4!important}', '.surface a.action{background:#6BD9D4!important;color:#062B2E!important}', '.surface .footer{border-color:#26262B!important}', '.surface .brand{background:#0A2342!important;color:#FFFFFF!important;border-color:#1E3A5F!important}']) {
  assert.ok(authored.includes(value), 'the 3.7.0 dark set lacks ' + value)
}
for (const value of [released.colors.text, released.colors.accent, released.colors.canvas, released.colors.muted, released.colors.border]) assert.ok(!authored.includes(value), 'a light role is reversed into the authored dark set: ' + value)
// Every selector part takes the Outlook.com prefix: one unprefixed part (`[data-ogsc] .surface td,.surface h1`)
// would paint the h1 white in every client in light mode.
for (const profile of [lightOnly, released]) {
  const selectors = darkRules(profile, '[data-ogsc] ').split('}').filter(Boolean).flatMap(rule => rule.slice(0, rule.indexOf('{')).split(','))
  assert.ok(selectors.length >= 6 && selectors.every(part => part.startsWith('[data-ogsc] .')), 'an unprefixed dark selector: ' + selectors.find(part => !part.startsWith('[data-ogsc] .')))
}
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(gallery, null, 2) + '\n')
console.log(`Email checks passed for ${gallery.length} synthetic website previews.`)
