// Changelog: replaced the CSS linear-gradient 12-Month PD bar in DecisionCard.jsx with this
// self-contained semi-circular SVG PDGauge (props: score: number | null, label?: string).
// Added scale: tick marks and labels at multiples of 20 (0-100) along the arc.
import { useEffect, useState } from 'react'
import { cn } from '../../../lib/utils'

// 12-Month PD (Probability of Default) gauge.
//
// Semi-circular 180 deg arc, flat side at the bottom, scale 0% (far left) -> 100% (far right).
// Zones are contiguous coloured arc segments with no gaps:
//   0 - 40  low risk    #22c55e (green)
//   40 - 70 medium risk #f59e0b (amber)
//   70 - 100 high risk  #ef4444 (red)
//
// The project's semantic tokens (--ok #2f7a55, --warn #c08a1e, --bad #9e2b2b) are
// darker/different hexes than the reference colours, so per the task the arcs use the
// reference hexes directly. The score number uses a darker shade of the same zone hue so
// it meets WCAG AA contrast against the white panel background.

const ZONES = [
  { from: 0, to: 40, color: '#22c55e', text: '#15803d', say: 'low risk' },
  { from: 40, to: 70, color: '#f59e0b', text: '#b45309', say: 'medium risk' },
  { from: 70, to: 100, color: '#ef4444', text: '#b91c1c', say: 'high risk' },
]

const VIEW_BOX = '0 0 220 180'
const CX = 110
const CY = 140
const R = 85
const TRACK_WIDTH = 14
const NEEDLE_LEN = R - 10
const SCORE_Y = 158
const ORIGIN_Y_PCT = Math.round((CY / 180) * 100) // rotation centre as % of viewBox height

// Scale ticks at multiples of 20 along the arc.
const SCALE = [0, 20, 40, 60, 80, 100]
const TICK_LEN = 9
const LABEL_RADIUS = R + 24
// Clamp extreme label anchors so the "0" / "100" labels stay on canvas.
const LABEL_X_MIN = 14
const LABEL_X_MAX = 206

// Point on the 180 deg semi-circle for a score 0-100.
// 0 -> far left, 50 -> top centre, 100 -> far right. Flat side at the bottom.
const polar = (r, score) => {
  const a = ((180 - (score / 100) * 180) * Math.PI) / 180
  return [CX + r * Math.cos(a), CY - r * Math.sin(a)]
}

const findZone = (score) => {
  if (score == null) return null
  return ZONES.find((z) => score >= z.from && score < z.to) || ZONES[ZONES.length - 1]
}

const arcD = (fromScore, toScore) => {
  const [x0, y0] = polar(R, fromScore)
  const [x1, y1] = polar(R, toScore)
  return `M${x0} ${y0} A${R} ${R} 0 0 1 ${x1} ${y1}`
}

export function PDGauge({ score, label = '12-Month PD' }) {
  const zone = findZone(score)
  const [animated, setAnimated] = useState(false)

  // Animate the needle to the score on mount (and on score changes), <= 600 ms ease-out.
  // Honors prefers-reduced-motion via the global stylesheet (transition: none !important).
  useEffect(() => {
    if (score == null) return
    setAnimated(true)
  }, [score])

  const display = score == null ? '—' : `${Math.round(score)}%`
  const needleRotation = animated && score != null ? 180 + score * 1.8 : 180

  const ariaLabel =
    score == null
      ? '12-month probability of default: score not yet available.'
      : `12-month probability of default: ${Math.round(score)} percent, ${zone.say}.`

  return (
    <div
      className={cn('pd-gauge')}
      style={{
        minWidth: 180,
        width: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
      title={score == null ? 'Score not yet available.' : undefined}
    >
      {/* Header label matching the DECISION and GRADE columns (same eyebrow band + vertical alignment). */}
      <p className="eyebrow band">{label}</p>
      <svg
        role="img"
        aria-label={ariaLabel}
        viewBox={VIEW_BOX}
        width="100%"
        style={{ display: 'block' }}
      >
        {/* Zone track: three contiguous coloured arcs, no gaps (or a single grey arc when null). */}
        {score == null ? (
          <path
            d={arcD(0, 100)}
            fill="none"
            stroke="#9ca3af"
            strokeWidth={TRACK_WIDTH}
            strokeLinecap="butt"
          />
        ) : (
          <>
            <path d={arcD(0, 40)} fill="none" stroke="#22c55e" strokeWidth={TRACK_WIDTH} strokeLinecap="butt" />
            <path d={arcD(40, 70)} fill="none" stroke="#f59e0b" strokeWidth={TRACK_WIDTH} strokeLinecap="butt" />
            <path d={arcD(70, 100)} fill="none" stroke="#ef4444" strokeWidth={TRACK_WIDTH} strokeLinecap="butt" />
          </>
        )}

        {/* Scale: tick marks and labels at multiples of 20 along the arc. */}
        {score != null && (
          <g stroke="#666" strokeWidth={2} strokeLinecap="butt" fill="#666" fontSize={12}>
            {SCALE.map((s) => {
              const inner = polar(R, s)
              const outer = polar(R + TICK_LEN, s)
              const [lx, ly] = polar(LABEL_RADIUS, s)
              const anchor = s < 50 ? 'end' : s > 50 ? 'start' : 'middle'
              const labelX = Math.min(Math.max(lx, LABEL_X_MIN), LABEL_X_MAX)
              return (
                <g key={s}>
                  <line x1={inner[0]} y1={inner[1]} x2={outer[0]} y2={outer[1]} stroke="#666" />
                  <text x={labelX} y={ly} textAnchor={anchor}>
                    {s}
                  </text>
                </g>
              )
            })}
          </g>
        )}

        {/* Needle: rotates about the arc centre; sweeps from left to the score on mount. */}
        {score != null && (
          <g
            style={{
              transform: `rotate(${needleRotation}deg)`,
              transformOrigin: `50% ${ORIGIN_Y_PCT}%`,
              transition: animated ? 'transform 600ms ease-out' : 'none',
            }}
          >
            <line x1={CX} y1={CY} x2={CX + NEEDLE_LEN} y2={CY} stroke={zone.color} strokeWidth={3} strokeLinecap="round" />
            <circle cx={CX} cy={CY} r={5} fill={zone.color} stroke="#ffffff" strokeWidth={1.5} />
          </g>
        )}

        {/* Score: large bold number centred in the flat area, coloured to match its zone. */}
        <text
          x={CX}
          y={SCORE_Y}
          textAnchor="middle"
          style={{
            fontSize: '16px',
            fontWeight: '700',
            fill: score == null ? '#666' : zone.text,
          }}
        >
          {display}
        </text>
      </svg>
    </div>
  )
}
