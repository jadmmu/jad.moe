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

const PHI = (1 + Math.sqrt(5)) / 2

const ICOSAHEDRON: readonly [number, number, number][] = [
  [-1, PHI, 0],
  [1, PHI, 0],
  [-1, -PHI, 0],
  [1, -PHI, 0],
  [0, -1, PHI],
  [0, 1, PHI],
  [0, -1, -PHI],
  [0, 1, -PHI],
  [PHI, 0, -1],
  [PHI, 0, 1],
  [-PHI, 0, -1],
  [-PHI, 0, 1],
]

export function icosahedronEdges(radius: number, yaw: number, pitch: number): Segment[] {
  const scale = radius / Math.hypot(1, PHI)
  const [cy, sy, cp, sp] = [Math.cos(rad(yaw)), Math.sin(rad(yaw)), Math.cos(rad(pitch)), Math.sin(rad(pitch))]
  const projected = ICOSAHEDRON.map(([x, y, z]) => {
    const x1 = x * cy + z * sy
    const z1 = -x * sy + z * cy
    const y2 = y * cp - z1 * sp
    const z2 = y * sp + z1 * cp
    return { x: x1 * scale, y: y2 * scale, z: z2 }
  })
  const edges: Segment[] = []
  for (let a = 0; a < ICOSAHEDRON.length; a++) {
    for (let b = a + 1; b < ICOSAHEDRON.length; b++) {
      const [pa, pb] = [ICOSAHEDRON[a]!, ICOSAHEDRON[b]!]
      if (Math.abs(Math.hypot(pa[0] - pb[0], pa[1] - pb[1], pa[2] - pb[2]) - 2) > 1e-6) continue
      const [qa, qb] = [projected[a]!, projected[b]!]
      edges.push({ x1: round(qa.x), y1: round(qa.y), x2: round(qb.x), y2: round(qb.y), weight: qa.z + qb.z > 0 ? 1 : 0 })
    }
  }
  return edges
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
