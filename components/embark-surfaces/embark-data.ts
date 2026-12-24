export type VesselId = 'kayaks10' | 'rib12' | 'rib12b' | 'cruiser24' | 'coach48'
export type GuideId = 'marte' | 'erik' | 'sindre' | 'ingrid'
export type DepartureId = 'kayak10' | 'rib13' | 'fjord16'

export interface VesselOption {
  id: VesselId
  name: string
  capacity: number
  dock: string
  note: string
  assignedTo: string
  status: 'Assigned' | 'Ready'
}

export interface GuideOption {
  id: GuideId
  name: string
  initials: string
  langs: readonly string[]
  cert: string
  shift: string
}

export interface ManifestParty {
  id: string
  name: string
  pax: number
  channel: string
  payment: string
  lang: string
  defaultChecked: boolean
}

export interface DeparturePreset {
  id: DepartureId
  time: string
  title: string
  meetingPoint: string
  defaultVessel: VesselId
  defaultGuide: GuideId
  parties: readonly ManifestParty[]
}

export interface ScheduleRow {
  id: string
  time: string
  tour: string
  category: 'water' | 'walk' | 'cruise'
  vessel: string
  dock: string
  booked: number
  capacity: number
  checkedIn: number
  paidBookings: number
  priceNok: number
  status: 'On water' | 'Returned' | 'On tour' | 'Boarding' | 'Scheduled'
  tone: 'ok' | 'warn' | 'info'
  crew: readonly string[]
  guideLead: string
}

export interface ShipCallRow {
  id: string
  vessel: string
  berth: string
  date: string
  window: string
  passengers: string
  linkedDepartures: number
  shorexSeats: number
  status: 'In port' | 'Confirmed' | 'Upcoming'
  tone: 'ok' | 'info' | 'neutral'
}

export interface InvoiceLedgerRow {
  id: string
  ref: string
  customer: string
  method: string
  amountNok: number
  status: string
  category: 'paid' | 'open'
  tone: 'ok' | 'info'
}

export interface SeasonTourRow {
  id: string
  title: string
  category: 'water' | 'walk' | 'cruise'
  priceNok: number
  departures: number
  loadFactor: number
  guests: number
  channelSplit: {
    directGuests: number
    dmcGuests: number
    directLoad: number
    dmcLoad: number
  }
}

export interface PaymentIntegrationItem {
  id: string
  name: string
  kind: 'Payments' | 'Accounting'
  note: string
}

export const VESSELS: readonly VesselOption[] = [
  {
    id: 'kayaks10',
    name: '10-seat Coastal Kayaks',
    capacity: 10,
    dock: 'Pontoon A · Slip 2',
    note: '5 double kayaks',
    assignedTo: '15.00 Fjord Kayak',
    status: 'Assigned',
  },
  {
    id: 'rib12',
    name: 'RIB Havørn (12 seats)',
    capacity: 12,
    dock: 'Pier 2 · Zachariasbryggen',
    note: 'High-speed RIB',
    assignedTo: '10.00 Icefjord RIB Safari',
    status: 'Assigned',
  },
  {
    id: 'rib12b',
    name: 'RIB Bremsnes (12 seats)',
    capacity: 12,
    dock: 'Pier 2 · Zachariasbryggen',
    note: 'High-speed RIB',
    assignedTo: '08.30 Morning Fjord RIB',
    status: 'Assigned',
  },
  {
    id: 'cruiser24',
    name: 'MS Fjordsyn (24 seats)',
    capacity: 24,
    dock: 'Quay C1 · Torget Harbour',
    note: 'Heated cabin cruiser',
    assignedTo: '13.30 Mostraumen Cruise',
    status: 'Assigned',
  },
  {
    id: 'coach48',
    name: 'Coach #4 (48 seats)',
    capacity: 48,
    dock: 'Skolten North 3 · Coach bay',
    note: 'Shorex coach',
    assignedTo: '09.30 Bryggen Heritage Walk',
    status: 'Assigned',
  },
]

