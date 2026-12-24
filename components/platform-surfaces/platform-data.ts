/**
 * Canonical sample data for live brand-reactive Portlink Platform and Wheelhouse
 * D14 product surfaces (Wave 2). Aligned 1:1 with live portlink-platform records,
 * lib/product-surfaces.ts, and docs/UNIFIED-LANDING-TRUTH.md.
 */

export type SurfaceTone = 'ok' | 'warn' | 'alert' | 'info' | 'neutral'

/* ── Platform Readiness (ch1) ──────────────────────────────────────────────── */

export interface ReadinessChecklistItem {
  id: string
  step: number
  label: string
  owner: 'line' | 'agent'
  ownerLabel: string
  detail: string
  due: string
  status: string
  tone: SurfaceTone
  done: boolean
}

export const READINESS_CHECKLIST: readonly ReadinessChecklistItem[] = [
  {
    id: 'agent',
    step: 1,
    label: 'Port agent appointed',
    owner: 'line',
    ownerLabel: 'Nordkyst Cruise Line',
    detail: 'Vestkyst Maritime Agency (H. Lindqvist)',
    due: 'Done',
    status: 'Confirmed',
    tone: 'ok',
    done: true,
  },
  {
    id: 'berth',
    step: 2,
    label: 'Berth allocation',
    owner: 'agent',
    ownerLabel: 'Vestkyst Maritime Agency',
    detail: 'Bergen Havn · Skolten North (Berth 3, 280 m)',
    due: 'Done',
    status: 'Confirmed',
    tone: 'ok',
    done: true,
  },
  {
    id: 'pda',
    step: 3,
    label: 'Proforma PDA approved',
    owner: 'agent',
    ownerLabel: 'Vestkyst Maritime Agency',
    detail: 'PDA #BGO-2026-104 · 412 380,00 kr',
    due: 'Done',
    status: 'Approved',
    tone: 'ok',
    done: true,
  },
  {
    id: 'clearance',
    step: 4,
    label: 'SafeSeaNet & clearance',
    owner: 'agent',
    ownerLabel: 'Vestkyst Maritime Agency',
    detail: 'NO-BGO-2026-884 · Customs & ISPS Level 1',
    due: 'Done',
    status: 'Filed',
    tone: 'ok',
    done: true,
  },
  {
    id: 'pilotage',
    step: 5,
    label: 'Pilotage booked',
    owner: 'agent',
    ownerLabel: 'Vestkyst Maritime Agency',
    detail: 'Kystverket · Fedje Pilot kl. 06.15 / Out kl. 17.45',
    due: 'Done',
    status: 'Booked',
    tone: 'ok',
    done: true,
  },
  {
    id: 'towage',
    step: 6,
    label: 'Towage & line handlers',
    owner: 'agent',
    ownerLabel: 'Vestkyst Maritime Agency',
    detail: '2 x ASD tugs (Nordhav Towage, 65 t BP) + 6 mooring men',
    due: '05.08 kl. 12.00',
    status: 'Awaiting tug slot',
    tone: 'warn',
    done: false,
  },
  {
    id: 'manifest',
    step: 7,
    label: 'Crew & guest manifest',
    owner: 'line',
    ownerLabel: 'Nordkyst Cruise Line',
    detail: '940 guests, 380 crew · FAL Form 5 & 6',
    due: '05.08 kl. 16.00',
    status: 'Action required',
    tone: 'alert',
    done: false,
  },
]

export interface ActivityEvent {
  id: string
  time: string
  actor: string
  actorIsLine?: boolean
  body: string
}

export const READINESS_ACTIVITY: readonly ActivityEvent[] = [
  {
    id: 'act-1',
    time: 'kl. 14.22',
    actor: 'Vestkyst Maritime Agency',
    body: 'confirmed Kystverket pilotage boarding at Fedje (06.08.2026 kl. 06.15).',
  },
  {
    id: 'act-2',
    time: 'kl. 13.40',
    actor: 'Fjordhaven Shorex DMC',
    body: 'synced 48 seats on Mount Fløyen & Bryggen Heritage Walk with Fjordland Adventures AS via Embark.',
  },
  {
    id: 'act-3',
    time: 'kl. 11.15',
    actor: 'Capt. E. Solberg (MS Aster Brisa)',
    body: 'requested 180 t potable water and 6 m3 MARPOL Annex V waste offload alongside.',
  },
  {
    id: 'act-4',
    time: 'kl. 09.05',
    actor: 'Nordkyst Cruise Line',
    actorIsLine: true,
    body: 'approved Proforma PDA #BGO-2026-104 (412 380,00 kr).',
  },
]

