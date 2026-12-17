/** Seatrade scorecard and follow-ups. Scheduled mail is frozen when booked, so callers
 * pass the intended delivery date to any copy that depends on the draw deadline. */
import { ctaButton, fields, link, numberedFindings, paragraph, renderMessage, replyLink, scoreSummary, section, type RenderedEmail } from '@/lib/email/wrap'
import { DRAW, EVENT, PILOT_URL, PRIZE_NAME, REFERRAL_CAP, REPORT_PATH, SITE_URL, TERMS_PATH, drawIsOpen, meUrl, referralUrl, verifyUrl } from './config'
import { ROLE_LABELS, ROLE_LINES, type ScoreResult, QUESTIONS, type Answers, optionFor } from './scorecard'
import { OPEN_QUESTIONS, type OpenAnswers } from './openQuestions'
import type { Stats } from './store'

export interface LeadEmailInput {
  id: string
  name: string
  email: string
  company: string
  answers: Answers
  result: ScoreResult
  referralCode: string
}

export function unsubscribeUrl(id: string): string {
  return `${SITE_URL}/api/seatrade/unsubscribe/?t=${encodeURIComponent(id)}`
}

export function unsubscribeHeaders(id: string): Record<string, string> {
  return {
    'List-Unsubscribe': `<${unsubscribeUrl(id)}>`,
    'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
  }
}

const reportUrl = `${SITE_URL}${REPORT_PATH}`

function toLead(lead: LeadEmailInput, subject: string, preheader: string, blocks: ReturnType<typeof paragraph>[]): RenderedEmail {
  return renderMessage({
    subject, heading: subject, preheader,
    content: [
      paragraph(`Hi ${lead.name.trim().split(/\s+/)[0]},`),
      ...blocks,
      paragraph('Kind regards,\nDavid Bakke, Co-Founder, Portlink AS'),
    ],
    reason: `You requested your port call friction score at ${EVENT.name}. Reply if you want to withdraw your entry.`,
    unsubscribe: unsubscribeUrl(lead.id),
  })
}

function drawDetails(lead: LeadEmailInput, confirmed: boolean, when: Date) {
  const open = drawIsOpen(when)
  return [
    ...(open ? [section(`The Seatrade Med draw for ${PRIZE_NAME}`)] : []),
    ...(confirmed
      ? [paragraph(open ? 'Your email is confirmed and your entry is active.' : 'Your email is confirmed.')]
      : [
          paragraph(open ? 'Confirm your work email to activate your entry.' : 'Confirm your work email to open your scorecard page. The prize draw has closed.'),
          ctaButton(verifyUrl(lead.id), 'Confirm my email'),
        ]),
    ...(open ? [
      paragraph(`Each colleague who uses your invitation link and confirms a work email adds one entry for you, up to ${REFERRAL_CAP}. Entries close ${DRAW.closesLabel}. The draw takes place on ${DRAW.drawLabel}.`),
      link(`Your invitation link (${lead.referralCode})`, referralUrl(lead.referralCode)),
      link('Draw terms', `${SITE_URL}${TERMS_PATH}`),
    ] : []),
  ]
}

export function renderE1(lead: LeadEmailInput, opts: { confirmed?: boolean; when?: Date } = {}) {
  const { result } = lead
  return toLead(lead, `Your port call friction score: ${result.score}/100`, 'See where your team spends time on each port call.', [
    paragraph(`Here is the scorecard you requested at ${EVENT.name}, based on your answers for ${lead.company}.`),
    scoreSummary(result.score, result.band.label, result.band.descriptor),
    section('Where the friction is'),
    numberedFindings(result.findings),
    ...drawDetails(lead, !!opts.confirmed, opts.when ?? new Date()),
    paragraph(ROLE_LINES[lead.answers.role] ?? ROLE_LINES.other),
    link('Compare your result with the Seatrade benchmark', reportUrl),
    paragraph('Reply if you’d like to walk through one of your port calls with us.'),
  ])
}

export function renderVerifyReminder(lead: LeadEmailInput, when = new Date()) {
  return toLead(lead, drawIsOpen(when) ? 'Your entry is not active yet' : 'Confirm your email for your scorecard', 'Confirm the work email you used for your Seatrade scorecard.', [
    paragraph(`You scored ${lead.result.score}/100 at ${EVENT.name}.`),
    ...drawDetails(lead, false, when),
    paragraph('If you did not sign up, you can ignore this email.'),
  ])
}

export function renderReferralCredited(lead: LeadEmailInput, entries: number, countedReferrals: number, when = new Date()) {
  const open = drawIsOpen(when)
  return toLead(lead, open ? `Your draw total is now ${entries}` : 'A colleague confirmed their email', 'Someone you invited confirmed their work email at Seatrade.', [
    paragraph('Someone you invited just confirmed their work email.'),
    ...(open ? [
      paragraph(`You have ${entries} ${entries === 1 ? 'entry' : 'entries'} in the draw for ${PRIZE_NAME}. Invitations account for ${countedReferrals} of these, up to a limit of ${REFERRAL_CAP}.`),
      link('Your invitation link', referralUrl(lead.referralCode)),
    ] : [paragraph('The prize draw has closed. New confirmations no longer count towards the draw.')]),
    ctaButton(meUrl(lead.id), 'See my entries'),
  ])
}

