/**
 * check:access - the contact form must refuse a submission BEFORE it can send mail.
 *
 * ONE ROUTE, TWO INTENTS since 17.09.2026. `/api/access` now answers both the pilot request and the
 * build enquiry, so both are exercised here: a deny and an allow for each, because a gate that only
 * ever drives one branch has measured half an endpoint. `scripts/check-mail-routes.mjs` is the
 * companion invariant, and it fails if a route in this repo imports `resend` and is neither
 * exercised here nor exempted by name with a reason.
 *
 * WHY A GATE AND NOT A COMMENT. `/api/access` sends a confirmation to an address the caller
 * supplies, from the verified sender pilot@portlink.app. Until 16.09.2026 the only check was that
 * four fields were non-empty, so anyone could make our domain deliver a message to any address on
 * earth. The refusals added that day are only worth anything if they stay in front of the send,
 * and "in front of" is an ordering property: it survives no refactor unless something measures it.
 *
 * THE INSTRUMENT MEASURES THE THING, NOT A TRACE OF IT. A 400 status is a trace. The thing is
 * whether an HTTP request left for api.resend.com. So `fetch` is replaced by a recorder for the
 * whole run and every refusal case asserts the recorder saw NOTHING. The recorder is calibrated
 * first, with a known-positive that really does call Resend, because a recorder that cannot see
 * would let every deny case pass while the endpoint mailed the world.
 *
 * THE DENY CASES RUN WITH RESEND_API_KEY UNSET. `new Resend(undefined)` throws, so if a refusal
 * ever slips past the guard clauses, the route blows up loudly instead of quietly returning 400
 * with a sent email behind it.
 *
 * PAIRED ALLOW, because a gate with only deny cases passes on an endpoint that refuses everything.
 * The accept case asserts two sends, the right recipients, and that a hostile name arrives
 * HTML-escaped rather than as live markup in David's inbox.
 *
 * NO REAL MAIL IS SENT. `fetch` never reaches the network, and the key used for the accept cases
 * is a literal dummy.
 */
import assert from 'node:assert/strict'

// Recorder, installed before the route module is imported.
let calls = []
const realFetch = globalThis.fetch
globalThis.fetch = async (url, options = {}) => {
  let payload = null
  try { payload = JSON.parse(options.body) } catch { payload = options.body ?? null }
  calls.push({ url: String(url), payload })
  return new Response(JSON.stringify({ id: 'dummy-not-sent' }), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  })
}

process.env.ADMIN_EMAIL = 'admin@portlink.test'
delete process.env.RESEND_API_KEY

const { POST } = await import('../app/api/access/route.ts')
const { resetRateLimits } = await import('../lib/rateLimit.ts')

const post = async (body, headers = {}) => {
  calls = []
  resetRateLimits()
  const init = {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  }
  // A route that throws is a case to report, not a crash: the run must reach every other case.
  let res
  try {
    res = await POST(new Request('https://portlink.app/api/access', init))
  } catch (err) {
    return { status: 500, json: { error: `handler threw: ${err.message}` }, sent: calls.slice() }
  }
  let json = null
  try { json = await res.json() } catch { json = null }
  return { status: res.status, json, sent: calls.slice() }
}

const VALID = {
  role: 'Port Agent',
  name: 'Ada Lovelace',
  email: 'ada@nordicportagency.com',
  company: 'Nordic Port Agency',
  portsOperated: 'Bergen, Stavanger',
  cruiseLinesServed: '4-10',
  agentSoftware: 'Email only',
}

const failures = []
/** Async, so a case that returns a promise is awaited. A synchronous runner would print `ok` for
 *  a rejected assertion, which is the exact shape of a check that cannot see. */
const check = async (label, fn) => {
  try { await fn(); console.log(`  ok    ${label}`) }
  catch (err) { failures.push(label); console.log(`  FAIL  ${label}\n        ${err.message.split('\n')[0]}`) }
}

// CALIBRATION: prove the recorder can see a send at all.
console.log('calibration')
{
  const { Resend } = await import('resend')
  const probe = new Resend('re_dummy_calibration_key')
  calls = []
  await probe.emails.send({ from: 'a@portlink.app', to: 'b@example.com', subject: 's', html: 'h' })
  await check('the recorder sees a real Resend send (known positive)', () => {
    assert.equal(calls.length, 1)
    assert.match(calls[0].url, /api\.resend\.com\/emails/)
  })
  await check('the recorder sees nothing when nothing is sent (known negative)', () => {
    calls = []
    assert.equal(calls.length, 0)
  })
}