export interface CallServiceRow {
  id: string
  name: string
  supplier: string
  schedule: string
  amount: string
  status: string
  tone: SurfaceTone
}

export const CALL_SERVICES: readonly CallServiceRow[] = [
  { id: 'svc-1', name: 'Pilotage in/out', supplier: 'Kystverket Fedje', schedule: '06.08 kl. 06.15 / 17.45', amount: '68 400,00 kr', status: 'Booked', tone: 'ok' },
  { id: 'svc-2', name: 'Harbour towage (2 ASD tugs)', supplier: 'Nordhav Towage', schedule: '06.08 kl. 07.30 window', amount: '103 980,00 kr', status: 'Awaiting slot', tone: 'warn' },
  { id: 'svc-3', name: 'Mooring & line handlers', supplier: 'Bergen Havn Quay Crew', schedule: '6 lines fore & aft', amount: '24 800,00 kr', status: 'Confirmed', tone: 'ok' },
  { id: 'svc-4', name: 'Fresh water bunkering', supplier: 'Skolten Hydrant #3', schedule: '180,0 t metered', amount: '28 500,00 kr', status: 'Scheduled', tone: 'info' },
  { id: 'svc-5', name: 'MARPOL Annex V waste', supplier: 'Vest Renovasjon AS', schedule: '6,0 m3 segregated', amount: '18 400,00 kr', status: 'Confirmed', tone: 'ok' },
  { id: 'svc-6', name: 'Quay & ISPS dues', supplier: 'Bergen Havn', schedule: 'Skolten North Berth 3', amount: '168 300,00 kr', status: 'Approved', tone: 'ok' },
]

/* ── Platform Voyage & AIS (ch3) ───────────────────────────────────────────── */

export interface VoyageLeg {
  id: string
  index: string
  from: string
  fromCode: string
  to: string
  toCode: string
  window: string
  distanceNm: number
  cumulativeStartNm: number
  speedKn: string
  fairwayName: string
  waypoints: number
  minDepthM: string
  arrivalWindow: string
  shipPosition: string
  cog: string
}

export const VOYAGE_TOTAL_NM = 257.0

export const VOYAGE_LEGS: readonly VoyageLeg[] = [
  {
    id: 'leg-1',
    index: '1',
    from: 'Bergen',
    fromCode: 'NOBGO',
    to: 'Florø',
    toCode: 'NOFRO',
    window: '06.08 kl. 18.00 to 07.08 kl. 02.00',
    distanceNm: 88.0,
    cumulativeStartNm: 0,
    speedKn: '11,0 kn',
    fairwayName: 'Bergen to Florø (Hjeltefjorden Fairway)',
    waypoints: 86,
    minDepthM: '54,0 m',
    arrivalWindow: 'Night (02.00 LT)',
    shipPosition: "61°18,4'N 004°54,8'E",
    cog: '356°',
  },
  {
    id: 'leg-2',
    index: '2',
    from: 'Florø',
    fromCode: 'NOFRO',
    to: 'Ålesund',
    toCode: 'NOAES',
    window: '07.08 kl. 08.00 to 07.08 kl. 16.30',
    distanceNm: 112.0,
    cumulativeStartNm: 88.0,
    speedKn: '13,2 kn',
    fairwayName: 'Florø to Ålesund (Stadlandet Fairway)',
    waypoints: 120,
    minDepthM: '42,0 m',
    arrivalWindow: 'Daylight (+4h)',
    shipPosition: "62°28,0'N 005°34,2'E",
    cog: '082°',
  },
  {
    id: 'leg-3',
    index: '3',
    from: 'Ålesund',
    fromCode: 'NOAES',
    to: 'Molde',
    toCode: 'NOMOL',
    window: '08.08 kl. 09.00 to 08.08 kl. 13.00',
    distanceNm: 57.0,
    cumulativeStartNm: 200.0,
    speedKn: '14,3 kn',
    fairwayName: 'Ålesund to Molde (Romsdalsfjorden Fairway)',
    waypoints: 64,
    minDepthM: '48,5 m',
    arrivalWindow: 'Daylight (+6h)',
    shipPosition: "62°41,6'N 006°48,1'E",
    cog: '074°',
  },
]

