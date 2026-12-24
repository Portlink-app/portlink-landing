/**
 * Readable product surfaces for portrait and small containers (fix plan step 2, surface rule).
 *
 * A 2 880 px desktop capture shrunk into a portrait card is unreadable, and on a 3x phone no crop of a
 * 2x master can be both sharp (density >= 0,9) and legible (capture text >= 11 px): density x scale is
 * 2/3 for every crop. So the hero panel, the carousel cards, the phone rail cards and the Products
 * menu show these surfaces instead: the same records, read off the captures below, set in live type.
 *
 * Every figure, name and status was read from the named capture (historical demonstration data, the
 * same records the desktop evidence shows), then reconciled on 23.12.2026 with the canonical sample
 * world in components/platform-surfaces/platform-data.ts and components/embark-surfaces/embark-data.ts
 * (one Bergen call, fictional counterparties only, house date and money formats). Nothing here is
 * invented beyond that world; a row that does not fit is cut, never paraphrased into a new claim.
 */
import type { ProductKey } from '@/lib/brand/product-marks'

export type SurfaceTone = 'ok' | 'warn' | 'alert' | 'info' | 'neutral'
export type ProductSurfaceData = {
  product: ProductKey
  /** The capture the records are read from (public path). */
  source: string
  /** Breadcrumb as the product shows it. */
  context: string
  title: string
  meta?: string
  kpi?: { label: string; value: string; note?: string; bar?: SurfaceTone[] }
  listTitle: string
  rows: { lead: string; sub?: string; status: string; tone: SurfaceTone }[]
}

const P = '/product-pages/d14'
const W = '/wheelhouse'