export const GUIDES: readonly GuideOption[] = [
  {
    id: 'marte',
    name: 'Marte Lind',
    initials: 'ML',
    langs: ['NO', 'EN', 'DE'],
    cert: 'NPF Sea Guide & STCW',
    shift: '08.00 to 16.00',
  },
  {
    id: 'erik',
    name: 'Erik Vang',
    initials: 'EV',
    langs: ['NO', 'EN'],
    cert: 'STCW Master <24m',
    shift: '08.30 to 17.00',
  },
  {
    id: 'sindre',
    name: 'Sindre Holm',
    initials: 'SH',
    langs: ['NO', 'EN', 'FR'],
    cert: 'Coastal Safety & First Aid',
    shift: '09.00 to 17.00',
  },
  {
    id: 'ingrid',
    name: 'Ingrid Kvam',
    initials: 'IK',
    langs: ['NO', 'EN', 'DE'],
    cert: 'Authorised Bergen Guide',
    shift: '09.00 to 15.00',
  },
]

export const DEPARTURES: readonly DeparturePreset[] = [
  {
    id: 'kayak10',
    time: '10.00',
    title: 'Icefjord & Fjord RIB Safari',
    meetingPoint: 'Pier 2 · Zachariasbryggen',
    defaultVessel: 'rib12',
    defaultGuide: 'marte',
    parties: [
      { id: 'k-hansen', name: 'Hansen Party #74', pax: 4, channel: 'Direct website', payment: 'Paid (Vipps)', lang: 'NO', defaultChecked: true },
      { id: 'k-bergmann', name: 'Bergmann #81', pax: 4, channel: 'Direct website', payment: 'Paid (Card)', lang: 'DE', defaultChecked: true },
      { id: 'k-shorex', name: 'Shorex Group #104', pax: 4, channel: 'Trade allocation', payment: 'Invoice pending', lang: 'EN', defaultChecked: false },
    ],
  },
  {
    id: 'fjord16',
    time: '13.30',
    title: 'Mostraumen Fjord Sightseeing Cruise',
    meetingPoint: 'Quay C1 · Torget Harbour',
    defaultVessel: 'cruiser24',
    defaultGuide: 'sindre',
    parties: [
      { id: 'f-dupont', name: 'Dupont Party #112', pax: 6, channel: 'Direct website', payment: 'Paid (Card)', lang: 'FR', defaultChecked: false },
      { id: 'f-nilsen', name: 'Nilsen Group #115', pax: 6, channel: 'Corporate booking', payment: 'Invoice approved', lang: 'NO', defaultChecked: false },
      { id: 'f-aster', name: 'MS Aster Brisa Block #118', pax: 10, channel: 'Portlink Trade', payment: 'Trade voucher', lang: 'EN', defaultChecked: false },
    ],
  },
  {
    id: 'rib13',
    time: '15.00',
    title: 'Afternoon Fjord Kayak & Skjerjehamn',
    meetingPoint: 'Pontoon A · Slip 2',
    defaultVessel: 'kayaks10',
    defaultGuide: 'marte',
    parties: [
      { id: 'r-solheim', name: 'Solheim #92', pax: 4, channel: 'Direct website', payment: 'Paid (Vipps)', lang: 'NO', defaultChecked: false },
      { id: 'r-clark', name: 'Clark Party #95', pax: 4, channel: 'Direct website', payment: 'Paid (Card)', lang: 'EN', defaultChecked: false },
      { id: 'r-haugen', name: 'Haugen #99', pax: 2, channel: 'Hotel desk', payment: 'Paid (Vipps)', lang: 'NO', defaultChecked: false },
    ],
  },
]

export const WALKIN_PARTY: ManifestParty = {
  id: 'walkin-quay',
  name: 'Quay Walk-in #124',
  pax: 2,
  channel: 'Quay desk',
  payment: 'Paid on site',
  lang: 'EN',
  defaultChecked: true,
}