/* ── Platform Gangway Mobile (ch4) ─────────────────────────────────────────── */

export interface GangwayServiceLine {
  id: string
  name: string
  detail: string
  amountNok: number
  overtimeDeltaNok?: number
  tone: SurfaceTone
}

export const GANGWAY_SERVICES: readonly GangwayServiceLine[] = [
  { id: 'gw-pilot', name: 'Pilotage in/out', detail: '06.15 / 17.45', amountNok: 68400, tone: 'ok' },
  { id: 'gw-towage', name: 'Towage', detail: '-11 130 kr OT unused', amountNok: 92850, overtimeDeltaNok: 11130, tone: 'warn' },
  { id: 'gw-mooring', name: 'Mooring', detail: '6 lines fore & aft', amountNok: 24800, tone: 'ok' },
  { id: 'gw-water', name: 'Fresh water', detail: '180 t metered', amountNok: 28500, tone: 'ok' },
  { id: 'gw-waste', name: 'MARPOL Annex V waste', detail: '6,0 m3 segregated', amountNok: 18400, tone: 'ok' },
  { id: 'gw-dues', name: 'Quay & ISPS dues', detail: 'Skolten North Berth 3', amountNok: 168300, tone: 'ok' },
]

export const GANGWAY_APPROVED_PDA_NOK = 412380

/* ── Platform Deployment Matrix (ch6) ──────────────────────────────────────── */

export interface DeploymentCallRow {
  id: string
  date: string
  window: string
  vessel: string
  port: string
  berth: string
  agent: string
  dmc: string
  readiness: string
  tone: SurfaceTone
  pda: string
  note: string
}