export const PRODUCT_SURFACES = {
  readiness: {
    product: 'platform',
    source: `${P}/portlink-ch1-hero-readiness-2880x1800.webp`,
    context: 'Nordkyst Cruise Line · Port calls',
    title: 'MS Aster Brisa at Bergen',
    meta: 'Skolten North (Berth 3) · 06.08.2026 kl. 08.00 to 18.00',
    kpi: { label: 'Pre-arrival readiness', value: '5 of 7 arranged', note: '2 items due within 24 h', bar: ['ok', 'ok', 'ok', 'ok', 'ok', 'warn', 'neutral'] },
    listTitle: '7-step port-call readiness checklist',
    rows: [
      { lead: 'Port agent appointed', sub: 'Vestkyst Maritime Agency', status: 'Confirmed', tone: 'ok' },
      { lead: 'Berth allocation', sub: 'Bergen Havn · Skolten North', status: 'Confirmed', tone: 'ok' },
      { lead: 'Proforma PDA approved', sub: '412 380,00 kr', status: 'Approved', tone: 'ok' },
      { lead: 'SafeSeaNet & clearance', sub: 'Customs & ISPS Level 1', status: 'Filed', tone: 'ok' },
      { lead: 'Pilotage booked', sub: 'Kystverket Fedje kl. 06.15', status: 'Booked', tone: 'ok' },
      { lead: 'Towage & line handlers', sub: 'Due 05.08 kl. 12.00', status: 'Awaiting tug slot', tone: 'warn' },
      { lead: 'Crew & guest manifest', sub: 'Due 05.08 kl. 16.00', status: 'Action required', tone: 'alert' },
    ],
  },
  gangway: {
    product: 'platform',
    source: `${P}/portlink-ch4-gangway-signoff-mobile-780x1688.webp`,
    context: 'Port calls / Bergen',
    title: 'On-board departure report',
    meta: 'MS Aster Brisa · Skolten 3 · 06.08.2026 kl. 17.30',
    kpi: { label: 'Signed alongside', value: '401 250,00 kr', note: 'Approved PDA 412 380,00 kr' },
    listTitle: 'Services used alongside (6 of 6 reviewed)',
    rows: [
      { lead: 'Pilotage in/out', sub: '06.15 / 17.45', status: '68 400 kr', tone: 'ok' },
      { lead: 'Towage', sub: '-11 130 kr OT unused', status: '92 850 kr', tone: 'warn' },
      { lead: 'Mooring', sub: '6 lines fore & aft', status: '24 800 kr', tone: 'ok' },
      { lead: 'Fresh water', sub: '180 t metered', status: '28 500 kr', tone: 'ok' },
      { lead: 'MARPOL Annex V waste', sub: '6,0 m3 segregated', status: '18 400 kr', tone: 'ok' },
      { lead: 'Quay & ISPS dues', sub: 'Skolten North Berth 3', status: '168 300 kr', tone: 'ok' },
    ],
  },
  voyage: {
    product: 'platform',
    source: `${P}/portlink-ch3-voyage-ais-2880x1800.webp`,
    context: 'Nordkyst Cruise Line · Voyages',
    title: 'Western Fjords & Møre',
    meta: 'MS Aster Brisa · In transit, 13,2 kn',
    kpi: { label: 'Ship at 07.08.2026 kl. 13.30', value: '160,6 of 257,0 NM', note: '96,4 NM remaining', bar: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'neutral', 'neutral', 'neutral', 'neutral'] },
    listTitle: 'Passage schedule',
    rows: [
      { lead: 'Bergen to Florø', sub: '06.08 kl. 18.00 to 07.08 kl. 02.00 · 88,0 NM', status: '11,0 kn', tone: 'neutral' },
      { lead: 'Florø to Ålesund', sub: '07.08 kl. 08.00 to 16.30 · 112,0 NM', status: 'Active leg', tone: 'info' },
      { lead: 'Ålesund to Molde', sub: '08.08 kl. 09.00 to 13.00 · 57,0 NM', status: '14,3 kn', tone: 'neutral' },
    ],
  },
  departures: {
    product: 'embark',
    source: `${P}/embark-ch1-hero-departures-2880x1800.webp`,
    context: 'Fjordland Adventures AS · Operations',
    title: "Today's departures",
    meta: 'Thu 06.08.2026 · MS Aster Brisa in port',
    kpi: { label: 'Guests checked in on quay', value: '80 of 116', note: 'Icefjord RIB Safari boarding at Pier 2', bar: ['ok', 'ok', 'ok', 'warn', 'neutral', 'neutral'] },
    listTitle: 'Live departure schedule',
    rows: [
      { lead: '08.30 Icefjord & Fjord RIB Safari', sub: '12 of 12 aboard', status: 'On water', tone: 'ok' },
      { lead: '09.00 Geiranger Seven Sisters RIB Expedition', sub: '12 of 12 aboard', status: 'Returned', tone: 'ok' },
      { lead: '09.30 Mount Fløyen & Bryggen Heritage Walk', sub: '48 of 48 aboard', status: 'On tour', tone: 'ok' },
      { lead: '10.00 Icefjord & Fjord RIB Safari', sub: '8 of 12 aboard', status: 'Boarding', tone: 'warn' },
      { lead: '13.30 Mostraumen Fjord Sightseeing Cruise', sub: '22 of 24 booked', status: 'Scheduled', tone: 'info' },
      { lead: '15.00 Afternoon Fjord Kayak & Skjerjehamn', sub: '10 of 10 booked', status: 'Scheduled', tone: 'info' },
    ],
  },
  dispatch: {
    product: 'embark',
    source: `${P}/embark-ch3-dispatch-roster-2880x1800.webp`,
    context: 'Fjordland Adventures AS · Dispatch',
    title: 'Fleet & guide roster',
    meta: 'Thu 06.08.2026 · 0 double-bookings',
    kpi: { label: 'Capacity upgrade, kl. 10.00 Icefjord Safari', value: '24 of 24 seats', note: '+12 cruise DMC seats unlocked' },
    listTitle: 'Vessel & boat allocation',
    rows: [
      { lead: 'MS Fjordsyn', sub: '24 pax · Icefjord Safari 24/24', status: 'Assigned', tone: 'ok' },
      { lead: 'RIB Havørn', sub: '12 pax · Geiranger 12/12', status: 'Ready', tone: 'info' },
      { lead: 'RIB Bremsnes', sub: '12 pax · Mostraumen 12/12', status: 'Assigned', tone: 'ok' },
      { lead: 'Coach #4 (Volvo 9700)', sub: '48 pax · Bryggen Walk 48/48', status: 'Assigned', tone: 'ok' },
    ],
  },
  board: {
    product: 'wheelhouse',
    source: `${W}/A09-cl-cl-wheelhouse-1440-dark-portlink.jpg`,
    context: 'Wheelhouse · Board',
    title: 'In progress',
    meta: 'Backlog 10 · In progress 9 · Review 11',
    listTitle: 'Cards linked to port calls',
    rows: [
      { lead: 'PDA review: MS Aster Solvind, Civitavecchia', sub: 'ITCVV · 08.09.2026', status: 'Urgent', tone: 'alert' },
      { lead: 'Confirm berth allocation · Tromsø', sub: 'NOTOS · 26.08.2026', status: 'Urgent', tone: 'alert' },
      { lead: 'Terminal slot confirmation · Longyearbyen', sub: 'SJLYR · 26.08.2026', status: 'High', tone: 'warn' },
      { lead: 'Renew P&I certificate · Bergen', sub: 'MS Aster Brisa · 27.08.2026', status: 'High', tone: 'warn' },
      { lead: 'Crew change logistics · Ålesund', sub: 'NOAES · 31.08.2026', status: 'Urgent', tone: 'alert' },
    ],
  },
  timeline: {
    product: 'wheelhouse',
    source: `${W}/A08-cl-wheelhouse-timeline-1440-dark-portlink.jpg`,
    context: 'Wheelhouse · Timeline',
    title: 'Week of 31.08',
    meta: "Cards sit on their linked port call's week",
    listTitle: 'What is due, by lane',
    rows: [
      { lead: 'Pilot exemption renewal · Honningsvåg', sub: 'Backlog', status: 'Due 03.09', tone: 'alert' },
      { lead: 'Bunker contract renewal · Reykjavik', sub: 'Backlog', status: 'Due 02.09', tone: 'warn' },
      { lead: 'Crew change logistics · Ålesund', sub: 'In progress', status: 'Due 31.08', tone: 'alert' },
      { lead: 'Agent appointment letter · Honningsvåg', sub: 'Review', status: 'Review 31.08', tone: 'info' },
      { lead: 'Shorex capacity review · Longyearbyen', sub: 'Done', status: 'Done 01.09', tone: 'ok' },
    ],
  },
  deployment: {
    product: 'platform',
    source: `${P}/portlink-ch6-season-deployment-2880x1800.webp`,
    context: 'Nordkyst Cruise Line · Deployment',
    title: 'Season deployment & multi-vessel readiness',
    meta: '3 vessels · 11 Norwegian ports · 42 of 42 calls assigned',
    kpi: { label: 'Confirmed berths', value: '40 of 42', note: '2 anchorages pending pilot window' },
    listTitle: 'Upcoming August 2026 fleet calls',
    rows: [
      { lead: 'MS Aster Brisa · Bergen, Skolten North 3', sub: '06.08.2026 kl. 08.00 to 18.00 · 412 380,00 kr', status: '5 / 7 Ready', tone: 'warn' },
      { lead: 'MS Aster Brisa · Florø, Fugleskjærskaia', sub: '07.08.2026 kl. 02.00 to 08.00 · 96 400,00 kr', status: '7 / 7 Ready', tone: 'ok' },
      { lead: 'MS Aster Brisa · Ålesund, Prestebrygga', sub: '07.08.2026 kl. 16.30 to 08.08 kl. 09.00 · 389 400,00 kr', status: '7 / 7 Ready', tone: 'ok' },
      { lead: 'MS Aster Brisa · Molde, Storkaia', sub: '08.08.2026 kl. 13.00 to 19.00 · 268 300,00 kr', status: '7 / 7 Ready', tone: 'ok' },
      { lead: 'MS Aster Solvind · Flåm, Quay North', sub: '08.08.2026 kl. 08.00 to 19.00 · 364 100,00 kr', status: '6 / 7 Ready', tone: 'warn' },
      { lead: 'MS Aster Brisa · Geiranger, Seawalk #1', sub: '09.08.2026 kl. 07.30 to 17.00 · 348 900,00 kr', status: '7 / 7 Ready', tone: 'ok' },
      { lead: 'MS Nordkyst Aurora · Stavanger, Strandkaien', sub: '10.08.2026 kl. 08.00 to 17.00 · 395 200,00 kr', status: '7 / 7 Ready', tone: 'ok' },
      { lead: 'MS Aster Brisa · Tromsø, Breivika Berth 24', sub: '12.08.2026 kl. 07.30 to 18.00 · 428 600,00 kr', status: '6 / 7 Ready', tone: 'warn' },
    ],
  },
  bookings: {
    product: 'embark',
    source: `${P}/embark-ch4-widget-invoicing-2880x1800.webp`,
    context: 'Fjordland Adventures AS · Booking widget',
    title: 'Icefjord & Fjord RIB Safari (2,5 h)',
    meta: 'Fri 07.08.2026 kl. 10.00 · 2 adults (1 490,00 kr / ea)',
    kpi: { label: 'Total incl. 12 % passenger VAT', value: '2 980,00 kr', note: 'Pay with Vipps or card via Stripe' },
    listTitle: 'Invoices, Vipps & Stripe settlement ledger',
    rows: [
      { lead: 'INV #2026-2048 · Fjordhaven Shorex DMC', sub: 'Bank / EHF · 57 600,00 kr', status: 'Paid 14 d prior', tone: 'ok' },
      { lead: 'INV #2026-2051 · Fjordhaven Shorex DMC', sub: 'Bank / EHF · 14 400,00 kr', status: 'Paid 14 d prior', tone: 'ok' },
      { lead: '#WEB-088 · Lindqvist Family', sub: 'Vipps Checkout · 2 980,00 kr', status: 'Captured', tone: 'ok' },
      { lead: '#WEB-092 · Lukas & Clara Weber', sub: 'Stripe Card · 2 980,00 kr', status: 'Captured', tone: 'ok' },
      { lead: 'INV #2026-2059 · Bergen Havn Konferanse', sub: 'Payment Link · 18 500,00 kr', status: 'Due in 3 d', tone: 'info' },
    ],
  },
  operator: {
    product: 'embark',
    source: `${P}/embark-ch6-operator-overview-2880x1800.webp`,
    context: 'Fjordland Adventures AS · Insights',
    title: '2026 season catalogue & utilisation',
    meta: '5 active tours · 98,3 % on time · 7 704 guests checked in',
    kpi: { label: 'Seat load factor', value: '90,7 %', note: 'Season to date' },
    listTitle: 'Active tour products',
    rows: [
      { lead: 'Icefjord & Fjord RIB Safari', sub: '1 490,00 kr · 148 departures', status: '94,1 %', tone: 'ok' },
      { lead: 'Mostraumen Fjord Sightseeing Cruise', sub: '1 190,00 kr · 110 departures', status: '91,0 %', tone: 'ok' },
      { lead: 'Mount Fløyen & Bryggen Heritage Walk', sub: '890,00 kr · 64 departures', status: '88,5 %', tone: 'ok' },
      { lead: 'Geiranger Seven Sisters RIB Expedition', sub: '1 590,00 kr · 52 departures', status: '96,0 %', tone: 'ok' },
      { lead: 'Afternoon Fjord Kayak & Skjerjehamn', sub: '1 290,00 kr · 38 departures', status: '82,4 %', tone: 'neutral' },
    ],
  },
  pipeline: {
    product: 'wheelhouse',
    source: `${W}/A09-cl-wheelhouse-pipeline-1440-dark-portlink.jpg`,
    context: 'Wheelhouse · Pipeline',
    title: 'Pipeline',
    meta: 'Deals linked to the same port calls and contacts as the boards',
    kpi: { label: 'Open deals', value: '20', note: 'Won: 421 500 EUR · 179 700 USD' },
    listTitle: 'Totals by stage',
    rows: [
      { lead: 'Lead', sub: '524 400 EUR · 135 600 USD', status: '4 deals', tone: 'neutral' },
      { lead: 'Contacted', sub: '227 200 EUR · 143 000 DKK · 104 800 kr', status: '5 deals', tone: 'info' },
      { lead: 'Qualified', sub: '444 100 EUR · 119 400 USD', status: '6 deals', tone: 'ok' },
      { lead: 'Demo', sub: '256 600 kr · 181 700 EUR · 98 900 DKK', status: '5 deals', tone: 'warn' },
    ],
  },
  calendar: {
    product: 'wheelhouse',
    source: `${W}/A08-cl-wheelhouse-calendar-1440-dark-portlink.jpg`,
    context: 'Wheelhouse · Calendar',
    title: 'September 2026',
    meta: "The board's cards by due date, in a month view",
    listTitle: 'Week of 31.08',
    rows: [
      { lead: 'Crew change logistics · Ålesund', sub: 'Mon 31.08', status: 'Due', tone: 'neutral' },
      { lead: 'Agent appointment letter · Honningsvåg', sub: 'Mon 31.08', status: 'Due', tone: 'neutral' },
      { lead: 'Shorex capacity review · Longyearbyen', sub: 'Tue 01.09', status: 'Due', tone: 'neutral' },
      { lead: 'Port cost benchmark · Tromsø', sub: 'Tue 01.09', status: 'Due', tone: 'neutral' },
      { lead: 'Bunker contract renewal · Reykjavik', sub: 'Wed 02.09', status: 'Due', tone: 'neutral' },
      { lead: 'Pilot exemption renewal · Honningsvåg', sub: 'Thu 03.09', status: 'Today', tone: 'info' },
      { lead: 'Fresh water supply · Flåm', sub: 'Fri 04.09', status: 'Due', tone: 'neutral' },
    ],
  },
} satisfies Record<string, ProductSurfaceData>

