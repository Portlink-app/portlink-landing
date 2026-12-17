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
for (const { id, html, text, subject, audience } of gallery) {
  assert.ok(text.length && subject.length && Buffer.byteLength(html) < 102400, id)
  for (const value of ['role="presentation"', 'max-width:600px', 'prefers-color-scheme:dark', 'color-scheme', '[data-ogsc]', 'mso-hide:all', email.typography.fontFamily.split(',')[0], email.colors.canvas, email.colors.surface, email.colors.text]) {
    assert.ok(html.includes(value), id + ' lacks ' + value)
  }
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
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(gallery, null, 2) + '\n')
console.log(`Email checks passed for ${gallery.length} synthetic website previews.`)