export const TODAY_SCHEDULE_ROWS: readonly ScheduleRow[] = [
  {
    id: 'dep-0830',
    time: 'kl. 08.30',
    tour: 'Icefjord & Fjord RIB Safari',
    category: 'water',
    vessel: 'RIB Bremsnes',
    dock: 'Pier 2',
    booked: 12,
    capacity: 12,
    checkedIn: 12,
    paidBookings: 5,
    priceNok: 1490,
    status: 'On water',
    tone: 'ok',
    crew: ['EV'],
    guideLead: 'Erik Vang',
  },
  {
    id: 'dep-0900',
    time: 'kl. 09.00',
    tour: 'Geiranger Seven Sisters RIB Expedition',
    category: 'water',
    vessel: 'RIB Havørn',
    dock: 'Pier 2',
    booked: 12,
    capacity: 12,
    checkedIn: 12,
    paidBookings: 4,
    priceNok: 1590,
    status: 'Returned',
    tone: 'ok',
    crew: ['ML'],
    guideLead: 'Marte Lind',
  },
  {
    id: 'dep-0930',
    time: 'kl. 09.30',
    tour: 'Mount Fløyen & Bryggen Heritage Walk',
    category: 'walk',
    vessel: 'Coach #4',
    dock: 'Skolten North 3',
    booked: 48,
    capacity: 48,
    checkedIn: 48,
    paidBookings: 12,
    priceNok: 890,
    status: 'On tour',
    tone: 'ok',
    crew: ['SH', 'IK'],
    guideLead: 'Sindre Holm',
  },
  {
    id: 'dep-1000',
    time: 'kl. 10.00',
    tour: 'Icefjord & Fjord RIB Safari',
    category: 'water',
    vessel: 'RIB Havørn',
    dock: 'Pier 2',
    booked: 12,
    capacity: 12,
    checkedIn: 8,
    paidBookings: 4,
    priceNok: 1490,
    status: 'Boarding',
    tone: 'warn',
    crew: ['ML'],
    guideLead: 'Marte Lind',
  },
  {
    id: 'dep-1330',
    time: 'kl. 13.30',
    tour: 'Mostraumen Fjord Sightseeing Cruise',
    category: 'cruise',
    vessel: 'MS Fjordsyn',
    dock: 'Quay C1',
    booked: 22,
    capacity: 24,
    checkedIn: 0,
    paidBookings: 3,
    priceNok: 1190,
    status: 'Scheduled',
    tone: 'info',
    crew: ['SH', 'EV'],
    guideLead: 'Sindre Holm',
  },
  {
    id: 'dep-1500',
    time: 'kl. 15.00',
    tour: 'Afternoon Fjord Kayak & Skjerjehamn',
    category: 'water',
    vessel: 'Coastal Kayaks',
    dock: 'Pontoon A',
    booked: 10,
    capacity: 10,
    checkedIn: 0,
    paidBookings: 3,
    priceNok: 1290,
    status: 'Scheduled',
    tone: 'info',
    crew: ['ML'],
    guideLead: 'Marte Lind',
  },
]

export const SHIP_CALL_ROWS: readonly ShipCallRow[] = [
  {
    id: 'call-aster-brisa',
    vessel: 'MS Aster Brisa',
    berth: 'Bergen · Skolten North 3',
    date: '06.08.2026',
    window: 'kl. 08.00 to 18.00',
    passengers: '940 guests',
    linkedDepartures: 3,
    shorexSeats: 62,
    status: 'In port',
    tone: 'ok',
  },
  {
    id: 'call-aster-solvind',
    vessel: 'MS Aster Solvind',
    berth: 'Bergen · Bontelabo 2',
    date: '09.08.2026',
    window: 'kl. 07.30 to 17.00',
    passengers: '940 guests',
    linkedDepartures: 2,
    shorexSeats: 48,
    status: 'Confirmed',
    tone: 'info',
  },
  {
    id: 'call-nordkyst-aurora',
    vessel: 'MS Nordkyst Aurora',
    berth: 'Bergen · Skolten North 3',
    date: '11.08.2026',
    window: 'kl. 08.00 to 17.30',
    passengers: '1 120 guests',
    linkedDepartures: 2,
    shorexSeats: 56,
    status: 'Upcoming',
    tone: 'neutral',
  },
]