export type SurfaceKey = keyof typeof PRODUCT_SURFACES

export type WheelhouseView = 'board' | 'timeline' | 'calendar' | 'pipeline'

export type WheelhouseCard = {
  title: string
  priority: string
  tone: SurfaceTone
  call: string
  due: string
  owner: string
}

export type WheelhouseLane = {
  name: string
  count: number
  dot: 'slate' | 'sky' | 'violet' | 'teal'
  cards: readonly WheelhouseCard[]
}

export type WheelhouseTimelineRow = {
  title: string
  lane: string
  dates: string
  tone: SurfaceTone
  /** 1-based CSS grid column start & end across the 4-week (8 half-week) track (1..9). */
  start: number
  end: number
}

export type WheelhouseCalendarDay = {
  day: string
  date: string
  today?: boolean
  events: readonly { title: string; port: string; tone: SurfaceTone }[]
}

export type WheelhousePipelineColumn = {
  stage: string
  count: number
  total: string
  dot: 'slate' | 'sky' | 'violet' | 'teal'
  deals: readonly { name: string; value: string; scope: string }[]
}

export const WHEELHOUSE_VIEWS: readonly { id: WheelhouseView; label: string }[] = [
  { id: 'board', label: 'Board' },
  { id: 'timeline', label: 'Timeline' },
  { id: 'calendar', label: 'Calendar' },
  { id: 'pipeline', label: 'Pipeline' },
]

