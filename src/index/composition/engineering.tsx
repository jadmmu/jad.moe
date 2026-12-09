import { AVATARS, type AvatarId } from '../../content/identity.ts'
import { arcPath, naca4, polar, rays, spiral } from './geometry.ts'
import { at, plateBox } from './plates.ts'

export type OverlayKey = 'ruler' | 'compass' | 'airfoil' | 'vortex' | 'perspective' | 'ring' | 'assembly'

const r1 = (n: number) => Math.round(n * 10) / 10

function Label({ x, y, children, anchor = 'start' }: { x: number; y: number; children: string; anchor?: 'start' | 'middle' | 'end' }) {
  return (
    <text x={x} y={y} textAnchor={anchor} className="art-eng-label">
      {children}
    </text>
  )
}

const FORGE = plateBox('forge')
const RULER = (() => {
  const top: [number, number] = [FORGE.x + 0.12 * FORGE.w - 22, FORGE.y]
  const bottom: [number, number] = [FORGE.x - 22, FORGE.y + FORGE.h]
  const n = 32
  const ticks = Array.from({ length: n + 1 }, (_, i) => {
    const f = i / n
    const x = top[0] + (bottom[0] - top[0]) * f
    const y = top[1] + (bottom[1] - top[1]) * f
    const len = i % 8 === 0 ? 14 : i % 4 === 0 ? 9 : 5
    return `M${r1(x)} ${r1(y)}h${-len}`
  }).join('')
  return { spine: `M${r1(top[0])} ${r1(top[1])}L${r1(bottom[0])} ${r1(bottom[1])}`, ticks }
})()

export function Ruler() {
  return (
    <g className="art-eng-quiet">
      <path data-draw d={RULER.spine} className="art-eng" />
      <path data-draw d={RULER.ticks} className="art-eng-hair" />
    </g>
  )
}

const RIBERA = plateBox('ribera')
const COMPASS_C = at(RIBERA, 0.4, 0.86)
const PANEL = { x: 740, y: 370, w: 200, h: 290 }

export function CompassAndAvatar({ avatar }: { avatar: AvatarId }) {
  const [cx, cy] = COMPASS_C
  const apex: [number, number] = [cx - 30, cy - 150]
  const [ex, ey] = polar(70, -20)
  const a = AVATARS[avatar]
  const imgH = Math.min(PANEL.h - 50, (PANEL.w - 30) / a.aspect)
  const imgW = imgH * a.aspect
  const panel = `${PANEL.x},${PANEL.y + 28} ${PANEL.x + PANEL.w},${PANEL.y} ${PANEL.x + PANEL.w},${PANEL.y + PANEL.h - 28} ${PANEL.x},${PANEL.y + PANEL.h}`
  return (
    <g>
      <g transform={`translate(${r1(cx)} ${r1(cy)})`}>
        <circle data-draw r="70" className="art-eng" />
        <path data-draw d={arcPath(110, 200, 340)} className="art-eng-hair art-dash" />
        <path data-draw d={`M0 0L${r1(ex)} ${r1(ey)}`} className="art-eng" />
        <circle r="3" className="art-fill-accent" />
      </g>
      <path data-draw d={`M${apex[0]} ${apex[1]}L${r1(cx)} ${r1(cy)}M${apex[0]} ${apex[1]}L${r1(cx + ex)} ${r1(cy + ey)}`} className="art-eng" />
      <polygon points={panel} className="art-fill-paper" />
      <line x1={PANEL.x - 14} y1={PANEL.y + 34} x2={PANEL.x - 14} y2={PANEL.y + PANEL.h + 6} className="art-accent-stroke" />
      <mask id="dv-avatar-mask" maskUnits="userSpaceOnUse" style={{ maskType: 'alpha' }}>
        <image href={a.ink} x={PANEL.x + (PANEL.w - imgW) / 2} y={PANEL.y + 34} width={imgW} height={imgH} />
      </mask>
      <rect x={PANEL.x} y={PANEL.y} width={PANEL.w} height={PANEL.h} mask="url(#dv-avatar-mask)" className="art-fill-ink" data-avatar={avatar} />
      <Label x={PANEL.x} y={PANEL.y + PANEL.h + 26}>{a.artist}</Label>
      <Label x={PANEL.x} y={PANEL.y + PANEL.h + 44}>{`${a.subject} · ${a.date}`}</Label>
    </g>
  )
}

