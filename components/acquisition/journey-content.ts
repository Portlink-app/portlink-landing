import type { AcquisitionAudience, AcquisitionProduct } from '@/lib/acquisition-preferences'

export const audienceLabels: Record<AcquisitionAudience, string> = {
  cruise: 'Cruise line', agent: 'Port agent', tour: 'DMC / shorex', operator: 'Tour operator',
}
export const productSlug = (product: AcquisitionProduct) => product === 'platform' ? 'portlink' : 'embark'
export const topics = {
  platform: [
    { id: 'planning', anchor: 'voyage-ais', title: 'See the voyage before the call', outcome: 'Keep the proposed itinerary and each team’s review in view.', metaDescription: 'Voyage planning in Portlink Platform: the planner proposes the voyage, and marine operations, shorex and commercial review stay separate from a confirmed call.', image: '/acquisition/coast-wide.webp', detail: 'The itinerary planner owns the proposed August 2026 voyage. Marine operations, shorex and commercial review are separate from a confirmed port call.' },
    { id: 'coordination', anchor: 'gangway-signoff', title: 'Keep the right people in view', outcome: 'Follow the call into service records and shore requests.', metaDescription: 'Port call coordination in Portlink Platform: port agent and ship master review recorded service quantities, and a DMC prepares a shore quote on the same record.', image: '/product/fjord-cruise-800.webp', detail: 'The port agent and ship master review recorded quantities. A DMC prepares a shore quote for the cruise line to consider. Neither a request nor a signature is automatically a final-account acceptance.' },
    { id: 'accounts', anchor: 'pda-fda', title: 'Understand what changed', outcome: 'Compare the proposed account with recorded consumption.', metaDescription: 'Compare the approved proforma with the final account in Portlink Platform: recorded consumption explains each difference, and review sends no invoice.', image: '/acquisition/coast-wide.webp', detail: 'The example compares Approved Proforma of 412 380,00 kr with a final account of 401 250,00 kr. The 11 130,00 kr difference is unused tug overtime. Reviewing it does not send an invoice or make a payment.' },
  ],
  embark: [
    { id: 'departures', anchor: 'dispatch', title: 'A clear plan for every departure', outcome: 'Bring the booked guests, available seats and guide together.', metaDescription: 'Departure planning in Embark: booked guests, available seats and the assigned guide on one plan per departure. Embark runs alone, without Portlink Platform.', image: '/acquisition/operator-wide.webp', detail: 'An independent operator prepares the kl. 10.00 Icefjord RIB Safari for twelve guests. Embark has its own workspace; Portlink Platform is not required.' },
    { id: 'capacity', anchor: 'quay-checkin', title: 'See a shortage while you can act', outcome: 'Keep unresolved capacity visible for a human decision.', metaDescription: 'Capacity changes in Embark: when a DMC block fills a 12-seat RIB, the unresolved guests stay visible until the operator moves the departure to a larger boat. No automatic moves.', image: '/acquisition/operator-wide.webp', detail: 'Accepting a 12-seat DMC block on a 12-seat RIB leaves guests unresolved until the operator moves the departure to the 24-seat MS Fjordsyn. The operator reviews capacity, guest arrangements and guide preparation. The demo never reallocates guests automatically.' },
    { id: 'bookings', anchor: 'paid-before', title: 'Keep booking decisions explicit', outcome: 'Separate a group request, an invoice arrangement and confirmed payment.', metaDescription: 'Booking decisions in Embark: a group request, its invoice arrangement and confirmed payment are three separate steps, and payment is unconfirmed until recorded.', image: '/acquisition/operator-wide.webp', detail: 'A received group request can still await approval of its invoice arrangement. Payment remains unconfirmed until the real payment path establishes it. No money moves in this example.' },
  ],
}
export type JourneyTopic = (typeof topics)[AcquisitionProduct][number]
export type DemoTopicMeta = {
  tabLabel: string
  shortLabel: string
  subtitle: string
  guidedSteps: readonly [string, string, string]
}

export const demoTopicMeta: Record<AcquisitionProduct, Record<string, DemoTopicMeta>> = {
  embark: {
    departures: {
      tabLabel: 'Departures & dispatch',
      shortLabel: 'Departures',
      subtitle: 'Assign vessels, certified guides and walk-in guests on one live departure board.',
      guidedSteps: [
        'Switch between today’s scheduled departures.',
        'Swap the vessel or certified guide to test capacity and language coverage.',
        'Check in a party or add walk-in guests to watch live seat readiness update.',
      ],
    },
    capacity: {
      tabLabel: 'Capacity & quay check-in',
      shortLabel: 'Capacity',
      subtitle: 'Test vessel seat limits, QR boarding on the guide phone and incoming DMC allocations.',
      guidedSteps: [
        'Compare the 12-seat RIB against the 24-seat heated cruiser.',
        'Check in waiting parties from the dispatch desk or the guide phone.',
        'Accept the incoming MS Aster Brisa DMC allocation (+12 guests).',
      ],
    },
    bookings: {
      tabLabel: 'Direct bookings & trade',
      shortLabel: 'Bookings',
      subtitle: 'Try the branded direct-booking checkout beside incoming cruise trade allocations.',
      guidedSteps: [
        'Choose a date, departure slot and guest count in the booking widget.',
        'Toggle optional add-ons and compare Vipps MobilePay with card checkout.',
        'Hold seats or switch to the cruise trade tab to confirm a DMC seat block.',
      ],
    },
  },
  platform: {
    planning: {
      tabLabel: 'Voyage planning',
      shortLabel: 'Planning',
      subtitle: 'Switch seats across the call record and inspect AIS-informed route planning.',
      guidedSteps: [
        'Switch seats between Cruise line, Port agent, Shorex DMC and Ship Master.',
        'Scrub the call timeline from T-48h readiness through settlement.',
        'Open the Voyage AIS clip tab to inspect route and weather context.',
      ],
    },
    coordination: {
      tabLabel: 'Coordination & gangway',
      shortLabel: 'Coordination',
      subtitle: 'Verify quayside service quantities, dual gangway sign-off and DMC shore quotes.',
      guidedSteps: [
        'Switch roles to compare Port agent service logs with DMC shore quotes.',
        'Verify recorded towage, fresh water and MARPOL quantities in the log.',
        'Inspect the mobile gangway sign-off and deployment captures.',
      ],
    },
    accounts: {
      tabLabel: 'Proforma vs final account',
      shortLabel: 'Accounts',
      subtitle: 'Reconcile Approved Proforma (PDA) against signed gangway consumption and final FDA.',
      guidedSteps: [
        'Step across Approved PDA, Signed Gangway Consumption and Final FDA.',
        'Inspect the -11 130,00 kr unused tug overtime credit in the ledger.',
        'Review how every final line links back to its signed departure proof.',
      ],
    },
  },
}

