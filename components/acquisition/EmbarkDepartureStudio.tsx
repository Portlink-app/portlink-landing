'use client'

import { useState } from 'react'
import { AlertTriangle, ArrowRight, Check, CheckCircle2, Minus, Plus, RotateCcw, Ship, UserCheck, Users } from 'lucide-react'
import VisitorName from '@/components/brand/VisitorName'
import { customerBrand } from '@/lib/customer-brand'
import {
  DEPARTURES,
  GUIDES,
  VESSELS,
  WALKIN_PARTY,
  type DepartureId,
  type GuideId,
  type VesselId,
} from '@/components/embark-surfaces/embark-data'
import styles from './ProductJourney.module.css'

const EMBARK_DEFAULT = customerBrand('#0a2342')

function initialCheckedMap(): Record<string, boolean> {
  const map: Record<string, boolean> = {}
  for (const dep of DEPARTURES) {
    for (const party of dep.parties) map[party.id] = party.defaultChecked
  }
  map[WALKIN_PARTY.id] = true
  return map
}


/* Each departure opens on the vessel and guide its preset names (components/embark-surfaces/embark-data.ts),
   so the studio and the departures board agree without a second copy of the assignment here. */
const presetVessels = () => Object.fromEntries(DEPARTURES.map((d) => [d.id, d.defaultVessel])) as Record<DepartureId, VesselId>
const presetGuides = () => Object.fromEntries(DEPARTURES.map((d) => [d.id, d.defaultGuide])) as Record<DepartureId, GuideId>
const noWalkins = () => Object.fromEntries(DEPARTURES.map((d) => [d.id, false])) as Record<DepartureId, boolean>

export default function EmbarkDepartureStudio({
  onInteract,
  onContinueToSignup,
}: {
  onInteract?: () => void
  onContinueToSignup?: () => void
}) {
  const [departureId, setDepartureId] = useState<DepartureId>(DEPARTURES[0].id)
  const [vesselByDep, setVesselByDep] = useState<Record<DepartureId, VesselId>>(presetVessels)
  const [guideByDep, setGuideByDep] = useState<Record<DepartureId, GuideId>>(presetGuides)
  const [walkinByDep, setWalkinByDep] = useState<Record<DepartureId, boolean>>(noWalkins)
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
    setVesselByDep(presetVessels())
    setGuideByDep(presetGuides())
    setWalkinByDep(noWalkins())
    setCheckedMap(initialCheckedMap())
  }

  return (
    <div
      className={styles.dispatchStudio}
      data-testid="embark-departure-studio"
    >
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
              title={`${dep.time} ${dep.title} (${depBooked}/${depVessel.capacity})`}
              onClick={() => setDepartureId(dep.id)}
            >
              <strong className="pp-mono">{dep.time}</strong>
              <span className={`${styles.miniTag} ${depOver ? styles.miniTagWarn : styles.miniTagOk}`}>
                {depBooked}/{depVessel.capacity}
              </span>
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
            <p className={styles.dispatchTitle}>
              {departure.time} {departure.title}
            </p>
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
                    title={v.note}
                    onClick={() => handleSelectVessel(v.id)}
                  >
                    {v.name}
                  </button>
                )
              })}
            </div>
            <p className={styles.guideHint}>
              <strong>{vessel.name}:</strong> {vessel.note}
            </p>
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
                    title={`${g.name} (${g.langs.join(' / ')})`}
                    onClick={() => handleSelectGuide(g.id)}
                  >
                    {g.name}
                  </button>
                )
              })}
            </div>
            <p className={styles.guideHint}>
              <strong>{guide.name} ({guide.langs.join(' / ')}):</strong>{' '}
              {missingLangs.length === 0
                ? `Covers every guest language on this manifest (${guestLangs.join(', ')}).`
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
