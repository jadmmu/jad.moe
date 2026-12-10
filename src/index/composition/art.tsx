import { ellipseTicks, polar, radialSegments, voussoirs, type Segment } from './geometry.ts'

const WEIGHT_CLASS = ['art-hair', 'art-line', 'art-bold'] as const

function Segments({ items, className }: { items: readonly Segment[]; className?: string }) {
  const paths = WEIGHT_CLASS.map((_, w) =>
    items
      .filter((s) => s.weight === w)
      .map((s) => `M${s.x1} ${s.y1}L${s.x2} ${s.y2}`)
      .join(''),
  )
  return (
    <g className={className}>
      {paths.map((d, w) => d && <path key={w} d={d} className={WEIGHT_CLASS[w]} />)}
    </g>
  )
}

export function ArtDefs() {
  return (
    <defs>
      <pattern id="dv-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
        <line x1="0" y1="0" x2="0" y2="7" className="art-hatch" />
      </pattern>
      <pattern id="dv-hatch-dense" width="3.6" height="3.6" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
        <line x1="0" y1="0" x2="0" y2="3.6" className="art-hatch" />
      </pattern>
      <pattern id="dv-crosshatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <line x1="0" y1="0" x2="0" y2="6" className="art-hatch" />
        <line x1="0" y1="0" x2="6" y2="0" className="art-hatch" />
      </pattern>
      <pattern id="dv-grid" width="24" height="24" patternUnits="userSpaceOnUse">
        <path d="M 24 0 L 0 0 0 24" className="art-grid" />
      </pattern>
      <clipPath id="dv-clip-skew" clipPathUnits="objectBoundingBox">
        <polygon points="0.12,0 1,0 0.88,1 0,1" />
      </clipPath>
      <clipPath id="dv-clip-skew-reverse" clipPathUnits="objectBoundingBox">
        <polygon points="0,0 0.9,0 1,1 0.1,1" />
      </clipPath>
      <clipPath id="dv-clip-lunette" clipPathUnits="objectBoundingBox">
        <path d="M0,1 V0.34 A0.5,0.34 0 0 1 1,0.34 V1 Z" />
      </clipPath>
      <clipPath id="dv-clip-arch" clipPathUnits="objectBoundingBox">
        <path d="M0.087,1 V0.337 A0.413,0.317 0 0 1 0.913,0.337 V1 Z" />
      </clipPath>
    </defs>
  )
}

const RAYS = radialSegments(
  96,
  330,
  (i) => (i % 8 === 0 ? 700 : i % 4 === 0 ? 600 : i % 2 === 0 ? 520 : 440),
  (i) => (i % 8 === 0 ? 1 : 0),
)
const CHART_SPOKES = radialSegments(24, 330, () => 480)

export function Rays() {
  return (
    <>
      <Segments items={RAYS} className="art-rays" />
      <g className="art-chart">
        <circle r="360" className="art-hair art-dash" />
        <circle r="420" className="art-hair" />
        <circle r="480" className="art-hair art-dash" />
        <Segments items={CHART_SPOKES} />
      </g>
    </>
  )
}

const MERIDIAN_TICKS = radialSegments(
  144,
  284,
  (i) => (i % 12 === 0 ? 312 : i % 4 === 0 ? 300 : 293),
  (i) => (i % 12 === 0 ? 1 : 0),
)
const DEGREE_LABELS = Array.from({ length: 12 }, (_, i) => ({ deg: i * 30, at: polar(330, i * 30 - 90) }))
const ECLIPTIC_TICKS = ellipseTicks(284, 118, 48, 9)
const TILT = 23.44

export function ArmillaryFrame() {
  return (
    <>
      <circle r="300" className="art-bold" />
      <circle r="284" className="art-line" />
      <Segments items={MERIDIAN_TICKS} />
      <g className="art-labels">
        {DEGREE_LABELS.map(({ deg, at }) => (
          <text key={deg} x={at[0]} y={at[1]} textAnchor="middle" dominantBaseline="middle">
            {deg}
          </text>
        ))}
      </g>
      <g transform={`rotate(${-TILT})`}>
        <line x1="0" y1="-372" x2="0" y2="372" className="art-line" />
        <circle cy="-372" r="7" className="art-fill-bg art-line" />
        <circle cy="372" r="7" className="art-fill-bg art-line" />
        <circle cy="-300" r="4" className="art-fill-accent" />
      </g>
    </>
  )
}

export function ArmillaryRings() {
  return (
    <>
      <ellipse rx="300" ry="62" className="art-line" />
      <ellipse rx="288" ry="52" className="art-hair" />
      <g transform={`rotate(${-TILT})`}>
        <ellipse rx="284" ry="96" className="art-line" />
        <ellipse rx="284" ry="84" className="art-hair" />
      </g>
      <g transform={`rotate(${TILT})`}>
        <ellipse rx="284" ry="118" className="art-bold" />
        <ellipse rx="284" ry="104" className="art-hair" />
        <Segments items={ECLIPTIC_TICKS} />
      </g>
      <ellipse rx="96" ry="284" className="art-line" />
      <ellipse rx="196" ry="284" className="art-hair" />
    </>
  )
}

export function Globe() {
  return (
    <>
      <circle r="54" className="art-fill-bg" />
      <circle r="54" fill="url(#dv-crosshatch)" className="art-line" />
      <ellipse rx="22" ry="54" className="art-hair" />
      <ellipse rx="54" ry="16" className="art-hair" />
    </>
  )
}

const ARCH_CX = 250
const ARCH_SPRING = 700
const VOUSSOIRS = voussoirs(ARCH_CX, ARCH_SPRING, 132, 186, 15)
const FLUTES = [0, 1, 2, 3, 4, 5].map((i) => 10 + i * 9)

function Column({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="0" y="712" width="62" height="262" fill="url(#dv-hatch)" className="art-line" />
      {FLUTES.map((f) => (
        <line key={f} x1={f} y1="716" x2={f} y2="970" className="art-hair" />
      ))}
      <rect x="-10" y="690" width="82" height="22" className="art-fill-bg art-line" />
      <rect x="-14" y="682" width="90" height="8" className="art-fill-bg art-line" />
      <rect x="-12" y="974" width="86" height="12" className="art-fill-bg art-line" />
    </g>
  )
}

export function Arch() {
  const outer = `M ${ARCH_CX - 186} ${ARCH_SPRING} A 186 186 0 0 1 ${ARCH_CX + 186} ${ARCH_SPRING}`
  const inner = `L ${ARCH_CX + 132} ${ARCH_SPRING} A 132 132 0 0 0 ${ARCH_CX - 132} ${ARCH_SPRING} Z`
  return (
    <>
      <path d={`${outer} ${inner}`} fill="url(#dv-hatch-dense)" className="art-bold" />
      <Segments items={VOUSSOIRS} />
      <path d={`M ${ARCH_CX - 14} ${ARCH_SPRING - 186} l 14 -22 l 14 22 z`} className="art-fill-bg art-line" />
      <Column x={ARCH_CX - 186} />
      <Column x={ARCH_CX + 124} />
      <line x1="-40" y1="986" x2="620" y2="986" className="art-bold" />
      <line x1="-40" y1="996" x2="660" y2="996" className="art-line" />
      <path d="M 486 920 L 520 880 L 548 906 L 590 860" className="art-hair art-dash" />
    </>
  )
}