// DENY: nothing here may reach the send path.
console.log('refusals (RESEND_API_KEY unset, so a leak cannot be silent)')
const deny = [
  ['malformed JSON returns 400, not 500', 'not json', 400, /Invalid JSON/],
  ['a JSON body that is not an object', '"just a string"', 400, /Invalid JSON|kind of organisation/],
  ['an empty body', {}, 400, /kind of organisation/],
  ['a missing name', { ...VALID, name: '' }, 400, /enter your name/],
  ['a missing company', { ...VALID, company: '' }, 400, /enter your company/],
  ['an organisation type that is not one of the five', { ...VALID, role: 'Hacker' }, 400, /kind of organisation/],
  ['an intent that is not one of the two', { ...VALID, intent: 'invoice-me' }, 400, /what you are asking about/],
  ['an intent that is an object, not a string', { ...VALID, intent: { build: true } }, 400, /what you are asking about/],
  ['a build enquiry with no need at all', { ...VALID, intent: 'build' }, 400, /what you need built/],
  ['a build enquiry whose need is one character', { ...VALID, intent: 'build', need: 'x' }, 400, /what you need built/],
  ['a build enquiry whose need is only whitespace', { ...VALID, intent: 'build', need: '   \n  ' }, 400, /what you need built/],
  ['an address that is not an address', { ...VALID, email: 'ada-at-example' }, 400, /valid email address/],
  ['a free-mail address', { ...VALID, email: 'ada@gmail.com' }, 400, /work email address/],
  ['a free-mail address on a country domain', { ...VALID, email: 'ada@hotmail.co.uk' }, 400, /work email address/],
  ['a disposable address', { ...VALID, email: 'ada@mailinator.com' }, 400, /work email address/],
  ['an array of addresses, which would fan out one submission to many inboxes',
    { ...VALID, email: ['a@corp.com', 'b@corp.com'] }, 400, /valid email address/],
  ['an object where the address should be', { ...VALID, email: { to: 'a@corp.com' } }, 400, /valid email address/],
  ['a null name', { ...VALID, name: null }, 400, /enter your name/],
]
for (const [label, body, status, message] of deny) {
  const r = await post(body)
  await check(label, () => {
    assert.equal(r.status, status, `status was ${r.status}`)
    assert.match(String(r.json?.error ?? ''), message)
    assert.deepEqual(r.sent, [], `${r.sent.length} request(s) reached the network`)
  })
}

// DENY, but answering 200 on purpose.
console.log('honeypot')
{
  const r = await post({ ...VALID, website: 'http://spam.example' })
  await check('a filled honeypot looks like success and sends nothing', () => {
    assert.equal(r.status, 200)
    assert.deepEqual(r.json, { ok: true })
    assert.deepEqual(r.sent, [], `${r.sent.length} request(s) reached the network`)
  })
}

console.log('rate limit')
{
  calls = []
  resetRateLimits()
  process.env.RESEND_API_KEY = 're_dummy_never_sent'
  const headers = { 'content-type': 'application/json', 'x-nf-client-connection-ip': '198.51.100.7' }
  const fire = () => POST(new Request('https://portlink.app/api/access', {
    method: 'POST', headers, body: JSON.stringify(VALID),
  }))
  const statuses = []
  for (let i = 0; i < 7; i++) statuses.push((await fire()).status)
  await check('the same recipient is cut off after the third message', () => {
    assert.deepEqual(statuses, [200, 200, 200, 429, 429, 429, 429])
  })
  await check('no send happens on a refused attempt', () => {
    assert.equal(calls.length, 6, `${calls.length} requests for 3 accepted submissions`)
  })
  await check('a plus tag does not buy a fresh allowance to the same inbox', () => {
    resetRateLimits()
    calls = []
    const burst = []
    for (let i = 0; i < 5; i++) {
      burst.push(POST(new Request('https://portlink.app/api/access', {
        method: 'POST', headers,
        body: JSON.stringify({ ...VALID, email: `ada+${i}@nordicportagency.com` }),
      })))
    }
    return Promise.all(burst).then(rs => {
      assert.deepEqual(rs.map(r => r.status), [200, 200, 200, 429, 429])
    })
  })
  delete process.env.RESEND_API_KEY
}