export function renderE2(lead: LeadEmailInput, when = new Date()) {
  return toLead(lead, 'How Seatrade Med scored', 'Compare your port calls with the Seatrade benchmark.', [
    paragraph(`You scored ${lead.result.score}/100. Compare your answers with the other teams at ${EVENT.name}. See how often they retype data and how changes reach their partners.`),
    ctaButton(reportUrl, 'Open the live benchmark'),
    ...(drawIsOpen(when) ? [
      paragraph(`Entries in the draw for ${PRIZE_NAME} close ${DRAW.closesLabel}.`),
      link('Your entries and invitation link', meUrl(lead.id)),
    ] : []),
    paragraph(ROLE_LINES[lead.answers.role] ?? ROLE_LINES.other),
    paragraph('Reply to arrange a 20-minute walkthrough using one of your port calls.'),
  ])
}

export function renderE3(lead: LeadEmailInput) {
  return toLead(lead, 'How to reduce repeat work on port calls', 'Start with the handoffs you described in your scorecard.', [
    fields([
      ['Your current system', optionFor('system', lead.answers.system)?.label],
      ['How changes travel', optionFor('change', lead.answers.change)?.label],
    ]),
    section('Keep one record per call'),
    paragraph('Give the cruise line, agent, port and tour operator access to the same call. Keep earlier changes on the record.'),
    section('Notify the people affected'),
    paragraph('When the berth or arrival time changes, tell the teams whose plans depend on it.'),
    section('Reuse the data'),
    paragraph('Carry vessel and passenger details into the next document without typing them again.'),
    ctaButton(`${SITE_URL}/platform/`, 'Explore Portlink Platform'),
  ])
}

export function renderE4(lead: LeadEmailInput) {
  return toLead(lead, 'A pilot for your port calls', 'A walkthrough can help you decide whether to start a pilot.', [
    paragraph(`${lead.company} scored ${lead.result.score}/100. Bring a recent port call to a walkthrough and we’ll look at the handoffs that cost your team the most time.`),
    section('How a pilot works'),
    paragraph('You work directly with us to decide what to test. We agree commercial terms before work starts.'),
    paragraph('We help your team get set up and bring in your existing data.'),
    ctaButton(PILOT_URL, 'Request a demo'),
    paragraph('You can also reply to this email. We’ll get back to you within 48 hours.'),
  ])
}

export interface AdminInput extends LeadEmailInput {
  source: string
  submissions: number
  emailDomain: string
  domainMatch: 'likely' | 'unclear'
  roleDetail?: string
  referrer?: { name: string; company: string; code: string }
}

const contact = (lead: Pick<LeadEmailInput, 'email' | 'company'>) =>
  ctaButton(replyLink(lead.email, `Portlink at Seatrade Med, ${lead.company}`), 'Reply to the lead')

export function renderAdmin(lead: AdminInput) {
  const role = ROLE_LABELS[lead.answers.role] ?? lead.answers.role
  return renderMessage({
    subject: `Seatrade lead: ${lead.name}, ${lead.company} (${role}) · ${lead.result.score}/100`,
    heading: `Seatrade lead: ${lead.name}`,
    preheader: 'Review the company, email domain and scorecard answers.',
    content: [
      paragraph(`${role} · ${lead.result.score}/100 · ${lead.result.band.label}`),
      fields([
        ['Submission', String(lead.submissions)], ['Email', lead.email], ['Company', lead.company], ['Role detail', lead.roleDetail],
        ['Domain', `${lead.emailDomain} (${lead.domainMatch === 'likely' ? 'matches company' : 'check against company'})`],
        ['Source', lead.source], ['Invited by', lead.referrer ? `${lead.referrer.name}, ${lead.referrer.company} (${lead.referrer.code})` : 'Direct'],
        ['Their code', lead.referralCode],
      ]),
      section('Answers'),
      fields(QUESTIONS.map(q => {
        const option = optionFor(q.id, lead.answers[q.id])
        return [q.id, (option?.label ?? lead.answers[q.id]) + (option?.points ? ` (+${option.points})` : '')]
      })),
      contact(lead),
      link('Request the full lead list as CSV', `${SITE_URL}/api/seatrade/export/`),
    ],
    reason: 'You receive new Seatrade scorecards from portlink.app.',
  })
}

export function renderOpenAnswers(lead: Pick<LeadEmailInput, 'id' | 'name' | 'email' | 'company'>, answers: OpenAnswers) {
  return renderMessage({
    subject: `Seatrade answers: ${lead.name}, ${lead.company}`,
    heading: `Additional answers from ${lead.name}`,
    preheader: 'A Seatrade participant added details to their scorecard.',
    content: [
      paragraph(`${lead.company} · ${lead.email}`),
      ...OPEN_QUESTIONS.flatMap(q => answers[q.id] ? [section(q.label), paragraph(answers[q.id]!)] : []),
      contact(lead),
    ],
    reason: 'You receive follow-up answers from Seatrade participants.',
  })
}

export function renderExport(count: number, stats: Pick<Stats, 'n' | 'avg' | 'emailShare'>, stamp: string) {
  return renderMessage({
    subject: `Seatrade leads export · ${count} leads · ${stamp}Z`,
    heading: 'Your Seatrade lead list',
    preheader: 'The CSV attachment includes submissions and draw eligibility.',
    content: [
      paragraph(`The attached CSV contains ${count} scorecard submissions. The live benchmark includes ${stats.n} of them.`),
      paragraph(stats.avg !== null ? `Average score: ${stats.avg}/100. Email or single-inbox port calls: ${Math.round((stats.emailShare ?? 0) * 100)} %.` : 'No benchmark yet.'),
    ],
    reason: 'An administrator requested a Seatrade CSV export.',
  })
}
