import { arcPath, ellipseTicks, icosahedronEdges, polar, radialSegments, voussoirs, type Segment } from './geometry.ts'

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
      <filter id="dv-duotone" colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0.33 0.33 0.33 0 0  0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues="0.07 0.85 0.95" />
          <feFuncG type="table" tableValues="0.08 0.35 0.93" />
          <feFuncB type="table" tableValues="0.11 0.32 0.9" />
        </feComponentTransfer>
      </filter>
      <clipPath id="dv-portrait-clip">
        <polygon points="0,40 300,0 300,400 0,440" />
      </clipPath>
      <clipPath id="dv-blueprint-clip">
        <polygon points="0,30 380,0 380,330 0,360" />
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

const PILGRIM =
  'M 14 0 C 25 0 32 8 32 19 C 32 25 30 29 28 32 L 31 37 L 27 39 C 28 43 26 47 23 49 C 31 56 37 68 39 84 C 41 102 45 126 52 150 L 2 150 C 4 126 2 100 0 80 C -2 63 -9 51 -18 45 C -11 40 -4 38 0 36 C -2 27 1 5 14 0 Z'

export function Pilgrim() {
  return (
    <g transform="translate(322 836) scale(-1 1)">
      <path d={PILGRIM} className="art-fill-bg art-line" />
      <path d={PILGRIM} fill="url(#dv-hatch-dense)" opacity="0.55" />
      <line x1="40" y1="96" x2="78" y2="44" className="art-line" />
      <circle cx="80" cy="41" r="3" className="art-fill-accent" />
    </g>
  )
}

const ICOSAHEDRON = icosahedronEdges(118, 28, 18)

export function GlyphAbout({ showImage }: { showImage: boolean }) {
  return (
    <g transform="translate(650 500)">
      <rect width="300" height="440" fill="url(#dv-hatch)" clipPath="url(#dv-portrait-clip)" className="art-faint" />
      {showImage && (
        <image
          href="/assets/images/jadpfp.jpg"
          width="300"
          height="440"
          preserveAspectRatio="xMidYMid slice"
          clipPath="url(#dv-portrait-clip)"
          filter="url(#dv-duotone)"
        />
      )}
      <polygon points="0,40 300,0 300,400 0,440" className="art-line" />
      <line x1="-14" y1="46" x2="-14" y2="446" className="art-accent-stroke" />
    </g>
  )
}

export function GlyphProjects() {
  return (
    <g transform="translate(600 600)">
      <rect width="380" height="360" fill="url(#dv-grid)" clipPath="url(#dv-blueprint-clip)" />
      <polygon points="0,30 380,0 380,330 0,360" className="art-line" />
      <g transform="translate(200 190)">
        <Segments items={ICOSAHEDRON} />
        <circle r="118" className="art-hair art-dash" />
      </g>
      <g className="art-dimension">
        <line x1="82" y1="336" x2="318" y2="318" />
        <line x1="82" y1="326" x2="82" y2="346" />
        <line x1="318" y1="308" x2="318" y2="328" />
      </g>
      <text x="170" y="316" className="art-caption">
        R = 118 · φ = 1.618
      </text>
    </g>
  )
}

const EQUATIONS: readonly { x: number; y: number; size: number; text: string; margin?: boolean }[] = [
  { x: 140, y: 380, size: 44, text: 'div u = 0', margin: true },
  { x: 140, y: 440, size: 30, text: '‖u‖ = Σ 2ʲˢ ‖Δⱼ u‖', margin: true },
  { x: 610, y: 820, size: 34, text: 'i∂ψ + Δψ + |ψ|²ψ = 0' },
  { x: 650, y: 890, size: 26, text: 'd dom n  ⇔  d ∈ Dom(n)' },
]

export function GlyphResearch() {
  return (
    <g>
      {EQUATIONS.map((eq) => (
        <text key={eq.text} x={eq.x} y={eq.y} fontSize={eq.size} className={eq.margin ? 'art-equation art-margin' : 'art-equation'}>
          {eq.text}
        </text>
      ))}
      <g transform="translate(850 680)">
        <circle r="70" className="art-hair" />
        <g transform="translate(49 49)">
          <circle r="38" className="art-hair" />
          <circle cx="27" cy="-27" r="18" className="art-hair" />
          <line x1="0" y1="0" x2="27" y2="-27" className="art-line" />
        </g>
        <line x1="0" y1="0" x2="49" y2="49" className="art-line" />
        <circle cx="76" cy="22" r="3.5" className="art-fill-accent" />
      </g>
    </g>
  )
}

const SCRIPT_LINES = Array.from({ length: 9 }, (_, i) => ({
  y: 46 + i * 30,
  strokes: Array.from({ length: 5 + ((i * 7) % 4) }, (_, j) => ({ x: j * 34 + ((i * 13 + j * 5) % 11), w: 16 + ((i * 3 + j * 11) % 18) })),
}))

const SCRIPT_RULES = SCRIPT_LINES.map((l) => `M0 ${l.y + 6}H200`).join('')
const SCRIPT_STROKES = SCRIPT_LINES.flatMap((l) => l.strokes.map((st) => `M${st.x} ${l.y}h${st.w}`)).join('')

export function GlyphWriting() {
  return (
    <g transform="translate(600 610)">
      <rect width="168" height="168" className="art-fill-bg art-bold" />
      <rect x="8" y="8" width="152" height="152" fill="url(#dv-hatch)" className="art-line" />
      <text x="84" y="138" textAnchor="middle" className="art-initial">
        N
      </text>
      {[0, 168].flatMap((x) => [0, 168].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="6" className="art-fill-accent" />))}
      <g transform="translate(196 0)">
        <path d={SCRIPT_RULES} className="art-faint-line" />
        <path d={SCRIPT_STROKES} className="art-script" />
      </g>
      <text x="0" y="230" className="art-verse">
        Incipit Comedia Dantis Alagherii
      </text>
      <path d="M 0 262 C 120 240 260 300 380 250" className="art-accent-stroke" />
    </g>
  )
}

export function GlyphContact() {
  return (
    <g transform="translate(780 800)">
      <path d={arcPath(150, 20, 340)} className="art-bold" />
      <path d={arcPath(118, 40, 320)} className="art-hair art-dash" />
      <line x1={polar(150, 340)[0]} y1={polar(150, 340)[1]} x2="320" y2="-120" className="art-line" />
      <circle cx={polar(150, 20)[0]} cy={polar(150, 20)[1]} r="6" className="art-fill-accent" />
    </g>
  )
}