const WING = naca4('2412', 380, 6)
const WING_ORIGIN: [number, number] = [470, 560]
const STREAMLINES = [-96, -64, -38, -16, 22, 48, 80].map((k) => {
  const pts: string[] = []
  for (let x = 0; x <= 560; x += 14) {
    const u = (x - 60) / 380
    const inside = u > -0.1 && u < 1.15
    const bump = inside ? Math.sin(Math.PI * Math.min(1, Math.max(0, (u + 0.1) / 1.25))) * (k < 0 ? -30 : 14) * Math.exp(-Math.abs(k) / 70) : 0
    const downwash = u > 0.6 ? (u - 0.6) * 26 : 0
    pts.push(`${x === 0 ? 'M' : 'L'}${r1(WING_ORIGIN[0] - 60 + x)} ${r1(WING_ORIGIN[1] + k + bump + downwash)}`)
  }
  return pts.join('')
})

export function AirfoilStudy() {
  const [ox, oy] = WING_ORIGIN
  return (
    <g>
      <g className="art-eng-quiet">
        {STREAMLINES.map((d, i) => (
          <path key={i} data-draw d={d} className="art-eng-hair" />
        ))}
      </g>
      <g transform={`translate(${ox} ${oy})`}>
        <path data-draw d={WING.surface} className="art-eng art-eng-fill" />
        <path data-draw d={WING.camber} className="art-eng-hair art-dash" />
        <path data-draw d={WING.chord} className="art-eng-hair" />
        <path d="M-40 0H420" className="art-eng-hair art-dash" />
        <path data-draw d={arcPath(330, 0, 6)} className="art-eng" />
      </g>
      <Label x={ox + 450} y={oy + 120} anchor="end">
        NACA 2412 · AoA = 6° · chord and camber line
      </Label>
      <Label x={ox + 450} y={oy + 138} anchor="end">
        Streamlines schematic · not computed
      </Label>
    </g>
  )
}

const VORTEX = { cx: 430, cy: 690, r: 22, a: 110 }
const VORTICES = Array.from({ length: 5 }, (_, i) => {
  const h = 0.281 * VORTEX.a
  const upper = i % 2 === 0
  const x = VORTEX.cx + 90 + i * (VORTEX.a / 2)
  return spiral(x, VORTEX.cy + (upper ? -h : h), 2.2, 20, upper)
})

export function VortexStreet() {
  const { cx, cy, r } = VORTEX
  return (
    <g>
      <circle data-draw cx={cx} cy={cy} r={r} className="art-eng" />
      <path d={`M${cx - 60} ${cy}H${cx + 520}`} className="art-eng-hair art-dash" />
      <path
        data-draw
        d={`M${cx} ${cy - r}C${cx + 60} ${cy - r - 4} ${cx + 120} ${cy - 50} ${cx + 200} ${cy - 30}S${cx + 360} ${cy - 46} ${cx + 520} ${cy - 34}`}
        className="art-eng-hair"
      />
      <path
        data-draw
        d={`M${cx} ${cy + r}C${cx + 60} ${cy + r + 4} ${cx + 140} ${cy + 46} ${cx + 230} ${cy + 30}S${cx + 380} ${cy + 46} ${cx + 520} ${cy + 34}`}
        className="art-eng-hair"
      />
      {VORTICES.map((d, i) => (
        <path key={i} data-draw d={d} className="art-eng" />
      ))}
      <Label x={cx - 60} y={cy + 92}>Kármán vortex street · h/a ≈ 0.28 · schematic, not simulated</Label>
    </g>
  )
}

