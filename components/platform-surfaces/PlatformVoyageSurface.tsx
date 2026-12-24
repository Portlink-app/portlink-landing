'use client'

import { useState } from 'react'
import Film from '@/components/clone/Film'
import { PORTLINK_D14_ASSETS } from '@/components/product/d14Assets'
import PlatformAppShell from './PlatformAppShell'
import { VOYAGE_LEGS, VOYAGE_TOTAL_NM, type VoyageLeg } from './platform-data'

type ChartMode = 'day' | 'dusk' | 'night'
type ExportFormat = 'RTZ' | 'GPX' | 'CSV'

function legForDistance(nm: number): VoyageLeg {
  if (nm < 88) return VOYAGE_LEGS[0]
  if (nm < 200) return VOYAGE_LEGS[1]
  return VOYAGE_LEGS[2]
}

function formatNm(value: number): string {
  return value.toFixed(1).replace('.', ',')
}

const PORT_POINTS = [
  { code: 'NOBGO', name: 'Bergen', x: 76, y: 184 },
  { code: 'NOFRO', name: 'Florø', x: 118, y: 122 },
  { code: 'NOAES', name: 'Ålesund', x: 196, y: 74 },
  { code: 'NOMOL', name: 'Molde', x: 274, y: 52 },
] as const

function vesselPoint(nm: number): { x: number; y: number } {
  if (nm <= 88) {
    const t = nm / 88
    return {
      x: PORT_POINTS[0].x + (PORT_POINTS[1].x - PORT_POINTS[0].x) * t,
      y: PORT_POINTS[0].y + (PORT_POINTS[1].y - PORT_POINTS[0].y) * t,
    }
  }
  if (nm <= 200) {
    const t = (nm - 88) / 112
    return {
      x: PORT_POINTS[1].x + (PORT_POINTS[2].x - PORT_POINTS[1].x) * t,
      y: PORT_POINTS[1].y + (PORT_POINTS[2].y - PORT_POINTS[1].y) * t,
    }
  }
  const t = Math.min(1, (nm - 200) / 57)
  return {
    x: PORT_POINTS[2].x + (PORT_POINTS[3].x - PORT_POINTS[2].x) * t,
    y: PORT_POINTS[2].y + (PORT_POINTS[3].y - PORT_POINTS[2].y) * t,
  }
}