export type DemoRecord = { title: string; owner: string; rows: [string, string][]; action: string; result: string; unavailable?: string }
export function demoRecord(product: AcquisitionProduct, audience: AcquisitionAudience, topic: string, reviewed: boolean): DemoRecord {
  if (product === 'embark') {
    if (topic === 'bookings') return { title: 'Coastal kayaking · Group request', owner: 'Tour operator', rows: [['Guests','12'],['Request','Received'],['Invoice arrangement','Awaiting approval'],['Payment','Not confirmed']], action: 'Review booking arrangement', result: 'Review complete in this example. Invoice approval and payment remain outstanding.' }
    if (topic === 'departures') return { title: 'Coastal kayaking · Departure plan', owner: 'Tour operator', rows: [['Departure','10.00'],['Guests','12'],['Guide','Assigned'],['Preparation', reviewed ? 'Plan reviewed' : 'Ready for review']], action: 'Review departure preparation', result: 'The departure plan is reviewed. Guest bookings and guide assignment are unchanged.' }
    return { title: 'Coastal kayaking · 10.00', owner: 'Tour operator', rows: [['Guests','12'],['Available seats', reviewed || topic === 'capacity' ? '10' : '12'],['Guide','Assigned'],['Unresolved guests',reviewed || topic === 'capacity' ? '2' : '0']], action: 'Review a capacity change', result: 'Two guests need a decision. No automatic reassignment was made.' }
  }
  if (topic === 'planning') {
    if (audience !== 'cruise') return { title: audience === 'agent' ? 'Bergen · Agent preparation' : 'Bergen · Shore preparation', owner: audienceLabels[audience], rows: [['Planning owner','Cruise-line itinerary planner'],['Proposed call','Bergen'],['Commitment','Not requested']], action: 'Planning belongs to the cruise line', result: '', unavailable: 'This audience does not own itinerary planning. Explore coordination to review its supported preparation task.' }
    return { title: 'Northern coast · August 2026', owner: 'Itinerary planner', rows: [['Assigned vessel','Aster Brisa'],['Proposed call','Bergen'],['Marine operations',reviewed ? 'In review' : 'Review not started'],['External commitment','Not requested']], action: 'Review the proposed call', result: 'Marine review is visible in this example. Shorex and commercial review remain separate; the call is not confirmed.' }
  }
  if (topic === 'coordination') {
    if (audience === 'tour') return { title: 'Bergen · Shore quote', owner: 'DMC / shorex', rows: [['Request','Coastal excursion'],['Guests','12'],['Quote',reviewed ? 'Draft reviewed' : 'Draft response'],['Cruise-line acceptance','Not received']], action: 'Review the quote response', result: 'Draft reviewed. The cruise line still owns acceptance; no booking was created.' }
    return { title: 'Bergen · Service record', owner: audience === 'agent' ? 'Port agent' : 'Cruise line', rows: [['Service','Tug overtime'],['Record','Unused overtime noted'],['Quantity review',reviewed ? 'Record reviewed' : 'Agent and master review pending'],['Final-account acceptance','Separate decision']], action: 'Review the service record', result: 'The recorded quantity is reviewed in this sample. This does not accept the final account.' }
  }
  if (audience === 'tour') return { title: 'Bergen · Port account ownership', owner: 'DMC / shorex', rows: [['Port account','Agent and cruise-line review'],['DMC scope','Shore quote'],['Payment','No action available']], action: 'Port account review unavailable', result: '', unavailable: 'A DMC shore quote is a separate task. Explore coordination; this example does not grant port-account authority.' }
  return { title: 'Bergen · Call reconciliation', owner: audience === 'agent' ? 'Port agent' : 'Cruise line', rows: [['Proforma','412 380,00 kr'],['Unused tug overtime','11 130,00 kr'],['Final account','401 250,00 kr'],['Review',reviewed ? 'Difference reviewed' : 'Agent and master']], action: 'Compare the account', result: 'The difference is unused tug overtime. Reviewing it does not approve or pay the account.' }
}