const ATHENS = plateBox('athens')
const VP = at(ATHENS, 0.523, 0.59)
const ORTHOGONALS = rays(VP, [
  ...[0, 0.12, 0.24, 0.36, 0.64, 0.76, 0.88, 1].map((f) => at(ATHENS, f, 1.06)),
  at(ATHENS, -0.04, 0.78),
  at(ATHENS, 1.04, 0.78),
  at(ATHENS, -0.04, 0.3),
  at(ATHENS, 1.04, 0.3),
])

export function Perspective() {
  return (
    <g>
      <path data-draw d={ORTHOGONALS} className="art-eng-hair" />
      <path data-draw d={`M${ATHENS.x - 30} ${r1(VP[1])}H${ATHENS.x + ATHENS.w + 30}`} className="art-eng art-dash" />
      <circle cx={r1(VP[0])} cy={r1(VP[1])} r="5" className="art-fill-accent" />
      <Label x={ATHENS.x - 30} y={r1(VP[1]) - 10}>Horizon · vanishing point</Label>
    </g>
  )
}

export function OpenRing() {
  const [ex, ey] = polar(92, 340)
  const [sx, sy] = polar(92, 20)
  return (
    <g transform="translate(870 300)">
      <path data-draw d={arcPath(92, 20, 340)} className="art-bold" />
      <path data-draw d={arcPath(70, 40, 320)} className="art-hair art-dash" />
      <path data-draw d={`M${r1(ex)} ${r1(ey)}L130 -120`} className="art-line" />
      <circle cx={r1(sx)} cy={r1(sy)} r="5" className="art-fill-accent" />
    </g>
  )
}

const AXIS_Y = 690
const PARTS: readonly { x: number; draw: string; n: number }[] = [
  { x: 440, n: 1, draw: `M440 ${AXIS_Y - 6}h120v12h-120z` },
  { x: 610, n: 2, draw: `M610 ${AXIS_Y - 34}h22v68h-22zM616 ${AXIS_Y - 22}h10v44h-10z` },
  {
    x: 700,
    n: 3,
    draw:
      Array.from({ length: 24 }, (_, i) => {
        const a1 = (i / 24) * 360
        const [x1, y1] = polar(i % 2 ? 50 : 58, a1)
        return `${i ? 'L' : 'M'}${r1(700 + x1 * 0.38)} ${r1(AXIS_Y + y1)}`
      }).join('') + 'Z',
  },
  { x: 800, n: 4, draw: `M780 ${AXIS_Y - 40}h16v80h-16zM796 ${AXIS_Y - 14}h34v28h-34z` },
  {
    x: 900,
    n: 5,
    draw:
      Array.from({ length: 6 }, (_, i) => {
        const [x1, y1] = polar(24, i * 60 + 30)
        return `${i ? 'L' : 'M'}${r1(900 + x1 * 0.42)} ${r1(AXIS_Y + y1)}`
      }).join('') + 'Z',
  },
]

export function ExplodedAssembly() {
  return (
    <g>
      <path d={`M410 ${AXIS_Y}H960`} className="art-eng-hair art-dash" />
      {PARTS.map((p) => (
        <g key={p.n}>
          <path data-draw d={p.draw} className="art-eng art-eng-fill" />
          <path data-draw d={`M${p.x + 6} ${AXIS_Y - 60}l18 -34`} className="art-eng-hair" />
          <circle cx={p.x + 30} cy={AXIS_Y - 106} r="11" className="art-eng-hair" />
          <text x={p.x + 30} y={AXIS_Y - 102} textAnchor="middle" className="art-eng-label">
            {String(p.n)}
          </text>
        </g>
      ))}
      <Label x={410} y={AXIS_Y + 80}>Exploded assembly · shaft, bearing, gear, hub, nut · schematic</Label>
    </g>
  )
}
