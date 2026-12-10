import type { Destination, Section } from '../../app/routes.ts'
import { ARTWORKS, artworkCredit } from '../../content/artworks.ts'
import type { OverlayKey } from './engineering.tsx'
import { PLATES, type PlateId } from './plates.ts'

export type CompositionKey = 'home' | 'home-atelier' | Exclude<Section, 'home'> | 'post' | 'not-found'

export interface Placement {
  x: number
  y: number
  rotation: number
  scale: number
}

export interface CompositionConfig {
  plate: PlateId
  overlay: OverlayKey | null
  numeral: string
  word: string
  domain: string | null
  sphere: Placement & { opacity: number }
  ringTwist: number
  rays: { x: number; y: number; opacity: number; rotation: number }
  arch: { x: number; opacity: number }
  slab: number
}

const base: CompositionConfig = {
  plate: 'forge',
  overlay: 'ruler',
  numeral: '00',
  word: 'Ingenium',
  domain: null,
  sphere: { x: 300, y: 170, rotation: 0, scale: 0.34, opacity: 0.55 },
  ringTwist: 0,
  rays: { x: 575, y: 243, opacity: 0.5, rotation: 0 },
  arch: { x: 0, opacity: 0 },
  slab: 0,
}

type Overrides = Partial<Omit<CompositionConfig, 'sphere' | 'rays'>> & {
  sphere?: Partial<CompositionConfig['sphere']>
  rays?: Partial<CompositionConfig['rays']>
}

const variant = (o: Overrides): CompositionConfig => ({
  ...base,
  ...o,
  sphere: { ...base.sphere, opacity: 0, ...o.sphere },
  rays: { ...base.rays, opacity: 0, ...o.rays },
})

const RESEARCH = variant({
  plate: 'water',
  overlay: 'vortex',
  numeral: '03',
  word: 'Research',
  domain: 'III · Scientia',
  sphere: { x: 230, y: 250, rotation: 72, scale: 0.36, opacity: 0.85 },
  ringTwist: 118,
  slab: 6,
})

const WRITING = variant({
  plate: 'athens',
  overlay: 'perspective',
  numeral: '04',
  word: 'Writings',
  domain: 'I · Philosophia',
  slab: -14,
})

export const COMPOSITIONS: Record<CompositionKey, CompositionConfig> = {
  home: base,
  'home-atelier': variant({ plate: 'atlanticus-paper', overlay: 'assembly', slab: -6 }),
  about: variant({ plate: 'ribera', overlay: 'compass', numeral: '01', word: 'About', domain: 'I · Philosophia', slab: 14 }),
  projects: variant({ plate: 'birds', overlay: 'airfoil', numeral: '02', word: 'Projects', domain: 'II · Mechanica', slab: -8 }),
  research: RESEARCH,
  writing: WRITING,
  contact: variant({ plate: 'zurbaran', overlay: 'ring', numeral: '05', word: 'Contact', arch: { x: 0, opacity: 1 }, slab: 22 }),
  interests: { ...RESEARCH, numeral: '03·b', word: 'Studia', sphere: { ...RESEARCH.sphere, scale: 0.5, x: 260, y: 300 } },
  reports: variant({ plate: 'atlanticus', overlay: 'assembly', numeral: '02·b', word: 'Reports', domain: 'II · Mechanica', slab: -4 }),
  post: WRITING,
  'not-found': variant({ plate: 'botticelli', overlay: null, numeral: '∅', word: 'Lost', slab: 10 }),
}

export const captionFor = (config: CompositionConfig) => artworkCredit(ARTWORKS[PLATES[config.plate].art])

export function compositionKeyFor(dest: Destination): CompositionKey {
  switch (dest.kind) {
    case 'section':
      return dest.section
    case 'post':
      return 'post'
    case 'project':
      return 'projects'
    case 'not-found':
      return 'not-found'
    case 'pilgrimage':
      return 'home'
  }
}

export const STAGE = { cx: 560, cy: 440, sphereBox: 760, raysBox: 1400 } as const

export type LayerName = 'rays' | 'sphere' | 'rings' | 'arch' | 'slab'

export type LayerVars = Record<string, number>

const round = (n: number) => Math.round(n * 1000) / 1000

export function layerVars(config: CompositionConfig): Record<LayerName, LayerVars> {
  const sdx = config.sphere.x - STAGE.cx
  const sdy = config.sphere.y - STAGE.cy
  const rdx = config.rays.x - STAGE.cx
  const rdy = config.rays.y - STAGE.cy
  return {
    rays: {
      '--tx': round((rdx / STAGE.raysBox) * 100),
      '--ty': round((rdy / STAGE.raysBox) * 100),
      '--rot': config.rays.rotation,
      opacity: config.rays.opacity,
    },
    sphere: {
      '--tx': round((sdx / STAGE.sphereBox) * 100),
      '--ty': round((sdy / STAGE.sphereBox) * 100),
      '--rot': config.sphere.rotation,
      '--s': config.sphere.scale,
      opacity: config.sphere.opacity,
    },
    rings: { '--rot': config.ringTwist },
    arch: { '--tx': config.arch.x / 10, opacity: config.arch.opacity },
    slab: { '--tx': config.slab },
  }
}
