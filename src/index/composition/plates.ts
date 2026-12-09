import { ARTWORKS, type ArtworkId, type ArtworkVariant } from '../../content/artworks.ts'

export type PlateId = Exclude<ArtworkId, 'rembrandt' | 'jerome'> | 'atlanticus-paper'

export type PlateClip = 'skew' | 'skew-reverse' | 'lunette' | 'arch'

export interface Plate {
  id: PlateId
  art: ArtworkId
  variant: ArtworkVariant
  x: number
  y: number
  w: number
  clip: PlateClip
}

export interface PlateBox {
  x: number
  y: number
  w: number
  h: number
}

export const PLATE_SIZES = '(min-width: 64rem) 46vw, 90vw'

const plate = (id: PlateId, art: ArtworkId, variant: ArtworkVariant, x: number, y: number, w: number, clip: PlateClip): Plate => ({
  id,
  art,
  variant,
  x,
  y,
  w,
  clip,
})

export const PLATES: Record<PlateId, Plate> = {
  forge: plate('forge', 'forge', 'color', 430, 110, 520, 'skew'),
  ribera: plate('ribera', 'ribera', 'color', 470, 110, 400, 'skew-reverse'),
  birds: plate('birds', 'birds', 'ink', 560, 100, 360, 'skew'),
  water: plate('water', 'water', 'ink', 380, 120, 600, 'skew'),
  athens: plate('athens', 'athens', 'color', 380, 120, 600, 'lunette'),
  zurbaran: plate('zurbaran', 'zurbaran', 'color', 480, 330, 300, 'arch'),
  atlanticus: plate('atlanticus', 'atlanticus', 'ink', 360, 110, 620, 'skew'),
  botticelli: plate('botticelli', 'botticelli', 'color', 380, 120, 600, 'skew-reverse'),
  'atlanticus-paper': plate('atlanticus-paper', 'atlanticus', 'paper', 330, 70, 660, 'skew'),
}

export function plateBox(id: PlateId): PlateBox {
  const p = PLATES[id]
  return { x: p.x, y: p.y, w: p.w, h: p.w / ARTWORKS[p.art].aspect }
}

export const at = (box: PlateBox, fx: number, fy: number): [number, number] => [box.x + fx * box.w, box.y + fy * box.h]
