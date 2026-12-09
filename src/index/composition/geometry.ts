const round = (n: number) => Math.round(n * 10) / 10
const rad = (deg: number) => (deg * Math.PI) / 180

export interface Segment {
  x1: number
  y1: number
  x2: number
  y2: number
  weight: 0 | 1 | 2
}

export function polar(r: number, deg: number): [number, number] {
  return [round(r * Math.cos(rad(deg))), round(r * Math.sin(rad(deg)))]
}

export function radialSegments(count: number, inner: number, outer: (i: number) => number, weight: (i: number) => 0 | 1 | 2 = () => 0): Segment[] {
  return Array.from({ length: count }, (_, i) => {
    const deg = (360 / count) * i
    const [x1, y1] = polar(inner, deg)
    const [x2, y2] = polar(outer(i), deg)
    return { x1, y1, x2, y2, weight: weight(i) }
  })
}

export function ellipseTicks(rx: number, ry: number, count: number, length: number): Segment[] {
  return Array.from({ length: count }, (_, i) => {
    const t = (Math.PI * 2 * i) / count
    const x = rx * Math.cos(t)
    const y = ry * Math.sin(t)
    const nx = x / (rx * rx)
    const ny = y / (ry * ry)
    const n = Math.hypot(nx, ny)
    const k = (i % 3 === 0 ? length * 1.8 : length) / n
    return { x1: round(x), y1: round(y), x2: round(x + nx * k), y2: round(y + ny * k), weight: i % 3 === 0 ? 1 : 0 }
  })
}

export function arcPath(r: number, fromDeg: number, toDeg: number): string {
  const [x1, y1] = polar(r, fromDeg)
  const [x2, y2] = polar(r, toDeg)
  const large = (toDeg - fromDeg + 360) % 360 > 180 ? 1 : 0
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`
}

export function voussoirs(cx: number, springY: number, inner: number, outer: number, count: number): Segment[] {
  return Array.from({ length: count + 1 }, (_, i) => {
    const deg = 180 + (180 / count) * i
    const [ix, iy] = polar(inner, deg)
    const [ox, oy] = polar(outer, deg)
    return { x1: round(cx + ix), y1: round(springY + iy), x2: round(cx + ox), y2: round(springY + oy), weight: 0 }
  })
}

export interface Airfoil {
  surface: string
  camber: string
  chord: string
}

export function naca4(code: string, chord: number, alphaDeg: number, samples = 60): Airfoil {
  const m = Number(code[0]) / 100
  const p = Number(code[1]) / 10
  const t = Number(code.slice(2)) / 100
  const ca = Math.cos(rad(alphaDeg))
  const sa = Math.sin(rad(alphaDeg))
  const place = (x: number, y: number): [number, number] => [round((x * ca - y * sa) * chord), round((x * sa + y * ca) * chord)]
  const upper: [number, number][] = []
  const lower: [number, number][] = []
  const camber: [number, number][] = []
  for (let i = 0; i <= samples; i++) {
    const x = (1 - Math.cos((Math.PI * i) / samples)) / 2
    const yt = 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x ** 2 + 0.2843 * x ** 3 - 0.1036 * x ** 4)
    const yc = x < p ? (m / p ** 2) * (2 * p * x - x * x) : (m / (1 - p) ** 2) * (1 - 2 * p + 2 * p * x - x * x)
    const dyc = x < p ? ((2 * m) / p ** 2) * (p - x) : ((2 * m) / (1 - p) ** 2) * (p - x)
    const th = Math.atan(dyc)
    upper.push(place(x - yt * Math.sin(th), -(yc + yt * Math.cos(th))))
    lower.push(place(x + yt * Math.sin(th), -(yc - yt * Math.cos(th))))
    camber.push(place(x, -yc))
  }
  const line = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')
  const [lx, ly] = place(0, 0)
  const [tx, ty] = place(1, 0)
  return {
    surface: `${line(upper)}${line([...lower].reverse()).replace(/^M/, 'L')}Z`,
    camber: line(camber),
    chord: `M${lx} ${ly}L${tx} ${ty}`,
  }
}

export function spiral(cx: number, cy: number, turns: number, radius: number, clockwise: boolean): string {
  const steps = Math.round(turns * 28)
  const dir = clockwise ? 1 : -1
  return Array.from({ length: steps + 1 }, (_, i) => {
    const f = i / steps
    const a = dir * f * turns * Math.PI * 2
    const r = radius * f
    return `${i ? 'L' : 'M'}${round(cx + r * Math.cos(a))} ${round(cy + r * Math.sin(a))}`
  }).join('')
}

export function rays(from: [number, number], to: readonly [number, number][]): string {
  return to.map(([x, y]) => `M${from[0]} ${from[1]}L${round(x)} ${round(y)}`).join('')
}