export const DEPLOYMENT_CALLS: readonly DeploymentCallRow[] = [
  {
    id: 'dep-bgo',
    date: '06.08.2026',
    window: '08.00 to 18.00',
    vessel: 'MS Aster Brisa',
    port: 'Bergen',
    berth: 'Skolten North 3',
    agent: 'Vestkyst Maritime Agency',
    dmc: 'Fjordhaven Shorex DMC',
    readiness: '5 / 7 Ready',
    tone: 'warn',
    pda: '412 380,00 kr',
    note: 'Awaiting tug slot confirmation and final FAL manifest upload.',
  },
  {
    id: 'dep-fro',
    date: '07.08.2026',
    window: '02.00 to 08.00',
    vessel: 'MS Aster Brisa',
    port: 'Florø',
    berth: 'Fugleskjærskaia',
    agent: 'Vestkyst Maritime Agency',
    dmc: 'No shorex (night stop)',
    readiness: '7 / 7 Ready',
    tone: 'ok',
    pda: '96 400,00 kr',
    note: 'Night stop for pilot change and stores; no shore programme.',
  },
  {
    id: 'dep-aes',
    date: '07.08.2026',
    window: '16.30 to 08.08 kl. 09.00',
    vessel: 'MS Aster Brisa',
    port: 'Ålesund',
    berth: 'Prestebrygga',
    agent: 'Vestkyst Maritime Agency',
    dmc: 'Fjordhaven Shorex DMC',
    readiness: '7 / 7 Ready',
    tone: 'ok',
    pda: '389 400,00 kr',
    note: 'Overnight alongside; all 7 readiness items signed; pilot boarding booked at Rundøya.',
  },
  {
    id: 'dep-mol',
    date: '08.08.2026',
    window: '13.00 to 19.00',
    vessel: 'MS Aster Brisa',
    port: 'Molde',
    berth: 'Storkaia',
    agent: 'Vestkyst Maritime Agency',
    dmc: 'Fjordhaven Shorex DMC',
    readiness: '7 / 7 Ready',
    tone: 'ok',
    pda: '268 300,00 kr',
    note: 'Berth and pilotage confirmed; 4 Embark excursions synced.',
  },
  {
    id: 'dep-flm',
    date: '08.08.2026',
    window: '08.00 to 19.00',
    vessel: 'MS Aster Solvind',
    port: 'Flåm',
    berth: 'Quay North',
    agent: 'Sognefjord Port Agency',
    dmc: 'Fjordhaven Shorex DMC',
    readiness: '6 / 7 Ready',
    tone: 'warn',
    pda: '364 100,00 kr',
    note: 'Fresh water hydrant volume pending final confirmation from chief officer.',
  },
  {
    id: 'dep-gei',
    date: '09.08.2026',
    window: '07.30 to 17.00',
    vessel: 'MS Aster Brisa',
    port: 'Geiranger',
    berth: 'Seawalk #1',
    agent: 'Vestkyst Maritime Agency',
    dmc: 'Fjordhaven Shorex DMC',
    readiness: '7 / 7 Ready',
    tone: 'ok',
    pda: '348 900,00 kr',
    note: 'Seawalk berth locked, tender backup cleared, 6 Embark excursions synced.',
  },
  {
    id: 'dep-svg',
    date: '10.08.2026',
    window: '08.00 to 17.00',
    vessel: 'MS Nordkyst Aurora',
    port: 'Stavanger',
    berth: 'Strandkaien',
    agent: 'Vestkyst Maritime Agency',
    dmc: 'Fjordhaven Shorex DMC',
    readiness: '7 / 7 Ready',
    tone: 'ok',
    pda: '395 200,00 kr',
    note: 'Shore power slot confirmed; proforma disbursement approved.',
  },
  {
    id: 'dep-tos',
    date: '12.08.2026',
    window: '07.30 to 18.00',
    vessel: 'MS Aster Brisa',
    port: 'Tromsø',
    berth: 'Breivika Berth 24',
    agent: 'Arctic Coast Agency AS',
    dmc: 'Nordlys DMC AS',
    readiness: '6 / 7 Ready',
    tone: 'warn',
    pda: '428 600,00 kr',
    note: 'ISPS pre-arrival notice queued for review; berth & pilotage confirmed.',
  },
]

/* ── Wheelhouse Board, Timeline, Calendar, Pipeline & Mobile ───────────────── */

export type WheelhouseViewTab =
  | 'Board'
  | 'Pipeline'
  | 'Dashboard'
  | 'Calendar'
  | 'Timeline'
  | 'Table'
  | 'To-do'
  | 'Labels'

export const WHEELHOUSE_VIEW_TABS: readonly WheelhouseViewTab[] = [
  'Board',
  'Pipeline',
  'Dashboard',
  'Calendar',
  'Timeline',
  'Table',
  'To-do',
  'Labels',
]

export type WheelhouseLaneId = 'backlog' | 'in_progress' | 'review' | 'done'

export interface WheelhouseCard {
  id: string
  lane: WheelhouseLaneId
  title: string
  priority?: 'Urgent' | 'High'
  due: string
  linkedRecord?: string
  port?: string
  weekKey?: '24.08' | '31.08' | '07.09' | '14.09' | '21.09'
  owner: string
}

export const WHEELHOUSE_LANE_META: readonly {
  id: WheelhouseLaneId
  label: string
  totalCount: number
  dotTone: SurfaceTone
}[] = [
  { id: 'backlog', label: 'Backlog', totalCount: 10, dotTone: 'neutral' },
  { id: 'in_progress', label: 'In progress', totalCount: 9, dotTone: 'info' },
  { id: 'review', label: 'Review', totalCount: 11, dotTone: 'warn' },
  { id: 'done', label: 'Done', totalCount: 13, dotTone: 'ok' },
]