export const WHEELHOUSE_BOARD_LANES: readonly WheelhouseLane[] = [
  {
    name: 'Backlog',
    count: 10,
    dot: 'slate',
    cards: [
      { title: 'Pilot exemption renewal', priority: 'Urgent', tone: 'alert', call: 'NOHVG · Honningsvåg', due: '03.09.2026', owner: 'HL' },
      { title: 'Confirm pilot for MS Nordkyst Aurora', priority: 'High', tone: 'warn', call: 'ITGOA · Genoa', due: '05.09.2026', owner: 'MS' },
      { title: 'Bunker contract renewal', priority: 'Urgent', tone: 'alert', call: 'Deal · Bunker Q3', due: '02.09.2026', owner: 'SH' },
    ],
  },
  {
    name: 'In progress',
    count: 9,
    dot: 'sky',
    cards: [
      { title: 'PDA review: MS Aster Solvind, Civitavecchia', priority: 'Urgent', tone: 'alert', call: 'ITCVV · Civitavecchia', due: '08.09.2026', owner: 'HL' },
      { title: 'Terminal slot confirmation', priority: 'High', tone: 'warn', call: 'SJLYR · Longyearbyen', due: '26.08.2026', owner: 'MS' },
      { title: 'Renew P&I certificate', priority: 'High', tone: 'warn', call: 'MS Aster Brisa · Bergen', due: '27.08.2026', owner: 'HL' },
    ],
  },
  {
    name: 'Review',
    count: 11,
    dot: 'violet',
    cards: [
      { title: 'Agent appointment letter', priority: 'High', tone: 'warn', call: 'NOHVG · Honningsvåg', due: '31.08.2026', owner: 'HL' },
      { title: 'Provisioning schedule', priority: 'Urgent', tone: 'alert', call: 'ISREK · Reykjavik', due: '27.08.2026', owner: 'SH' },
      { title: 'Port cost benchmark', priority: 'Open', tone: 'neutral', call: 'Voyage · Arctic Loop', due: '01.09.2026', owner: 'MS' },
    ],
  },
]

