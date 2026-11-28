/**
 * Readable product surfaces for portrait and small containers (fix plan step 2, surface rule).
 *
 * A 2 880 px desktop capture shrunk into a portrait card is unreadable, and on a 3x phone no crop of a
 * 2x master can be both sharp (density >= 0,9) and legible (capture text >= 11 px): density x scale is
 * 2/3 for every crop. So the hero panel, the carousel cards, the phone rail cards and the Products
 * menu show these surfaces instead: the same records, read off the captures below, set in live type.
 *
 * Every figure, name and status is copied from the named capture (historical demonstration data, the
 * same records the desktop evidence shows). Dates use Norwegian formats. Nothing here is invented;
 * a row that does not fit is cut, never paraphrased into a new claim.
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
      { lead: 'Pilotage booked', sub: 'Fedje Pilot kl. 06.15', status: 'Booked', tone: 'ok' },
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
    ],
  },
  voyage: {
    product: 'platform',
    source: `${P}/portlink-ch3-voyage-ais-2880x1800.webp`,
    context: 'Nordkyst Cruise Line · Voyages',
    title: 'Western Fjords & Møre',
    meta: 'MS Aster Brisa · In transit, 14,3 kn',
    kpi: { label: 'Ship at 07.08.2026 kl. 07.49', value: '161,4 of 257,0 NM', note: '95,6 NM remaining', bar: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'neutral', 'neutral', 'neutral', 'neutral'] },
    listTitle: 'Passage schedule',
    rows: [
      { lead: 'Bergen to Florø', sub: '06.08 kl. 18.00 to 07.08 kl. 02.00 · 88,0 NM', status: '14,0 kn', tone: 'neutral' },
      { lead: 'Florø to Ålesund', sub: '07.08 kl. 08.00 to 16.30 · 112,0 NM', status: 'Active leg', tone: 'info' },
      { lead: 'Ålesund to Molde', sub: '08.08 kl. 09.00 to 13.00 · 57,0 NM', status: '14,2 kn', tone: 'neutral' },
    ],
  },
  departures: {
    product: 'embark',
    source: `${P}/embark-ch1-hero-departures-2880x1800.webp`,
    context: 'Fjordland Adventures AS · Operations',
    title: "Today's departures",
    meta: 'Thu 06.08.2026 · MS Aster Brisa in port',
    kpi: { label: 'Guests checked in on quay', value: '118 of 142', note: 'Icefjord RIB Safari boarding at Pier 2', bar: ['ok', 'ok', 'ok', 'ok', 'ok', 'warn'] },
    listTitle: 'Live departure schedule',
    rows: [
      { lead: 'kl. 08.30 Morning Fjord & Mostraumen RIB', sub: '12 of 12 aboard', status: 'On water', tone: 'ok' },
      { lead: 'kl. 09.00 Geiranger & Nærøyfjord RIB Safari', sub: '12 of 12 aboard', status: 'Returned', tone: 'ok' },
      { lead: 'kl. 09.30 Mount Fløyen & Bryggen Heritage Walk', sub: '48 of 48 aboard', status: 'On tour', tone: 'ok' },
      { lead: 'kl. 10.00 Icefjord & Fjord RIB Safari', sub: '6 of 12 aboard', status: 'Boarding', tone: 'warn' },
      { lead: 'kl. 13.30 Mostraumen Fjord Sightseeing Cruise', sub: '22 of 24 booked', status: 'Scheduled', tone: 'info' },
      { lead: 'kl. 15.00 Afternoon Fjord Kayak & Skjerjehamn', sub: '14 of 16 booked', status: 'Scheduled', tone: 'info' },
    ],
  },
  dispatch: {
    product: 'embark',
    source: `${P}/embark-ch3-dispatch-roster-2880x1800.webp`,
    context: 'Fjordland Adventures AS · Dispatch',
    title: 'Fleet & guide roster',
    meta: 'Thu 06.08.2026 · 0 double-bookings',
    kpi: { label: 'Capacity upgrade, kl. 10.00 Icefjord Safari', value: '16 of 24 seats', note: '+12 cruise DMC seats unlocked' },
    listTitle: 'Vessel & boat allocation',
    rows: [
      { lead: 'MS Fjordsyn', sub: '24 pax · Icefjord Safari 16/24', status: 'Assigned', tone: 'ok' },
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
      { lead: 'PDA review: Viking, Civitavecchia', sub: 'ITCVV · 08.09.2026', status: 'Urgent', tone: 'alert' },
      { lead: 'Terminal slot confirmation · Longyearbyen', sub: '26.08.2026', status: 'High', tone: 'warn' },
      { lead: 'Renew P&I certificate · Bergen', sub: '15.08.2026', status: 'Open', tone: 'neutral' },
      { lead: 'Renew P&I certificate · Bergen', sub: '27.08.2026', status: 'High', tone: 'warn' },
      { lead: 'Crew change logistics · Alesund', sub: '31.08.2026', status: 'Open', tone: 'neutral' },
      { lead: 'Crew change logistics · Alesund', sub: '22.08.2026', status: 'Urgent', tone: 'alert' },
    ],
  },
  timeline: {
    product: 'wheelhouse',
    source: `${W}/A08-cl-wheelhouse-timeline-1440-dark-portlink.jpg`,
    context: 'Wheelhouse · Timeline',
    title: 'Week of 17.08',
    meta: "Cards sit on their linked port call's week",
    listTitle: 'What is due, by lane',
    rows: [
      { lead: 'Confirm berth allocation · Tromso', sub: 'Backlog', status: 'Due', tone: 'alert' },
      { lead: 'Bunker contract renewal', sub: 'Backlog', status: 'Due', tone: 'warn' },
      { lead: 'Crew change logistics · Alesund', sub: 'In progress', status: 'Due', tone: 'alert' },
      { lead: 'Agent appointment letter', sub: 'Review', status: 'Review', tone: 'info' },
      { lead: 'Shorex capacity review · Longyearbyen', sub: 'Done', status: 'Done', tone: 'ok' },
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
      { lead: 'MS Aster Brisa · Geiranger, Seawalk #1', sub: '07.08.2026 kl. 07.30 to 17.00 · 348 900,00 kr', status: '7 / 7 Ready', tone: 'ok' },
      { lead: 'MS Aster Brisa · Ålesund, Prestebrygga', sub: '08.08.2026 kl. 07.00 to 16.00 · 389 400,00 kr', status: '7 / 7 Ready', tone: 'ok' },
      { lead: 'MS Aster Solvind · Flåm, Quay North', sub: '08.08.2026 kl. 08.00 to 19.00 · 364 100,00 kr', status: '6 / 7 Ready', tone: 'warn' },
      { lead: 'MS Aster Brisa · Tromsø, Breivika Berth 24', sub: '09.08.2026 kl. 07.30 to 18.00 · 428 600,00 kr', status: '6 / 7 Ready', tone: 'warn' },
      { lead: 'MS Nordkyst Aurora · Stavanger, Strandkaien', sub: '10.08.2026 kl. 08.00 to 17.00 · 395 200,00 kr', status: '7 / 7 Ready', tone: 'ok' },
    ],
  },
  bookings: {
    product: 'embark',
    source: `${P}/embark-ch4-widget-invoicing-2880x1800.webp`,
    context: 'Fjordland Adventures AS · Booking widget',
    title: 'Icefjord & Fjord RIB Safari (2,5 h)',
    meta: 'Thu 06.08.2026 kl. 10.00 · 2 adults (1 490,00 kr / ea)',
    kpi: { label: 'Total incl. 12% passenger VAT', value: '2 980,00 kr', note: 'Pay with Vipps, or card / Apple Pay' },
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
    title: '2026 season catalog & utilization',
    meta: '8 active tours · 98,4% on time · 8 420 guests checked in',
    kpi: { label: 'Seat load factor', value: '89,6%', note: 'Up from 71% before the Portlink DMC bridge' },
    listTitle: 'Active tour products',
    rows: [
      { lead: 'Icefjord & Fjord RIB Safari', sub: '1 490,00 kr · 148 departures', status: '94,2%', tone: 'ok' },
      { lead: 'Mostraumen Fjord Sightseeing Cruise', sub: '1 190,00 kr · 110 departures', status: '91,0%', tone: 'ok' },
      { lead: 'Mount Fløyen & Bryggen Heritage Walk', sub: '890,00 kr · 64 departures', status: '88,5%', tone: 'ok' },
      { lead: 'Geiranger Seven Sisters RIB Expedition', sub: '1 590,00 kr · 52 departures', status: '96,0%', tone: 'ok' },
      { lead: 'Afternoon Fjord Kayak & Skjerjehamn', sub: '1 290,00 kr · 38 departures', status: '82,4%', tone: 'neutral' },
    ],
  },
  pipeline: {
    product: 'wheelhouse',
    source: `${W}/A09-cl-wheelhouse-pipeline-1440-dark-portlink.jpg`,
    context: 'Wheelhouse · Pipeline',
    title: 'Pipeline',
    meta: 'Deals linked to the same port calls and contacts as the boards',
    kpi: { label: 'Open deals', value: '29', note: 'Won: 421 500 EUR · 179 700 USD' },
    listTitle: 'Totals by stage',
    rows: [
      { lead: 'Lead', sub: '524 400 EUR · 135 600 USD', status: '4 deals', tone: 'neutral' },
      { lead: 'Contacted', sub: '227 200 EUR · 143 000 DKK · 104 800 NOK', status: '5 deals', tone: 'info' },
      { lead: 'Qualified', sub: '444 100 EUR · 119 400 USD', status: '6 deals', tone: 'ok' },
      { lead: 'Demo', sub: '256 600 NOK · 181 700 EUR · 98 900 DKK', status: 'Demo', tone: 'warn' },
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
      { lead: 'Crew change logistics · Alesund', sub: 'Mon 31.08', status: 'Due', tone: 'neutral' },
      { lead: 'Agent appointment letter · Honningsvag', sub: 'Mon 31.08', status: 'Due', tone: 'neutral' },
      { lead: 'Shorex capacity review · Longyearbyen', sub: 'Tue 01.09', status: 'Due', tone: 'neutral' },
      { lead: 'Port cost benchmark · Tromso', sub: 'Tue 01.09', status: 'Due', tone: 'neutral' },
      { lead: 'Bunker contract renewal · Reykjavik', sub: 'Wed 02.09', status: 'Due', tone: 'neutral' },
      { lead: 'Pilot exemption renewal · Honningsvag', sub: 'Thu 03.09', status: 'Today', tone: 'info' },
    ],
  },
} satisfies Record<string, ProductSurfaceData>

export type SurfaceKey = keyof typeof PRODUCT_SURFACES