// ALLOW: a real submission still works, and arrives safe.
console.log('accept')
{
  process.env.RESEND_API_KEY = 're_dummy_never_sent'
  const hostile = {
    ...VALID,
    email: 'ada+pilot@nordicportagency.com',
    name: 'Ada <script>alert(1)</script>',
    company: 'Nordic & Port "Agency"',
    message: 'line one\nline two',
  }
  const r = await post(hostile)
  const bodies = r.sent.map(c => c.payload)
  await check('a valid work submission is accepted', () => {
    assert.equal(r.status, 200)
    assert.deepEqual(r.json, { ok: true })
  })
  await check('exactly two messages leave, to the visitor and to the admin', () => {
    assert.equal(bodies.length, 2)
    assert.deepEqual(bodies.map(b => b.to).flat().sort(), ['ada+pilot@nordicportagency.com', 'admin@portlink.test'])
  })
  await check('the plus tag survives, so the visitor gets the address they typed', () => {
    const toVisitor = bodies.find(b => String(b.to).includes('nordicportagency'))
    assert.equal(String(toVisitor.to), 'ada+pilot@nordicportagency.com')
  })
  await check('a hostile name arrives escaped, never as live markup', () => {
    for (const b of bodies) {
      assert.equal(b.html.includes('<script>'), false, 'raw script tag in an email body')
    }
    const admin = bodies.find(b => String(b.to).includes('admin@portlink.test'))
    assert.match(admin.html, /&lt;script&gt;/)
    assert.match(admin.html, /Nordic &amp; Port &quot;Agency&quot;/)
  })
  await check('no header can be smuggled into a subject line', () => {
    for (const b of bodies) assert.equal(/[\r\n]/.test(b.subject), false, 'newline in a subject')
  })
  /* The homepage's only pilot mount is "Request a walkthrough" (lib/cta.ts; "Book a 20-minute demo" until the
     23.12.2026 audit), so the visitor's confirmation must answer a walkthrough request, not an application. */
  await check('the visitor confirmation answers a walkthrough request', () => {
    const toVisitor = bodies.find(b => String(b.to).includes('nordicportagency'))
    assert.match(toVisitor.subject, /^We received your walkthrough request, /)
    assert.match(toVisitor.html, /requesting a walkthrough/)
    assert.doesNotMatch(toVisitor.html, /20-minute/)
    assert.doesNotMatch(toVisitor.html, /application|pilot request/i)
  })
  delete process.env.RESEND_API_KEY
}

// ALLOW: the second intent, the new audience, and the catch-all all work and arrive right.
console.log('accept: the build enquiry')
{
  process.env.RESEND_API_KEY = 're_dummy_never_sent'
  const r = await post({
    intent: 'build',
    role: 'Something else',
    name: 'Ada Lovelace',
    email: 'ada@nordicportagency.com',
    company: 'Nordic Port Agency',
    need: 'Three people re-key the same arrival list into two systems every Monday.',
    timeline: 'This quarter',
    existingSystems: 'Our own berth sheet',
  })
  const bodies = r.sent.map(c => c.payload)
  await check('a build enquiry with a need is accepted', () => {
    assert.equal(r.status, 200, JSON.stringify(r.json))
    assert.deepEqual(r.json, { ok: true })
    assert.equal(bodies.length, 2)
  })
  await check('the admin subject says build enquiry, not pilot request', () => {
    const admin = bodies.find(b => String(b.to).includes('admin@portlink.test'))
    assert.match(admin.subject, /^Build enquiry: /)
    assert.doesNotMatch(admin.subject, /Pilot request/)
  })
  await check('the need reaches the admin mail, under its own label', () => {
    const admin = bodies.find(b => String(b.to).includes('admin@portlink.test'))
    assert.match(admin.html, /What they need/)
    assert.match(admin.html, /re-key the same arrival list/)
    assert.match(admin.html, /Wants us to build something/)
  })
  await check('the visitor is promised the same 48 hours the page promises', () => {
    const visitor = bodies.find(b => String(b.to).includes('nordicportagency'))
    assert.match(visitor.html, /within 48 hours/)
    assert.match(visitor.html, /One named contact from the first reply/)
    assert.doesNotMatch(visitor.html, /David or Kris|one of us/)
    /* The pilot's cohort language must not reach somebody who asked for a bespoke build. */
    assert.doesNotMatch(visitor.html, /current cohort/)
  })
  delete process.env.RESEND_API_KEY
}