export const WHEELHOUSE_MOBILE_CARDS: readonly WheelhouseCard[] = [
  { title: 'PDA review: MS Aster Solvind, Civitavecchia', priority: 'Urgent', tone: 'alert', call: 'ITCVV · Civitavecchia', due: '08.09.2026', owner: 'HL' },
  { title: 'Terminal slot confirmation', priority: 'High', tone: 'warn', call: 'SJLYR · Longyearbyen', due: '26.08.2026', owner: 'MS' },
  { title: 'Renew P&I certificate', priority: 'High', tone: 'warn', call: 'MS Aster Brisa · Bergen', due: '27.08.2026', owner: 'HL' },
  { title: 'Confirm berth allocation', priority: 'Urgent', tone: 'alert', call: 'NOTOS · Tromsø', due: '26.08.2026', owner: 'HL' },
]

export const WHEELHOUSE_TIMELINE_WEEKS = ['17.08', '24.08', '31.08', '07.09'] as const

export const WHEELHOUSE_TIMELINE_ROWS: readonly WheelhouseTimelineRow[] = [
  { title: 'Confirm berth · Tromsø', lane: 'In progress', dates: '26.08', tone: 'alert', start: 3, end: 4 },
  { title: 'P&I certificate · Bergen', lane: 'In progress', dates: '27.08', tone: 'warn', start: 4, end: 5 },
  { title: 'Crew change · Ålesund', lane: 'In progress', dates: '31.08', tone: 'alert', start: 5, end: 6 },
  { title: 'Agent appointment · Honningsvåg', lane: 'Review', dates: '31.08', tone: 'info', start: 5, end: 6 },
  { title: 'Pilot exemption · Honningsvåg', lane: 'Backlog', dates: '03.09', tone: 'alert', start: 6, end: 7 },
  { title: 'PDA review · Civitavecchia', lane: 'In progress', dates: '08.09', tone: 'alert', start: 7, end: 8 },
]

