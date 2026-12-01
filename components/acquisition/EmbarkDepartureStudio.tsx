'use client'

import { useState } from 'react'
import { AlertTriangle, ArrowRight, Check, CheckCircle2, Minus, Plus, RotateCcw, Ship, UserCheck, Users } from 'lucide-react'
import VisitorName from '@/components/brand/VisitorName'
import { customerBrand } from '@/lib/customer-brand'
import styles from './ProductJourney.module.css'

const EMBARK_DEFAULT = customerBrand('#0a2342')

type VesselId = 'kayaks10' | 'rib12' | 'cruiser24'
type GuideId = 'marte' | 'erik' | 'sindre'
type DepartureId = 'kayak10' | 'rib13' | 'fjord16'

interface VesselOption {
  id: VesselId
  name: string
  capacity: number
  dock: string
  note: string
}

interface GuideOption {
  id: GuideId
  name: string
  langs: readonly string[]
  cert: string
}

interface ManifestParty {
  id: string
  name: string
  pax: number
  channel: string
  payment: string
  lang: string
  defaultChecked: boolean
}

interface DeparturePreset {
  id: DepartureId
  time: string
  title: string
  meetingPoint: string
  defaultVessel: VesselId
  defaultGuide: GuideId
  parties: readonly ManifestParty[]
}

const VESSELS: readonly VesselOption[] = [
  { id: 'kayaks10', name: '10-seat Coastal Kayaks', capacity: 10, dock: 'Pontoon A · Slip 2', note: '5 double kayaks' },
  { id: 'rib12', name: 'RIB Havørn (12 seats)', capacity: 12, dock: 'Pontoon B2 · Zachariasbryggen', note: 'High-speed RIB' },
  { id: 'cruiser24', name: 'MS Fjordsyn (24 seats)', capacity: 24, dock: 'Quay C1 · Torget Harbour', note: 'Heated cabin cruiser' },
]

const GUIDES: readonly GuideOption[] = [
  { id: 'marte', name: 'Marte Lind', langs: ['NO', 'EN', 'DE'], cert: 'NPF Sea Guide & STCW' },
  { id: 'erik', name: 'Erik Solberg', langs: ['NO', 'EN'], cert: 'STCW Master <24m' },
  { id: 'sindre', name: 'Sindre Holm', langs: ['NO', 'EN', 'FR'], cert: 'Coastal Safety & First Aid' },
]

const DEPARTURES: readonly DeparturePreset[] = [
  {
    id: 'kayak10',
    time: '10.00',
    title: 'Coastal Kayaking',
    meetingPoint: 'Zachariasbryggen Pontoon A',
    defaultVessel: 'rib12',
    defaultGuide: 'marte',
    parties: [
      { id: 'k-hansen', name: 'Hansen Party #74', pax: 4, channel: 'Direct website', payment: 'Paid (Vipps)', lang: 'NO', defaultChecked: true },
      { id: 'k-bergmann', name: 'Bergmann #81', pax: 4, channel: 'Direct website', payment: 'Paid (Card)', lang: 'DE', defaultChecked: true },
      { id: 'k-shorex', name: 'Shorex Group #104', pax: 4, channel: 'Trade allocation', payment: 'Invoice pending', lang: 'EN', defaultChecked: false },
    ],
  },
  {
    id: 'rib13',
    time: '13.30',
    title: 'Fjord RIB Safari',
    meetingPoint: 'Pontoon B2 · Zachariasbryggen',
    defaultVessel: 'rib12',
    defaultGuide: 'erik',
    parties: [
      { id: 'r-solheim', name: 'Solheim #92', pax: 4, channel: 'Direct website', payment: 'Paid (Vipps)', lang: 'NO', defaultChecked: true },
      { id: 'r-clark', name: 'Clark Party #95', pax: 4, channel: 'Direct website', payment: 'Paid (Card)', lang: 'EN', defaultChecked: false },
      { id: 'r-lind', name: 'Lindqvist #99', pax: 2, channel: 'Hotel desk', payment: 'Paid (Vipps)', lang: 'NO', defaultChecked: false },
    ],
  },
  {
    id: 'fjord16',
    time: '16.00',
    title: 'Evening Fjord Cruise',
    meetingPoint: 'Quay C1 · Torget Harbour',
    defaultVessel: 'cruiser24',
    defaultGuide: 'sindre',
    parties: [
      { id: 'f-dupont', name: 'Dupont Party #112', pax: 6, channel: 'Direct website', payment: 'Paid (Card)', lang: 'FR', defaultChecked: true },
      { id: 'f-nilsen', name: 'Nilsen Group #115', pax: 6, channel: 'Corporate booking', payment: 'Invoice approved', lang: 'NO', defaultChecked: true },
      { id: 'f-aster', name: 'MS Aster Brisa Block #118', pax: 6, channel: 'Portlink Trade', payment: 'Trade voucher', lang: 'EN', defaultChecked: false },
    ],
  },
]