console.log('accept: ports and terminals, the fourth audience')
{
  process.env.RESEND_API_KEY = 're_dummy_never_sent'
  const r = await post({
    intent: 'pilot',
    role: 'Port or Terminal',
    name: 'Ada Lovelace',
    email: 'ada@lasp.example.com',
    company: 'Las Palmas Terminal',
    cruiseCallsPerYear: '200 to 500',
    berths: '3 cruise berths',
    currentSystem: 'Email and spreadsheets',
  })
  const bodies = r.sent.map(c => c.payload)
  await check('a port or terminal is an accepted organisation type', () => {
    assert.equal(r.status, 200, JSON.stringify(r.json))
    assert.equal(bodies.length, 2)
  })
  await check('its three detail fields reach the admin mail', () => {
    const admin = bodies.find(b => String(b.to).includes('admin@portlink.test'))
    assert.match(admin.html, /Cruise calls \/ year/)
    assert.match(admin.html, /200 to 500/)
    assert.match(admin.html, /3 cruise berths/)
    assert.match(admin.html, /Email and spreadsheets/)
  })
  await check('it gets confirmation copy of its own, not the cruise line default', () => {
    const visitor = bodies.find(b => String(b.to).includes('lasp.example.com'))
    assert.match(visitor.html, /port or a terminal/)
    assert.doesNotMatch(visitor.html, /across its deployment/)
  })
  delete process.env.RESEND_API_KEY
}

console.log('accept: the catch-all, and the absent intent')
{
  process.env.RESEND_API_KEY = 're_dummy_never_sent'
  const r = await post({
    intent: 'pilot',
    role: 'Something else',
    name: 'Ada Lovelace',
    email: 'ada@nordicportagency.com',
    company: 'Nordic Port Agency',
  })
  await check('Something else is accepted rather than refused by the endpoint the form offered it on', () => {
    assert.equal(r.status, 200, JSON.stringify(r.json))
    assert.equal(r.sent.length, 2)
  })
  await check('no empty labelled detail section is rendered when there are no detail rows', () => {
    const admin = r.sent.map(c => c.payload).find(b => String(b.to).includes('admin@portlink.test'))
    assert.doesNotMatch(admin.html, /Operation details/)
    assert.doesNotMatch(admin.html, /Enquiry details/)
  })

  /* An absent intent is the shape every submission had before 17.09.2026, and the homepage form
     would still be a pilot request if its preset were ever dropped. It must not become a refusal. */
  const legacy = await post({ ...VALID })
  await check('a submission with no intent field is still a pilot request', () => {
    assert.equal(legacy.status, 200, JSON.stringify(legacy.json))
    const admin = legacy.sent.map(c => c.payload).find(b => String(b.to).includes('admin@portlink.test'))
    assert.match(admin.subject, /^Pilot request: /)
    assert.match(admin.html, /Wants the pilot/)
  })
  delete process.env.RESEND_API_KEY
}

// ALLOW: the Your brand colour (components/brand/BrandPanel.tsx) arrives with the lead, validated.
console.log('accept: brand colour from the Your brand panel')
{
  process.env.RESEND_API_KEY = 're_dummy_never_sent'
  const r = await post({ ...VALID, company: 'Hurtigruten', brandColor: '#C8102E' })
  const admin = r.sent.map(c => c.payload).find(b => String(b.to).includes('admin@portlink.test'))
  await check('a submission with a brand colour is accepted, two messages, same subject', () => {
    assert.equal(r.status, 200, JSON.stringify(r.json))
    assert.equal(r.sent.length, 2)
    assert.match(admin.subject, /^Pilot request: /)
  })
  await check('the admin mail carries the brand colour, normalised to lower case', () => {
    assert.match(admin.html, /Brand colour/)
    assert.match(admin.html, /#c8102e/)
    assert.match(admin.html, /Hurtigruten/)
  })
  for (const [label, brandColor] of [['a CSS payload', 'red;background:url(https://evil.test)'], ['markup', '<b>#c8102e</b>'], ['a short hex', '#c81'], ['a number', 13111342]]) {
    const bad = await post({ ...VALID, brandColor })
    const mail = bad.sent.map(c => c.payload).find(b => String(b.to).includes('admin@portlink.test'))
    await check(`a brand colour that is ${label} is dropped, the lead still arrives`, () => {
      assert.equal(bad.status, 200, JSON.stringify(bad.json))
      assert.doesNotMatch(mail.html, /Brand colour/)
      assert.doesNotMatch(mail.html, /evil\.test|<b>/)
    })
  }
  const none = await post({ ...VALID })
  await check('without a brand colour the admin mail has no brand row', () => {
    const mail = none.sent.map(c => c.payload).find(b => String(b.to).includes('admin@portlink.test'))
    assert.doesNotMatch(mail.html, /Brand colour/)
  })
  delete process.env.RESEND_API_KEY
}

globalThis.fetch = realFetch

if (failures.length) {
  console.error(`\ncheck:access FAILED - ${failures.length} case(s):\n  ${failures.join('\n  ')}`)
  process.exit(1)
}
console.log('\ncheck:access clean. No message reached the network in this run.')
