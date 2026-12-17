/**
 * POST /api/access is the one contact endpoint: the pilot request and the build enquiry.
 *
 * ONE ROUTE, TWO INTENTS, from 17.09.2026. `/contact/` asks what the visitor wants before it asks
 * anything else, and `AccessSection` on the homepage asks the same form with `intent=pilot` already
 * chosen. Both post here. A second endpoint would mean a second refuse-before-send ordering to
 * prove, and `scripts/check-access-guard.mjs` proves exactly one.
 *
 * 1. Refuse anything that is not a well-formed submission: unparseable JSON, a filled honeypot, a
 *    missing or oversized field, an unknown role, or an address that is not a work email.
 * 2. Only then construct the mail client and send two messages: a confirmation to the person and
 *    a notification to the admin.
 *
 * THE ORDER IS THE POINT. Every refusal returns before `new Resend(...)` exists, so no refusal can
 * reach the network however the code below is later edited. `scripts/check-access-guard.mjs`
 * asserts exactly that, with `RESEND_API_KEY` unset and `fetch` replaced by a tripwire.
 *
 * WHAT IT IS GUARDING. The confirmation goes to an address supplied by the caller, from our
 * verified sender. Unguarded, that is one message to any address on earth, on demand, signed by
 * portlink.app, which is a sender-reputation problem long before it is a spam problem. Everything
 * the caller supplies also lands inside two HTML emails, so every interpolated value is escaped.
 */
import { NextResponse } from 'next/server'
import { Resend } from 'resend'
import { renderAccessAdmin, renderConfirmation } from '@/lib/email/access'
import {
  isContactIntent,
  isContactProduct,
  isPilotRole,
  pilotEmailProblem,
  recipientKey,
  type ContactIntent,
  type ContactProduct,
  type PilotRole,
} from '@/lib/access/eligibility'
import { clientIp, rateLimit } from '@/lib/rateLimit'
import { isApprovedVerticalSlug } from '@/lib/embark-verticals/types'

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@portlink.app'

/** Hits per caller and per recipient. Deliberately loose: a person fills this form once. */
const PER_IP = { limit: 5, windowMs: 10 * 60 * 1000 }
const PER_RECIPIENT = { limit: 3, windowMs: 60 * 60 * 1000 }

/** A cleaned submission. Referenced by name from `app/privacy/page.tsx`; keep it descriptive. */
export interface AccessRequest {
  /** Use the platform, or have us build something. Selects the confirmation and the admin block. */
  intent: ContactIntent
  role: PilotRole
  name: string
  email: string
  company: string
  // Cruise line
  fleetSize?: string
  portCallsPerYear?: string
  currentPdaTool?: string
  // Port or terminal
  cruiseCallsPerYear?: string
  berths?: string
  currentSystem?: string
  // Port agency
  portsOperated?: string
  cruiseLinesServed?: string
  agentSoftware?: string
  // Tour operator
  destinationsCount?: string
  groupSizeTypical?: string
  bookingLeadTime?: string
  // Build enquiry
  need?: string
  timeline?: string
  existingSystems?: string
  // Shared
  keyPorts?: string
  message?: string
  /** Optional product selection from /contact/?product=embark|platform|wheelhouse. */
  product?: ContactProduct
  /** Optional brand colour from the site's Your brand panel: exactly #rrggbb, or absent. */
  brandColor?: string
  /** Optional Embark vertical slug when submitted from /embark/for/[slug]/. */
  vertical?: string
  /** Optional first-party UTM parameters captured from the landing URL. */
  utm_source?: string
  utm_medium?: string
  utm_campaign?: string
  utm_term?: string
  utm_content?: string
}

/** Anything a caller can put on the wire. Nothing here is trusted to be a string. */
interface Body {
  [key: string]: unknown
  /** Honeypot. Off-screen and tab-skipped in the form, so only a script fills it. */
  website?: unknown
}

/**
 * A single-line value: trimmed, capped, control characters removed. The removal is what stops a
 * name or a company from carrying a newline into an email subject header.
 */
function line(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u001F\u007F]/g, ' ').trim().slice(0, max)
}

/** The free-text message, where real line breaks are meaningful and kept. */
function block(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ').trim().slice(0, max)
}

/** Empty optional fields drop out of the admin email rather than rendering as blank rows. */
function optional(value: unknown, max: number): string | undefined {
  return line(value, max) || undefined
}

function refuse(error: string, status = 400) {
  return NextResponse.json({ error }, { status })
}

// POST handler