export const WHEELHOUSE_CALENDAR_DAYS: readonly WheelhouseCalendarDay[] = [
  {
    day: 'Mon',
    date: '31.08',
    events: [
      { title: 'Crew change logistics', port: 'Ålesund', tone: 'info' },
      { title: 'Agent appointment letter', port: 'Honningsvåg', tone: 'neutral' },
    ],
  },
  {
    day: 'Tue',
    date: '01.09',
    events: [
      { title: 'Shorex capacity review', port: 'Longyearbyen', tone: 'ok' },
      { title: 'Port cost benchmark', port: 'Tromsø', tone: 'warn' },
    ],
  },
  {
    day: 'Wed',
    date: '02.09',
    events: [
      { title: 'Bunker contract renewal', port: 'Reykjavik', tone: 'warn' },
      { title: 'Waste declaration filing', port: 'Bergen', tone: 'info' },
    ],
  },
  {
    day: 'Thu',
    date: '03.09',
    today: true,
    events: [
      { title: 'Pilot exemption renewal', port: 'Honningsvåg', tone: 'alert' },
    ],
  },
  {
    day: 'Fri',
    date: '04.09',
    events: [
      { title: 'Fresh water supply', port: 'Flåm', tone: 'info' },
    ],
  },
]

export const WHEELHOUSE_PIPELINE_KPIS = [
  { label: 'Open deals', value: '20' },
  { label: 'Won 2026', value: '421 500 EUR' },
  { label: 'Won 2026 (USD)', value: '179 700 USD' },
] as const

export const WHEELHOUSE_PIPELINE_COLUMNS: readonly WheelhousePipelineColumn[] = [
  {
    stage: 'Lead',
    count: 4,
    total: '524 400 EUR · 135 600 USD',
    dot: 'slate',
    deals: [
      { name: 'Nordvik Line season agency 2027', value: '253 200 EUR', scope: '14 Norwegian calls' },
      { name: 'Saltvik Cruises season agency 2027', value: '194 400 EUR', scope: 'Coastal voyage loop' },
    ],
  },
  {
    stage: 'Contacted',
    count: 5,
    total: '227 200 EUR · 143 000 DKK · 104 800 kr',
    dot: 'sky',
    deals: [
      { name: 'Nordvik Line port agency retainer 2026', value: '201 800 EUR', scope: 'Western Fjords' },
      { name: 'Fjordway Expeditions port agency retainer 2027', value: '143 000 DKK', scope: 'Svalbard & Tromsø' },
    ],
  },
  {
    stage: 'Qualified',
    count: 6,
    total: '444 100 EUR · 119 400 USD',
    dot: 'violet',
    deals: [
      { name: 'Saltvik Cruises husbandry pilot 2026', value: '209 100 EUR', scope: '8 port calls' },
      { name: 'Fjordway Expeditions husbandry pilot 2027', value: '150 300 EUR', scope: 'Nordic expedition' },
    ],
  },
  {
    stage: 'Demo',
    count: 5,
    total: '256 600 kr · 181 700 EUR · 98 900 DKK',
    dot: 'teal',
    deals: [
      { name: 'Nordvik Line shorex framework 2027', value: '216 500 kr', scope: 'Shorex DMC intake' },
      { name: 'Saltvik Cruises shorex framework 2027', value: '157 700 EUR', scope: 'Fjord programme' },
    ],
  },
]
