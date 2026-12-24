import type { AccessRequest } from '@/app/api/access/route'
import { CONTACT_PRODUCT_LABEL, type PilotRole } from '@/lib/access/eligibility'
import { CONTACT_PROMISES } from '@/lib/contact/promises'
import { ctaButton, fields, paragraph, renderMessage, replyLink, section } from './wrap'

const context: Record<PilotRole, string> = {
  'Cruise Line': 'We can walk through your deployment, from choosing a port agent to reviewing costs and shore programmes.',
  'Port or Terminal': 'For a port or a terminal, we can show how to check arrivals, berth requests and documents on one call record.',
  'Port Agent': 'We can follow one call from the cruise line’s request through to the final accounts, including changes along the way.',
  'Tour Operator': 'We can look at your booking deadlines and how you approve changes to a tour programme.',
  'Something else': 'We’ll start with your operation and the work you want to improve.',
}

export function renderConfirmation(data: AccessRequest) {
  const name = data.name.split(' ')[0]
  const build = data.intent === 'build'
  const steps = build ? CONTACT_PROMISES.map(p => `${p.lead} ${p.body}`) : [
    'Within 48 hours we’ll send you a choice of times.',
    'During the walkthrough, we’ll work through an example from your operation.',
    'If you decide to run a pilot, we’ll agree the scope and commercial terms before we start and help your team get set up.',
  ]
  return renderMessage({
    subject: build ? `We got your message, ${name}` : `We received your walkthrough request, ${name}`,
    heading: build ? 'We received your enquiry' : 'We received your walkthrough request',
    preheader: build ? 'A member of our team will reply within 48 hours.' : 'We’ll send you times for a walkthrough within 48 hours.',
    content: [
      paragraph(`Hello ${name},`),
      paragraph(build
        ? `Thank you for telling us what ${data.company} needs. We’ll reply within 48 hours.`
        : `Thanks for requesting a walkthrough for ${data.company}. ${context[data.role]}`),
      section('What happens next'),
      ...steps.map((step, i) => paragraph(`${i + 1}. ${step}`)),
      paragraph('Reply to this email to reach your contact directly.'),
      paragraph('Kind regards,\nPortlink AS, product and operations'),
    ],
    reason: build ? 'You contacted Portlink about a software project.' : 'You requested a walkthrough on portlink.app.',
  })
}

export function renderAccessAdmin(data: AccessRequest) {
  type Row = [string, string | undefined]
  const details: Record<PilotRole, Row[]> = {
    'Cruise Line': [['Fleet size', data.fleetSize], ['Port calls / year', data.portCallsPerYear], ['Current PDA tool', data.currentPdaTool]],
    'Port or Terminal': [['Cruise calls / year', data.cruiseCallsPerYear], ['Berths', data.berths], ['Current system', data.currentSystem]],
    'Port Agent': [['Ports operated', data.portsOperated], ['Cruise lines served', data.cruiseLinesServed], ['Agent software', data.agentSoftware]],
    'Tour Operator': [['Destinations', data.destinationsCount], ['Typical group size', data.groupSizeTypical], ['Booking lead time', data.bookingLeadTime]],
    'Something else': [],
  }
  const build = data.intent === 'build'
  const rows: Row[] = build ? [['Timeline', data.timeline], ['Has to talk to', data.existingSystems]] : [...details[data.role]]
  rows.push(['Key ports', data.keyPorts])
  const note = build ? data.need : data.message
  const source = ['source', 'medium', 'campaign', 'term', 'content'] as const
  const attribution = source.flatMap(key => {
    const value = data[`utm_${key}`]
    return value ? [`${key}=${value}`] : []
  }).join(' · ')
  return renderMessage({
    subject: `${build ? 'Build enquiry' : 'Pilot request'}: ${data.name}, ${data.company} (${data.role})`,
    heading: build ? 'New build enquiry' : 'New pilot access request',
    preheader: build ? 'A visitor has asked about a software project.' : 'A visitor has requested a product walkthrough.',
    content: [
      paragraph(`${build ? 'Wants us to build something' : 'Wants the pilot'} · ${data.role}`),
      fields([
        ['Name', data.name], ['Email', data.email], ['Company', data.company],
        ['Product', data.product && CONTACT_PRODUCT_LABEL[data.product]], ['Vertical', data.vertical],
        ['Brand colour', data.brandColor], ['Attribution', attribution],
      ]),
      ...(rows.some(([, value]) => value) ? [section(build ? 'Enquiry details' : 'Operation details'), fields(rows)] : []),
      ...(note ? [section(build ? 'What they need' : 'Message'), paragraph(note)] : []),
      ctaButton(replyLink(data.email, `${build ? 'Portlink' : 'Portlink pilot'} - ${data.company}`), 'Reply to the enquiry'),
    ],
    reason: 'You receive contact requests from portlink.app.',
  })
}
