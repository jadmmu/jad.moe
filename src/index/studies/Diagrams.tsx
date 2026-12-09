import { naca4, spiral } from '../composition/geometry.ts'

const WING = naca4('2412', 380, 6)
const STREAMS = [-70, -44, -22, 26, 50, 76].map((k) => {
  const pts: string[] = []
  for (let x = 0; x <= 500; x += 20) {
    const u = (x - 60) / 380
    const bump = u > -0.1 && u < 1.15 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (u + 0.1) / 1.25))) * (k < 0 ? -22 : 10) * Math.exp(-Math.abs(k) / 60) : 0
    const down = u > 0.6 ? (u - 0.6) * 22 : 0
    pts.push(`${x ? 'L' : 'M'}${x} ${Math.round((100 + k + bump + down) * 10) / 10}`)
  }
  return pts.join('')
})

export function AirfoilDiagram({ label = true }: { label?: boolean }) {
  return (
    <svg viewBox="0 0 520 220" className="st-diagram" focusable="false" aria-hidden="true">
      {STREAMS.map((d, i) => (
        <path key={i} data-draw d={d} className="st-hair" />
      ))}
      <g transform="translate(60 100)">
        <path data-draw d={WING.surface} className="st-line st-fill" />
        <path data-draw d={WING.camber} className="st-hair st-dash" />
        <path data-draw d={WING.chord} className="st-hair" />
      </g>
      {label && (
        <text x="0" y="214" className="st-label">
          NACA 2412 · AoA 6° · streamlines schematic, not computed
        </text>
      )}
    </svg>
  )
}

const V = { cx: 40, cy: 80, a: 96 }
const VORTICES = Array.from({ length: 6 }, (_, i) => {
  const up = i % 2 === 0
  return spiral(V.cx + 80 + i * (V.a / 2), V.cy + (up ? -1 : 1) * 0.281 * V.a, 2.1, 17, up)
})

export function VortexDiagram({ label = true }: { label?: boolean }) {
  return (
    <svg viewBox="0 0 520 170" className="st-diagram" focusable="false" aria-hidden="true">
      <circle data-draw cx={V.cx} cy={V.cy} r="20" className="st-line" />
      <path d={`M0 ${V.cy}H520`} className="st-hair st-dash" />
      {VORTICES.map((d, i) => (
        <path key={i} data-draw d={d} className="st-line" />
      ))}
      {label && (
        <text x="0" y="164" className="st-label">
          Kármán vortex street · h/a ≈ 0.28 · schematic, not simulated
        </text>
      )}
    </svg>
  )
}

const PHI = (1 + Math.sqrt(5)) / 2

const GOLDEN = (() => {
  const squares: { x: number; y: number; s: number; arc: string }[] = []
  let x = 0
  let y = 0
  let w = 1000
  let h = 1000 / PHI
  for (let i = 0; i < 8; i++) {
    const s = Math.min(w, h)
    const dir = i % 4
    let sq: { x: number; y: number }
    let arc: string
    if (dir === 0) {
      sq = { x, y }
      arc = `M${x} ${y + s}A${s} ${s} 0 0 1 ${x + s} ${y}`
      x += s
      w -= s
    } else if (dir === 1) {
      sq = { x: x + w - s, y }
      arc = `M${x + w - s} ${y}A${s} ${s} 0 0 1 ${x + w} ${y + s}`
      y += s
      h -= s
    } else if (dir === 2) {
      sq = { x: x + w - s, y: y + h - s }
      arc = `M${x + w} ${y + h - s}A${s} ${s} 0 0 1 ${x + w - s} ${y + h}`
      w -= s
    } else {
      sq = { x, y: y + h - s }
      arc = `M${x + s} ${y + h}A${s} ${s} 0 0 1 ${x} ${y + h - s}`
      h -= s
    }
    squares.push({ ...sq, s, arc })
  }
  return squares
})()

export function GoldenConstruction() {
  return (
    <svg viewBox={`-2 -2 1004 ${Math.round(1000 / PHI) + 4}`} className="st-diagram" focusable="false" aria-hidden="true" preserveAspectRatio="xMidYMid meet">
      <rect x="0" y="0" width="1000" height={1000 / PHI} className="st-hair" />
      {GOLDEN.map((q, i) => (
        <g key={i}>
          <rect data-draw x={q.x} y={q.y} width={q.s} height={q.s} className="st-hair" />
          <path data-draw d={q.arc} className="st-line" />
        </g>
      ))}
    </svg>
  )
}