export default function PlatformVoyageSurface({
  compact = false,
}: {
  compact?: boolean
}) {
  const [chartMode, setChartMode] = useState<ChartMode>('day')
  const [progressNm, setProgressNm] = useState<number>(160.6)
  const [exportFormat, setExportFormat] = useState<ExportFormat | null>(null)

  const activeLeg = legForDistance(progressNm)
  const remainingNm = Math.max(0, VOYAGE_TOTAL_NM - progressNm)
  const shipPos = vesselPoint(progressNm)

  return (
    <PlatformAppShell
      product="platform"
      activeNav="voyages"
      sectionLabel="Voyages"
      contextLabel="Western Fjords & Møre"
      pageTitle="Western Fjords & Møre"
      pageSubtitle="MS Aster Brisa · 06.08 to 08.08.2026 · 3 legs · 257,0 NM total"
      statusBadge={<span className="pls-chip pls-chip--info">In transit · {activeLeg.speedKn}</span>}
      compact={compact}
      testId="platform-voyage-surface"
    >
      <div className="pl-voyage-toolbar" data-ui="">
        <div className="pl-btn-group" role="group" aria-label="Chart lighting mode">
          {(
            [
              ['day', 'Day chart'],
              ['dusk', 'Dusk'],
              ['night', 'Night'],
            ] as const
          ).map(([mode, label]) => (
            <button
              key={mode}
              type="button"
              className="pl-filter-btn"
              aria-pressed={chartMode === mode}
              onClick={() => setChartMode(mode)}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="pl-btn-group" role="group" aria-label="Passage export formats">
          {(['RTZ', 'GPX', 'CSV'] as const).map((fmt) => (
            <button
              key={fmt}
              type="button"
              className="pl-filter-btn"
              aria-pressed={exportFormat === fmt}
              onClick={() => setExportFormat((prev) => (prev === fmt ? null : fmt))}
            >
              Export {fmt}
            </button>
          ))}
        </div>
      </div>

      <div className="pl-voyage-grid" data-ui="">
        <div className="pl-voyage-chart-card">
          <div className="pl-voyage-hud">
            <strong>
              MS Aster Brisa · {activeLeg.from} to {activeLeg.to}
            </strong>
            <span>
              {activeLeg.shipPosition} · COG {activeLeg.cog} · {activeLeg.speedKn}
            </span>
          </div>

          <div className="pl-voyage-chart-frame" data-chart-mode={chartMode}>
            <div className="pl-voyage-chart-raster" data-focus="55 50">
              <Film
                src={PORTLINK_D14_ASSETS.ch3VoyageAis.filmBase}
                poster={PORTLINK_D14_ASSETS.ch3VoyageAis.desktop}
                alt="Nautical chart showing coastal fairway route from Bergen through Florø and Ålesund to Molde"
                width={PORTLINK_D14_ASSETS.ch3VoyageAis.width}
                height={PORTLINK_D14_ASSETS.ch3VoyageAis.height}
                className="pl-voyage-map-media"
              />
            </div>

            <div className="pl-voyage-chart-schematic" aria-label="Western Norway coastal fairway schematic">
              <svg viewBox="0 0 340 220" width="100%" height="100%" role="img" aria-label="Coastal route from Bergen to Florø, Ålesund and Molde">
                <rect x="0" y="0" width="340" height="220" fill={chartMode === 'night' ? '#0e223a' : chartMode === 'dusk' ? '#bdd2e2' : '#dcebf4'} rx="6" />
                <path
                  d="M170,220 L162,188 L190,152 L214,126 L246,102 L292,84 L340,72 L340,220 Z"
                  fill={chartMode === 'night' ? '#173454' : '#c9d7c6'}
                />
                <path
                  d="M76,184 Q96,154 118,122 T196,74 L274,52"
                  fill="none"
                  stroke="var(--landing-brand-raised)"
                  strokeWidth="3"
                  strokeDasharray="6 4"
                />
                {PORT_POINTS.map((p) => (
                  <g key={p.code}>
                    <circle cx={p.x} cy={p.y} r="5" fill="var(--ds-surface-1)" stroke="var(--landing-brand-raised)" strokeWidth="2.5" />
                    <text
                      x={p.x + 10}
                      y={p.y + 4}
                      fill={chartMode === 'night' ? '#f2f5f9' : '#0d1420'}
                      fontSize="12"
                      fontWeight="700"
                    >
                      {p.name}
                    </text>
                  </g>
                ))}
                <circle cx={shipPos.x} cy={shipPos.y} r="7" fill="#c5822b" stroke="#ffffff" strokeWidth="2.5" />
              </svg>
            </div>
          </div>

          <div className="pl-voyage-scrubber">
            <div className="pl-voyage-scrubber-top">
              <strong>
                Ship progress · {formatNm(progressNm)} of 257,0 NM
              </strong>
              <span className="pl-mono">{formatNm(remainingNm)} NM remaining</span>
            </div>

            <input
              type="range"
              className="pl-voyage-range"
              min={0}
              max={VOYAGE_TOTAL_NM}
              step={0.5}
              value={progressNm}
              onChange={(e) => setProgressNm(Number(e.target.value))}
              aria-label="Scrub voyage progress in nautical miles"
            />

            <div className="pl-voyage-disclaimer">
              <span>Kystverket fairway geometry · Planning tool, not navigation</span>
              <span className="pl-mono">
                {exportFormat
                  ? `${exportFormat} sample passage export ready for bridge review`
                  : 'Historical demonstration data'}
              </span>
            </div>
          </div>
        </div>

        <div className="pl-card">
          <div className="pl-card-head">
            <span className="pl-card-title">Passage schedule</span>
            <span className="pl-card-meta pl-mono">3 legs · 257,0 NM</span>
          </div>

          <div className="pl-voyage-legs">
            {VOYAGE_LEGS.map((leg) => {
              const isSelected = leg.id === activeLeg.id
              const selectLeg = () =>
                setProgressNm(
                  Math.min(
                    VOYAGE_TOTAL_NM,
                    Math.round((leg.cumulativeStartNm + leg.distanceNm * 0.6) * 2) / 2,
                  ),
                )
              return (
                <div
                  key={leg.id}
                  className="pl-leg-btn"
                  data-selected={isSelected ? 'true' : undefined}
                  onClick={selectLeg}
                >
                  <span className="pl-leg-idx">{leg.index}</span>
                  <span className="pl-leg-main">
                    <button
                      type="button"
                      className="pl-row-select-btn"
                      aria-pressed={isSelected}
                      onClick={selectLeg}
                    >
                      {leg.from} to {leg.to}
                    </button>
                    <span>{leg.window}</span>
                  </span>
                  <span className="pl-leg-metrics">
                    <strong>{formatNm(leg.distanceNm)} NM</strong>
                    <span>{leg.speedKn}</span>
                  </span>
                </div>
              )
            })}
          </div>

          <div className="pl-leg-geom">
            <p className="pl-card-meta">
              <strong>{activeLeg.fairwayName}</strong>
            </p>
            <div className="pl-leg-geom-grid">
              <div className="pl-mini-box">
                <span>Waypoints</span>
                <strong className="pl-mono">{activeLeg.waypoints} pts</strong>
              </div>
              <div className="pl-mini-box">
                <span>Min chart depth</span>
                <strong className="pl-mono">{activeLeg.minDepthM}</strong>
              </div>
              <div className="pl-mini-box">
                <span>Arrival window</span>
                <strong>{activeLeg.arrivalWindow}</strong>
              </div>
              <div className="pl-mini-box">
                <span>Course &amp; speed</span>
                <strong className="pl-mono">
                  {activeLeg.cog} · {activeLeg.speedKn}
                </strong>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PlatformAppShell>
  )
}