export async function POST(request: Request) {
  let body: Body
  try {
    body = (await request.json()) as Body
  } catch {
    return refuse('Invalid JSON')
  }
  if (!body || typeof body !== 'object') return refuse('Invalid JSON')

  // Honeypot first, and it answers with success: a script that is told it failed tries again.
  if (line(body.website, 10)) return NextResponse.json({ ok: true })

  /*
   * `intent` defaults to the pilot only when it is genuinely ABSENT, which is what every submission
   * before 17.09.2026 meant and what the homepage form means when its preset is in place.
   *
   * ⛔ ABSENT AND MALFORMED ARE NOT THE SAME THING, and collapsing them is how the old `role` field
   * used to fall through to the Cruise Line template. `line()` answers '' for a number, an object
   * and an array alike, so `line(...) || 'pilot'` would accept `intent: { build: true }` as a pilot
   * request and send that person the wrong mail. Caught by this route's own guard, which is the
   * only reason it is not shipped: the case reads as a pass in every status code.
   */
  const rawIntent = body.intent === undefined || body.intent === null ? 'pilot' : line(body.intent, 20)
  const role = line(body.role, 40)
  const name = line(body.name, 80)
  const email = line(body.email, 160)
  const company = line(body.company, 120)
  const need = block(body.need, 2000)

  if (!isContactIntent(rawIntent)) return refuse('Please tell us what you are asking about.')
  const intent: ContactIntent = rawIntent
  if (!isPilotRole(role)) return refuse('Please choose the kind of organisation you work in.')
  if (name.length < 2) return refuse('Please enter your name.')
  if (company.length < 2) return refuse('Please enter your company.')
  if (intent === 'build' && need.length < 2) return refuse('Please tell us what you need built.')

  const emailProblem = pilotEmailProblem(email)
  if (emailProblem) return refuse(emailProblem)

  const ip = clientIp(request)
  if (ip && !rateLimit(`access:ip:${ip}`, PER_IP)) {
    return refuse('Too many requests. Please try again in a few minutes.', 429)
  }
  if (!rateLimit(`access:to:${recipientKey(email)}`, PER_RECIPIENT)) {
    return refuse('We have already sent a confirmation to that address. Please check your inbox.', 429)
  }

  const rawProduct = line(body.product, 20)
  const product = isContactProduct(rawProduct) ? rawProduct : undefined

  const data: AccessRequest = {
    intent,
    role,
    name,
    email,
    company,
    product,
    fleetSize: optional(body.fleetSize, 40),
    portCallsPerYear: optional(body.portCallsPerYear, 40),
    currentPdaTool: optional(body.currentPdaTool, 60),
    cruiseCallsPerYear: optional(body.cruiseCallsPerYear, 40),
    berths: optional(body.berths, 40),
    currentSystem: optional(body.currentSystem, 60),
    portsOperated: optional(body.portsOperated, 200),
    cruiseLinesServed: optional(body.cruiseLinesServed, 40),
    agentSoftware: optional(body.agentSoftware, 60),
    destinationsCount: optional(body.destinationsCount, 40),
    groupSizeTypical: optional(body.groupSizeTypical, 40),
    bookingLeadTime: optional(body.bookingLeadTime, 40),
    need: need || undefined,
    timeline: optional(body.timeline, 40),
    existingSystems: optional(body.existingSystems, 200),
    keyPorts: optional(body.keyPorts, 200),
    message: block(body.message, 2000) || undefined,
    brandColor: typeof body.brandColor === 'string' && /^#[0-9a-f]{6}$/i.test(body.brandColor.trim()) ? body.brandColor.trim().toLowerCase() : undefined,
    vertical: typeof body.vertical === 'string' && isApprovedVerticalSlug(body.vertical.trim()) ? body.vertical.trim() : undefined,
    utm_source: optional(body.utm_source, 120),
    utm_medium: optional(body.utm_medium, 120),
    utm_campaign: optional(body.utm_campaign, 120),
    utm_term: optional(body.utm_term, 120),
    utm_content: optional(body.utm_content, 120),
  }

  // Nothing above this line can reach the network. The client is built only for a submission that
  // has already been accepted.
  const resend = new Resend(process.env.RESEND_API_KEY)

  const [confirmation, admin] = await Promise.all([
    resend.emails.send({
      from: 'Portlink <pilot@portlink.app>',
      to: data.email,
      ...renderConfirmation(data),
    }),
    resend.emails.send({
      from: 'Portlink <pilot@portlink.app>',
      to: ADMIN_EMAIL,
      replyTo: data.email,
      ...renderAccessAdmin(data),
    }),
  ])

  if (confirmation.error || admin.error) {
    console.error('Resend errors:', { confirmation: confirmation.error, admin: admin.error })
    return NextResponse.json({ error: 'Failed to send' }, { status: 500 })
  }

  return NextResponse.json({ ok: true })
}