export const WHEELHOUSE_CARDS: readonly WheelhouseCard[] = [
  {
    id: 'wh-1',
    lane: 'backlog',
    title: 'Pilot exemption renewal · Honningsvåg',
    priority: 'Urgent',
    due: '03.09.2026',
    linkedRecord: 'Port call · NOHVG',
    port: 'Honningsvåg',
    weekKey: '31.08',
    owner: 'Henrik Lind',
  },
  {
    id: 'wh-2',
    lane: 'backlog',
    title: 'Confirm pilot for MS Nordkyst Aurora @ ITGOA',
    priority: 'High',
    due: '05.09.2026',
    linkedRecord: 'Port call · ITGOA',
    port: 'Genoa',
    weekKey: '31.08',
    owner: 'Marte Solberg',
  },
  {
    id: 'wh-3',
    lane: 'in_progress',
    title: 'Confirm berth allocation · Tromsø',
    priority: 'Urgent',
    due: '26.08.2026',
    linkedRecord: 'Port call · NOTOS',
    port: 'Tromsø',
    weekKey: '24.08',
    owner: 'Henrik Lind',
  },
  {
    id: 'wh-4',
    lane: 'backlog',
    title: 'Bunker contract renewal · Reykjavik',
    priority: 'Urgent',
    due: '02.09.2026',
    linkedRecord: 'Deal · Bunker Q3',
    port: 'Reykjavik',
    weekKey: '31.08',
    owner: 'Sigrid Hauge',
  },
  {
    id: 'wh-5',
    lane: 'in_progress',
    title: 'PDA review: MS Aster Solvind, Civitavecchia',
    priority: 'Urgent',
    due: '08.09.2026',
    linkedRecord: 'Port call · ITCVV',
    port: 'Civitavecchia',
    weekKey: '07.09',
    owner: 'Henrik Lind',
  },
  {
    id: 'wh-6',
    lane: 'in_progress',
    title: 'Terminal slot confirmation · Longyearbyen',
    priority: 'High',
    due: '26.08.2026',
    linkedRecord: 'Port call · SJLYR',
    port: 'Longyearbyen',
    weekKey: '24.08',
    owner: 'Marte Solberg',
  },
  {
    id: 'wh-7',
    lane: 'in_progress',
    title: 'Renew P&I certificate · Bergen',
    priority: 'High',
    due: '27.08.2026',
    linkedRecord: 'Vessel · MS Aster Brisa',
    port: 'Bergen',
    weekKey: '24.08',
    owner: 'Henrik Lind',
  },
  {
    id: 'wh-8',
    lane: 'in_progress',
    title: 'Crew change logistics · Ålesund',
    priority: 'Urgent',
    due: '31.08.2026',
    linkedRecord: 'Port call · NOAES',
    port: 'Ålesund',
    weekKey: '31.08',
    owner: 'Kari Nygård',
  },
  {
    id: 'wh-9',
    lane: 'review',
    title: 'Provisioning schedule · Reykjavik',
    priority: 'Urgent',
    due: '27.08.2026',
    linkedRecord: 'Port call · ISREK',
    port: 'Reykjavik',
    weekKey: '24.08',
    owner: 'Sigrid Hauge',
  },
  {
    id: 'wh-10',
    lane: 'review',
    title: 'Agent appointment letter · Honningsvåg',
    priority: 'High',
    due: '31.08.2026',
    linkedRecord: 'Contact · Arctic Agency',
    port: 'Honningsvåg',
    weekKey: '31.08',
    owner: 'Henrik Lind',
  },
  {
    id: 'wh-11',
    lane: 'review',
    title: 'Port cost benchmark · Tromsø',
    due: '01.09.2026',
    linkedRecord: 'Voyage · Arctic Loop',
    port: 'Tromsø',
    weekKey: '31.08',
    owner: 'Marte Solberg',
  },
  {
    id: 'wh-12',
    lane: 'done',
    title: 'ISPS drill sign-off · Ålesund',
    due: '25.08.2026',
    linkedRecord: 'Vessel · MS Aster Brisa',
    port: 'Ålesund',
    weekKey: '24.08',
    owner: 'Capt. E. Solberg',
  },
  {
    id: 'wh-13',
    lane: 'done',
    title: 'Shorex capacity review · Longyearbyen',
    priority: 'High',
    due: '01.09.2026',
    linkedRecord: 'Port call · SJLYR',
    port: 'Longyearbyen',
    weekKey: '31.08',
    owner: 'Kari Nygård',
  },
  {
    id: 'wh-14',
    lane: 'done',
    title: 'Waste declaration filing · Bergen',
    due: '02.09.2026',
    linkedRecord: 'Port call · NOBGO',
    port: 'Bergen',
    weekKey: '31.08',
    owner: 'Henrik Lind',
  },
  {
    id: 'wh-15',
    lane: 'backlog',
    title: 'Berth confirmation · Flåm',
    priority: 'High',
    due: '11.09.2026',
    linkedRecord: 'Port call · NOFLM',
    port: 'Flåm',
    weekKey: '07.09',
    owner: 'Marte Solberg',
  },
  {
    id: 'wh-16',
    lane: 'review',
    title: 'P&I renewal audit · Bergen',
    due: '15.09.2026',
    linkedRecord: 'Vessel · MS Aster Brisa',
    port: 'Bergen',
    weekKey: '14.09',
    owner: 'Henrik Lind',
  },
  {
    id: 'wh-17',
    lane: 'review',
    title: 'Fresh water supply · Flåm',
    due: '04.09.2026',
    linkedRecord: 'Port call · NOFLM',
    port: 'Flåm',
    weekKey: '31.08',
    owner: 'Marte Solberg',
  },
]

