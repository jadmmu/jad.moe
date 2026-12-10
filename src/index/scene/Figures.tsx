import type { ReactNode } from 'react'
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

const V = { cx: 40, cy: 80, a: 96 }
const VORTICES = Array.from({ length: 6 }, (_, i) => {
  const up = i % 2 === 0
  return spiral(V.cx + 80 + i * (V.a / 2), V.cy + (up ? -1 : 1) * 0.281 * V.a, 2.1, 17, up)
})

function Airfoil() {
  return (
    <svg viewBox="0 0 520 200" className="ch-figure__svg" focusable="false" aria-hidden="true">
      {STREAMS.map((d, i) => (
        <path key={i} data-draw d={d} className="ch-hair" />
      ))}
      <g transform="translate(60 100)">
        <path data-draw d={WING.surface} className="ch-line ch-wash" />
        <path data-draw d={WING.camber} className="ch-hair ch-dash" />
        <path data-draw d={WING.chord} className="ch-hair" />
      </g>
    </svg>
  )
}

function Vortex() {
  return (
    <svg viewBox="0 0 520 160" className="ch-figure__svg" focusable="false" aria-hidden="true">
      <circle data-draw cx={V.cx} cy={V.cy} r="20" className="ch-line" />
      <path d={`M0 ${V.cy}H520`} className="ch-hair ch-dash" />
      {VORTICES.map((d, i) => (
        <path key={i} data-draw d={d} className="ch-line" />
      ))}
    </svg>
  )
}

export type FigureId = 'airfoil' | 'vortex'

const FIGURES: Record<FigureId, { drawing: () => ReactNode; caption: string; status: string }> = {
  airfoil: {
    drawing: Airfoil,
    caption: 'NACA 2412 section at 6° incidence, from the four-digit thickness and camber equations.',
    status: 'Streamlines illustrative, not computed.',
  },
  vortex: {
    drawing: Vortex,
    caption: 'Kármán vortex street behind a cylinder, row spacing h/a ≈ 0.281.',
    status: 'Schematic, not simulated.',
  },
}

export function ManuscriptFigure({ id, number, className = '' }: { id: FigureId; number?: string; className?: string }) {
  const { drawing: Drawing, caption, status } = FIGURES[id]
  return (
    <figure className={`ch-figure ${className}`} data-figure={id}>
      <Drawing />
      <figcaption className="ch-figure__caption">
        {number && <span className="ch-figure__number">Fig. {number}</span>} {caption} <span className="ch-figure__status">{status}</span>
      </figcaption>
    </figure>
  )
}