export const INVOICE_LEDGER_ROWS: readonly InvoiceLedgerRow[] = [
  {
    id: 'inv-2048',
    ref: 'INV #2026-2048',
    customer: 'Fjordhaven Shorex DMC',
    method: 'Bank / EHF',
    amountNok: 57600,
    status: 'Paid',
    category: 'paid',
    tone: 'ok',
  },
  {
    id: 'web-088',
    ref: '#WEB-088',
    customer: 'Lindqvist Family',
    method: 'Vipps Checkout',
    amountNok: 2980,
    status: 'Captured',
    category: 'paid',
    tone: 'ok',
  },
  {
    id: 'web-092',
    ref: '#WEB-092',
    customer: 'Lukas & Clara Weber',
    method: 'Stripe Card',
    amountNok: 2980,
    status: 'Captured',
    category: 'paid',
    tone: 'ok',
  },
  {
    id: 'inv-2059',
    ref: 'INV #2026-2059',
    customer: 'Bergen Havn Konferanse',
    method: 'Payment link',
    amountNok: 18500,
    status: 'Due in 3 d',
    category: 'open',
    tone: 'info',
  },
]

export const SEASON_TOURS: readonly SeasonTourRow[] = [
  {
    id: 'tour-icefjord',
    title: 'Icefjord & Fjord RIB Safari',
    category: 'water',
    priceNok: 1490,
    departures: 148,
    loadFactor: 94.1,
    guests: 1672,
    channelSplit: { directGuests: 1090, dmcGuests: 582, directLoad: 92.8, dmcLoad: 96.4 },
  },
  {
    id: 'tour-mostraumen',
    title: 'Mostraumen Fjord Sightseeing Cruise',
    category: 'cruise',
    priceNok: 1190,
    departures: 110,
    loadFactor: 91.0,
    guests: 2402,
    channelSplit: { directGuests: 1420, dmcGuests: 982, directLoad: 88.6, dmcLoad: 94.2 },
  },
  {
    id: 'tour-bryggen',
    title: 'Mount Fløyen & Bryggen Heritage Walk',
    category: 'walk',
    priceNok: 890,
    departures: 64,
    loadFactor: 88.5,
    guests: 2718,
    channelSplit: { directGuests: 1210, dmcGuests: 1508, directLoad: 84.0, dmcLoad: 92.1 },
  },
  {
    id: 'tour-geiranger',
    title: 'Geiranger Seven Sisters RIB Expedition',
    category: 'water',
    priceNok: 1590,
    departures: 52,
    loadFactor: 96.0,
    guests: 599,
    channelSplit: { directGuests: 359, dmcGuests: 240, directLoad: 95.1, dmcLoad: 97.4 },
  },
  {
    id: 'tour-kayak',
    title: 'Afternoon Fjord Kayak & Skjerjehamn',
    category: 'water',
    priceNok: 1290,
    departures: 38,
    loadFactor: 82.4,
    guests: 313,
    channelSplit: { directGuests: 249, dmcGuests: 64, directLoad: 83.2, dmcLoad: 79.5 },
  },
]

export const PAYMENT_INTEGRATIONS: readonly PaymentIntegrationItem[] = [
  { id: 'vipps', name: 'Vipps MobilePay', kind: 'Payments', note: 'Available when configured' },
  { id: 'stripe', name: 'Stripe Card', kind: 'Payments', note: 'Available when configured' },
  { id: 'fiken', name: 'Fiken', kind: 'Accounting', note: 'Available when configured' },
  { id: 'tripletex', name: 'Tripletex', kind: 'Accounting', note: 'Available when configured' },
  { id: 'economic', name: 'e-conomic', kind: 'Accounting', note: 'Available when configured' },
]

export function formatNok(amount: number): string {
  const [intPart, decPart] = amount.toFixed(2).split('.')
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${grouped},${decPart} kr`
}

export function formatIntNo(value: number): string {
  return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
}

export function formatPctNo(value: number): string {
  return `${value.toFixed(1).replace('.', ',')} %`
}

export function slugifyCompany(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) return 'fjordland'
  const stripped = trimmed.replace(/\b(as|asa|aps|ab|oy|ltd|inc|llc|gmbh)\.?$/i, '').trim()
  const base = stripped || trimmed
  const slug = base
    .toLowerCase()
    .replace(/æ/g, 'ae')
    .replace(/ø|ö/g, 'o')
    .replace(/å|ä/g, 'a')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 36)
  return slug || 'fjordland'
}