export const WHEELHOUSE_UNDATED: readonly { id: string; title: string; lane: string }[] = [
  { id: 'wh-u1', title: 'Winter lay-up checklist · MS Aster Solvind', lane: 'Review' },
  { id: 'wh-u2', title: 'Season 2027 port tariff review', lane: 'Done' },
]

export const WHEELHOUSE_TIMELINE_WEEKS = ['24.08', '31.08', '07.09', '14.09', '21.09'] as const

export interface CalendarDayCell {
  iso: string
  dayNum: number
  outsideMonth?: boolean
  isToday?: boolean
  events: readonly { id: string; title: string; tone: SurfaceTone; record: string }[]
}

export const WHEELHOUSE_CALENDAR_SEPTEMBER: readonly CalendarDayCell[] = [
  {
    iso: '2026-08-31',
    dayNum: 31,
    outsideMonth: true,
    events: [
      { id: 'cal-1', title: 'Crew change logistics · Ålesund', tone: 'warn', record: 'Port call · NOAES' },
      { id: 'cal-2', title: 'Agent appointment letter · Honningsvåg', tone: 'alert', record: 'Contact · Arctic Agency' },
    ],
  },
  {
    iso: '2026-09-01',
    dayNum: 1,
    events: [
      { id: 'cal-3', title: 'Shorex capacity review · Longyearbyen', tone: 'ok', record: 'Port call · SJLYR' },
      { id: 'cal-4', title: 'Port cost benchmark · Tromsø', tone: 'alert', record: 'Voyage · Arctic Loop' },
    ],
  },
  {
    iso: '2026-09-02',
    dayNum: 2,
    events: [
      { id: 'cal-5', title: 'Bunker contract renewal · Reykjavik', tone: 'info', record: 'Deal · Bunker Q3' },
      { id: 'cal-6', title: 'Waste declaration filing · Bergen', tone: 'ok', record: 'Port call · NOBGO' },
    ],
  },
  {
    iso: '2026-09-03',
    dayNum: 3,
    isToday: true,
    events: [
      { id: 'cal-7', title: 'Pilot exemption renewal · Honningsvåg', tone: 'info', record: 'Port call · NOHVG' },
    ],
  },
  {
    iso: '2026-09-04',
    dayNum: 4,
    events: [{ id: 'cal-8', title: 'Fresh water supply · Flåm', tone: 'info', record: 'Port call · NOFLM' }],
  },
  {
    iso: '2026-09-05',
    dayNum: 5,
    events: [{ id: 'cal-9', title: 'Confirm pilot for MS Nordkyst Aurora @ ITGOA', tone: 'warn', record: 'Port call · ITGOA' }],
  },
  { iso: '2026-09-06', dayNum: 6, events: [] },
  { iso: '2026-09-07', dayNum: 7, events: [] },
  {
    iso: '2026-09-08',
    dayNum: 8,
    events: [{ id: 'cal-10', title: 'PDA review: MS Aster Solvind, Civitavecchia', tone: 'alert', record: 'Port call · ITCVV' }],
  },
  { iso: '2026-09-09', dayNum: 9, events: [] },
  { iso: '2026-09-10', dayNum: 10, events: [] },
  {
    iso: '2026-09-11',
    dayNum: 11,
    events: [{ id: 'cal-11', title: 'Berth confirmation · Flåm', tone: 'info', record: 'Port call · NOFLM' }],
  },
  { iso: '2026-09-12', dayNum: 12, events: [] },
  { iso: '2026-09-13', dayNum: 13, events: [] },
  { iso: '2026-09-14', dayNum: 14, events: [] },
  {
    iso: '2026-09-15',
    dayNum: 15,
    events: [{ id: 'cal-12', title: 'P&I renewal audit · Bergen', tone: 'ok', record: 'Vessel · MS Aster Brisa' }],
  },
  { iso: '2026-09-16', dayNum: 16, events: [] },
  { iso: '2026-09-17', dayNum: 17, events: [] },
  { iso: '2026-09-18', dayNum: 18, events: [] },
  { iso: '2026-09-19', dayNum: 19, events: [] },
  { iso: '2026-09-20', dayNum: 20, events: [] },
]

