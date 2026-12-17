/**
 * POST /api/havn is the answer sheet behind portlink.app/portlink+griegconnect: Norwegian port
 * operators answer the interview questions on their phone, and the answers land in the Portlink
 * inbox as ONE email.
 *
 * WHAT MAKES THIS ROUTE SAFE TO EXEMPT FROM check:access. It never sends to an address the caller
 * supplies. The only recipient is HAVN_TO below, a constant, so the worst a script can do is fill
 * our own inbox, and the rate limit in front of the send bounds that. `scripts/check-mail-routes.mjs`
 * lists this route as exempt by name with exactly that reason; if the recipient ever becomes
 * caller-controlled, move the route under the guard instead of editing the reason.
 *
 * THE ORDER IS STILL THE POINT. Every refusal returns before `new Resend(...)` exists, same as
 * /api/access, so no refusal path can reach the network however the code below is edited later.
 *
 * Everything the caller supplies is interpolated into an HTML email, so every value is escaped.
 */
import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { renderHavn } from '@/lib/email/operations'
import { ANSWER_MAX, QUESTION_BY_ID, QUESTION_IDS, WHO_MAX } from '@/lib/havn/questions'
import { clientIp, rateLimit } from '@/lib/rateLimit'
import { newSubmissionId, saveSubmission } from '@/lib/havn/store'

export const dynamic = 'force-dynamic'

/** Where the answers go. Deliberately NOT ADMIN_EMAIL: that env points at a personal inbox as of
 *  14.09.2026, and Kris asked (22.09.2026) that these land in the shared Portlink address. */
const HAVN_TO = 'admin@portlink.app'
const FROM = 'Portlink <pilot@portlink.app>'

/** Hits per caller. Loose: three people in one car may share one address and send twice each. */
const PER_IP = { limit: 10, windowMs: 60 * 60 * 1000 }

interface Body {
  [key: string]: unknown
  who?: unknown
  answers?: unknown
  /** Tap-first picks per question id: a string, or a string array for multi questions. */
  choices?: unknown
  /** Honeypot. Off-screen and tab-skipped in the form, so only a script fills it. */
  website?: unknown
}

function str(v: unknown, max: number): string {
  return typeof v === 'string' ? v.trim().slice(0, max) : ''
}

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return NextResponse.json({ error: 'Ugyldig forespørsel.' }, { status: 400 })
  }

  if (str(body.website, 10)) {
    // Honeypot tripped. Pretend success so the script moves on.
    return NextResponse.json({ ok: true })
  }

  const who = str(body.who, WHO_MAX)
  const raw = body.answers
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return NextResponse.json({ error: 'Ingen svar mottatt.' }, { status: 400 })
  }

  // Only known question ids, each bounded. Unknown keys are dropped, never echoed.
  const answers = new Map<string, string>()
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!QUESTION_IDS.has(key)) continue
    const text = str(value, ANSWER_MAX)
    if (text) answers.set(key, text)
  }
  // Choices: only known ids, only the options that question actually offers. Anything else is dropped.
  const choices = new Map<string, string[]>()
  const rawChoices = body.choices
  if (rawChoices && typeof rawChoices === 'object' && !Array.isArray(rawChoices)) {
    for (const [key, value] of Object.entries(rawChoices as Record<string, unknown>)) {
      const q = QUESTION_BY_ID.get(key)
      if (!q?.options) continue
      const list = (Array.isArray(value) ? value : [value]).filter((v): v is string => typeof v === 'string' && q.options!.includes(v))
      if (list.length) choices.set(key, q.multi ? list : list.slice(0, 1))
    }
  }
  const answeredIds = new Set([...answers.keys(), ...choices.keys()])
  if (answeredIds.size === 0) {
    return NextResponse.json({ error: 'Svar på minst ett spørsmål før du sender.' }, { status: 400 })
  }

  const ip = clientIp(request)
  if (ip && !rateLimit(`havn:ip:${ip}`, PER_IP)) {
    return NextResponse.json({ error: 'For mange forsøk. Prøv igjen om en time.' }, { status: 429 })
  }

  // Every refusal above returned before this line. Nothing below can run for a refused request.
  const resend = new Resend(process.env.RESEND_API_KEY)

  const sentAt = new Date()
  const res = await resend.emails.send({
    from: FROM,
    to: HAVN_TO,
    ...renderHavn(who, answers, choices, sentAt),
    headers: { 'X-Portlink-Havn': 'answers' },
  })
  if (res.error) {
    console.error('[havn] send failed', res.error)
    return NextResponse.json({ error: 'Kunne ikke sende akkurat nå. Svarene er tatt vare på, prøv igjen om litt.' }, { status: 502 })
  }

  // Second copy, best effort: the same content as JSON in Netlify Blobs, for the admin import
  // later. The email above has already gone; a store failure is logged and changes nothing for
  // the caller.
  try {
    await saveSubmission({
      id: newSubmissionId(),
      receivedAt: sentAt.toISOString(),
      who,
      answers: Object.fromEntries(answers),
      choices: Object.fromEntries(choices),
      questionCount: QUESTION_IDS.size,
      resendId: res.data?.id,
    })
  } catch (err) {
    console.error('[havn] blob store failed', err instanceof Error ? err.message : err)
  }

  return NextResponse.json({ ok: true, answered: answeredIds.size })
}