const WALKIN_PARTY: ManifestParty = {
  id: 'walkin-quay',
  name: 'Quay Walk-in #124',
  pax: 2,
  channel: 'Quay desk',
  payment: 'Paid on site',
  lang: 'EN',
  defaultChecked: true,
}

function initialCheckedMap(): Record<string, boolean> {
  const map: Record<string, boolean> = {}
  for (const dep of DEPARTURES) {
    for (const party of dep.parties) map[party.id] = party.defaultChecked
  }
  map[WALKIN_PARTY.id] = true
  return map
}

export default function EmbarkDepartureStudio({
  onInteract,
  onContinueToSignup,
}: {
  onInteract?: () => void
  onContinueToSignup?: () => void
}) {
  const [departureId, setDepartureId] = useState<DepartureId>('kayak10')
  const [vesselByDep, setVesselByDep] = useState<Record<DepartureId, VesselId>>({
    kayak10: 'rib12',
    rib13: 'rib12',
    fjord16: 'cruiser24',
  })
  const [guideByDep, setGuideByDep] = useState<Record<DepartureId, GuideId>>({
    kayak10: 'marte',
    rib13: 'erik',
    fjord16: 'sindre',
  })
  const [walkinByDep, setWalkinByDep] = useState<Record<DepartureId, boolean>>({
    kayak10: false,
    rib13: false,
    fjord16: false,
  })
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(initialCheckedMap)
  const [interacted, setInteracted] = useState(false)

  const departure = DEPARTURES.find((d) => d.id === departureId) ?? DEPARTURES[0]
  const vessel = VESSELS.find((v) => v.id === vesselByDep[departureId]) ?? VESSELS[1]
  const guide = GUIDES.find((g) => g.id === guideByDep[departureId]) ?? GUIDES[0]
  const hasWalkin = walkinByDep[departureId]

  const parties = hasWalkin ? [...departure.parties, WALKIN_PARTY] : [...departure.parties]
  const bookedSeats = parties.reduce((sum, p) => sum + p.pax, 0)
  const checkedSeats = parties.reduce((sum, p) => sum + (checkedMap[p.id] ? p.pax : 0), 0)
  const overflowSeats = Math.max(0, bookedSeats - vessel.capacity)
  const openSeats = Math.max(0, vessel.capacity - bookedSeats)
  const fillPct = Math.min(100, Math.round((bookedSeats / vessel.capacity) * 100))

  const guestLangs = Array.from(new Set(parties.map((p) => p.lang)))
  const missingLangs = guestLangs.filter((lang) => !guide.langs.includes(lang))
  const readyToDepart = overflowSeats === 0 && checkedSeats === bookedSeats && bookedSeats > 0

  function markInteracted() {
    if (!interacted) setInteracted(true)
    onInteract?.()
  }

  function handleSelectVessel(next: VesselId) {
    setVesselByDep((prev) => ({ ...prev, [departureId]: next }))
    markInteracted()
  }

  function handleSelectGuide(next: GuideId) {
    setGuideByDep((prev) => ({ ...prev, [departureId]: next }))
    markInteracted()
  }

  function handleToggleWalkin() {
    setWalkinByDep((prev) => ({ ...prev, [departureId]: !prev[departureId] }))
    markInteracted()
  }

  function handleToggleParty(id: string) {
    setCheckedMap((prev) => ({ ...prev, [id]: !prev[id] }))
    markInteracted()
  }

  function handleCheckInAll() {
    const next: Record<string, boolean> = { ...checkedMap }
    for (const p of parties) next[p.id] = true
    setCheckedMap(next)
    markInteracted()
  }

  function handleReset() {
    setVesselByDep({ kayak10: 'rib12', rib13: 'rib12', fjord16: 'cruiser24' })
    setGuideByDep({ kayak10: 'marte', rib13: 'erik', fjord16: 'sindre' })
    setWalkinByDep({ kayak10: false, rib13: false, fjord16: false })
    setCheckedMap(initialCheckedMap())
  }

  return (
    <div className={styles.dispatchStudio} data-testid="embark-departure-studio">
      {/* Departure selector row */}
      <div className={styles.departureTabs} role="group" aria-label="Today's scheduled departures">
        {DEPARTURES.map((dep) => {
          const active = dep.id === departureId
          const depVessel = VESSELS.find((v) => v.id === vesselByDep[dep.id]) ?? VESSELS[1]
          const depBooked = dep.parties.reduce((s, p) => s + p.pax, 0) + (walkinByDep[dep.id] ? 2 : 0)
          const depOver = depBooked > depVessel.capacity
          return (
            <button
              key={dep.id}
              type="button"
              className={`${styles.departureTab} ${active ? styles.departureTabActive : ''}`}
              aria-pressed={active}
              onClick={() => setDepartureId(dep.id)}
            >
              <span className={styles.departureTabTop}>
                <strong className="pp-mono">{dep.time}</strong>
                <span className={`${styles.miniTag} ${depOver ? styles.miniTagWarn : styles.miniTagOk}`}>
                  {depBooked}/{depVessel.capacity}
                </span>
              </span>
              <span className={styles.departureTabTitle}>{dep.title}</span>
            </button>
          )
        })}
      </div>

      {/* Main interactive dispatch card */}
      <div
        className={styles.dispatchCard}
        style={{ borderTop: `4px solid var(--visitor-surface, ${EMBARK_DEFAULT.surface})` }}
      >
        <div className={styles.dispatchCardHead}>
          <div>
            <div className={styles.dispatchMeta}>
              <span className="pp-mono">06.08.2026 kl. {departure.time}</span>
              <span aria-hidden="true">·</span>
              <span>{vessel.dock}</span>
              <span aria-hidden="true">·</span>
              <span
                className={styles.dispatchBrandChip}
                style={{
                  backgroundColor: `var(--visitor-fill, ${EMBARK_DEFAULT.fill})`,
                  color: `var(--visitor-on-fill, ${EMBARK_DEFAULT.onFill})`,
                }}
              >
                <VisitorName fallback="Fjordland Adventures AS" />
              </span>
            </div>
            <h4 className={styles.dispatchTitle}>
              {departure.time} {departure.title}
            </h4>
          </div>

          <span
            className={`${styles.statusTag} ${
              overflowSeats > 0
                ? styles.statusTagDanger
                : readyToDepart
                  ? styles.statusTagOk
                  : styles.statusTagInfo
            }`}
            role="status"
          >
            {overflowSeats > 0
              ? `${overflowSeats} seats over capacity`
              : readyToDepart
                ? `All ${bookedSeats} aboard · Ready`
                : `${checkedSeats} of ${bookedSeats} checked in`}
          </span>
        </div>

        {/* Live capacity bar */}
        <div className={styles.capacityStrip}>
          <div className={styles.capacityHeader}>
            <span>
              <strong>{bookedSeats} booked</strong> · {checkedSeats} checked in ·{' '}
              {overflowSeats > 0 ? `${overflowSeats} unresolved` : `${openSeats} open`}
            </span>
            <span className="pp-mono">
              {bookedSeats}/{vessel.capacity} seats
            </span>
          </div>
          <div className={styles.capacityTrack} aria-hidden="true">
            <span
              className={`${styles.capacityFill} ${overflowSeats > 0 ? styles.capacityFillOver : ''}`}
              style={{ width: `${fillPct}%` }}
            />
          </div>
        </div>

        {/* Capacity conflict alert when booked > vessel capacity */}
        {overflowSeats > 0 && (
          <div className={styles.conflictAlert} role="alert" data-testid="dispatch-capacity-warning">
            <AlertTriangle size={18} aria-hidden="true" />
            <div>
              <strong>Capacity conflict: {overflowSeats} {overflowSeats === 1 ? 'guest exceeds' : 'guests exceed'} {vessel.name}.</strong>
              <span> Reassign a larger vessel or remove the walk-in. Embark keeps unresolved seats visible for a human decision.</span>
            </div>
          </div>
        )}

        {/* Vessel and Guide controls */}
        <div className={styles.dispatchControlsGrid}>
          <div className={styles.dispatchControlGroup}>
            <span className={styles.dispatchControlLabel}>
              <Ship size={15} aria-hidden="true" />
              Assign vessel or equipment
            </span>
            <div className={styles.optionRow} role="group" aria-label="Assign vessel or equipment">
              {VESSELS.map((v) => {
                const selected = v.id === vessel.id
                return (
                  <button
                    key={v.id}
                    type="button"
                    className={`${styles.optionBtn} ${selected ? styles.optionBtnActive : ''}`}
                    aria-pressed={selected}
                    onClick={() => handleSelectVessel(v.id)}
                  >
                    <strong>{v.name}</strong>
                    <span>{v.note}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <div className={styles.dispatchControlGroup}>
            <span className={styles.dispatchControlLabel}>
              <UserCheck size={15} aria-hidden="true" />
              Assign certified guide
            </span>
            <div className={styles.optionRow} role="group" aria-label="Assign certified guide">
              {GUIDES.map((g) => {
                const selected = g.id === guide.id
                return (
                  <button
                    key={g.id}
                    type="button"
                    className={`${styles.optionBtn} ${selected ? styles.optionBtnActive : ''}`}
                    aria-pressed={selected}
                    onClick={() => handleSelectGuide(g.id)}
                  >
                    <strong>{g.name}</strong>
                    <span className="pp-mono">{g.langs.join(' / ')}</span>
                  </button>
                )
              })}
            </div>
            <p className={styles.guideHint}>
              {missingLangs.length === 0
                ? `${guide.name} covers every guest language on this manifest (${guestLangs.join(', ')}).`
                : `Guest manifest includes ${missingLangs.join(', ')}. Consider assigning a guide with ${missingLangs.join('/')} coverage.`}
            </p>
          </div>
        </div>

        {/* Live guest manifest */}
        <div className={styles.manifestSection}>
          <div className={styles.manifestHead}>
            <span className={styles.dispatchControlLabel}>
              <Users size={15} aria-hidden="true" />
              Departure manifest ({parties.length} parties)
            </span>
            <div className={styles.manifestHeadActions}>
              <button
                type="button"
                className={styles.secondaryActionBtn}
                onClick={handleToggleWalkin}
              >
                {hasWalkin ? <Minus size={15} aria-hidden="true" /> : <Plus size={15} aria-hidden="true" />}
                {hasWalkin ? 'Remove walk-in (+2)' : 'Add 2 walk-in guests'}
              </button>
              <button
                type="button"
                className={styles.secondaryActionBtn}
                disabled={checkedSeats === bookedSeats}
                onClick={handleCheckInAll}
              >
                <CheckCircle2 size={15} aria-hidden="true" />
                Check in all
              </button>
            </div>
          </div>

          <div className={styles.manifestRows}>
            {parties.map((party) => {
              const isChecked = Boolean(checkedMap[party.id])
              return (
                <div
                  key={party.id}
                  className={`${styles.manifestRow} ${isChecked ? styles.manifestRowChecked : ''}`}
                >
                  <div className={styles.manifestRowInfo}>
                    <strong>{party.name}</strong>
                    <span>
                      {party.channel} · {party.payment} · <span className="pp-mono">{party.lang}</span>
                    </span>
                  </div>
                  <span className={`pp-mono ${styles.manifestPax}`}>{party.pax} guests</span>
                  <button
                    type="button"
                    className={`${styles.checkinBtn} ${isChecked ? styles.checkinBtnDone : ''}`}
                    aria-pressed={isChecked}
                    onClick={() => handleToggleParty(party.id)}
                  >
                    {isChecked ? (
                      <>
                        <Check size={14} strokeWidth={2.5} aria-hidden="true" />
                        Checked in
                      </>
                    ) : (
                      `Check in (+${party.pax})`
                    )}
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer / reset + smooth signup prompt */}
        <div className={styles.dispatchFooter}>
          <button type="button" className={styles.quietBtn} onClick={handleReset}>
            <RotateCcw size={14} aria-hidden="true" />
            Reset departures
          </button>

          {interacted && onContinueToSignup && (
            <button
              type="button"
              className={styles.inlineSignupCta}
              onClick={onContinueToSignup}
            >
              Set up Embark for <VisitorName fallback="your operation" />
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