export interface PipelineStage {
  id: 'lead' | 'contacted' | 'qualified' | 'demo'
  label: string
  count: number
  dotTone: SurfaceTone
  summary: string
  deals: readonly { id: string; title: string; owner?: string; value: string; linked: string }[]
}

export const WHEELHOUSE_PIPELINE_STAGES: readonly PipelineStage[] = [
  {
    id: 'lead',
    label: 'Lead',
    count: 4,
    dotTone: 'neutral',
    summary: '524 400 EUR · 135 600 USD',
    deals: [
      { id: 'dl-1', title: 'Nordvik Line season agency 2027', value: '253 200 EUR', linked: '14 Norwegian calls' },
      { id: 'dl-2', title: 'Saltvik Cruises season agency 2027', value: '194 400 EUR', linked: 'Coastal voyage loop' },
      { id: 'dl-3', title: 'Fjordway Expeditions season agency 2026', value: '135 600 USD', linked: 'Arctic season' },
    ],
  },
  {
    id: 'contacted',
    label: 'Contacted',
    count: 5,
    dotTone: 'info',
    summary: '227 200 EUR · 143 000 DKK · 104 800 kr',
    deals: [
      { id: 'dl-4', title: 'Nordvik Line port agency retainer 2026', value: '201 800 EUR', linked: 'Western Fjords' },
      { id: 'dl-5', title: 'Fjordway Expeditions port agency retainer 2027', value: '143 000 DKK', linked: 'Svalbard & Tromsø' },
      { id: 'dl-6', title: 'Saltvik Cruises port agency retainer 2027', value: '84 200 kr', linked: 'Bergen & Ålesund' },
    ],
  },
  {
    id: 'qualified',
    label: 'Qualified',
    count: 6,
    dotTone: 'ok',
    summary: '444 100 EUR · 119 400 USD',
    deals: [
      { id: 'dl-7', title: 'Saltvik Cruises husbandry pilot 2026', value: '209 100 EUR', linked: '8 port calls' },
      { id: 'dl-8', title: 'Fjordway Expeditions husbandry pilot 2027', value: '150 300 EUR', linked: 'Nordic expedition' },
      { id: 'dl-9', title: 'Nordvik Line: itinerary', owner: 'Marte Solberg', value: '52 000 EUR', linked: 'Voyage draft' },
    ],
  },
  {
    id: 'demo',
    label: 'Demo',
    count: 5,
    dotTone: 'warn',
    summary: '256 600 kr · 181 700 EUR · 98 900 DKK',
    deals: [
      { id: 'dl-10', title: 'Nordvik Line shorex framework 2027', value: '216 500 kr', linked: 'Shorex DMC intake' },
      { id: 'dl-11', title: 'Saltvik Cruises shorex framework 2027', value: '157 700 EUR', linked: 'Fjord programme' },
    ],
  },
]

export function formatNokWhole(amount: number): string {
  const s = Math.round(amount).toString()
  return `${s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} kr`
}

export function formatNokDecimal(amount: number): string {
  const whole = Math.floor(Math.abs(amount))
  const sign = amount < 0 ? '-' : ''
  const formatted = whole.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')
  return `${sign}${formatted},00 kr`
}
