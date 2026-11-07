import type { Destination, Section } from '../../app/routes.ts'

export type GlyphKey = 'about' | 'projects' | 'research' | 'writing' | 'contact'

export type CompositionKey = 'home' | Exclude<Section, 'home'> | 'post' | 'not-found'

export interface Placement {
  x: number
  y: number
  rotation: number
  scale: number
}

export interface CompositionConfig {
  glyph: GlyphKey | null
  numeral: string
  word: string
  caption: string
  sphere: Placement
  ringTwist: number
  rays: { opacity: number; rotation: number }
  arch: { x: number; opacity: number }
  slab: number
}

const base: CompositionConfig = {
  glyph: null,
  numeral: '00',
  word: 'Divina',
  caption: 'Fig. 0 — Sphaera mundi',
  sphere: { x: 560, y: 440, rotation: 0, scale: 1 },
  ringTwist: 0,
  rays: { opacity: 0.55, rotation: 0 },
  arch: { x: 0, opacity: 1 },
  slab: 0,
}

const variant = (overrides: Partial<CompositionConfig> & { sphere?: Partial<Placement> }): CompositionConfig => ({
  ...base,
  ...overrides,
  sphere: { ...base.sphere, ...overrides.sphere },
})

export const COMPOSITIONS: Record<CompositionKey, CompositionConfig> = {
  home: base,
  about: variant({
    glyph: 'about',
    numeral: '01',
    word: 'About',
    caption: 'Fig. I — Auctor',
    sphere: { x: 470, y: 380, rotation: -24, scale: 0.78 },
    ringTwist: -38,
    rays: { opacity: 0.3, rotation: -6 },
    arch: { x: -90, opacity: 0.45 },
    slab: 14,
  }),
  projects: variant({
    glyph: 'projects',
    numeral: '02',
    word: 'Projects',
    caption: 'Fig. II — Fabrica',
    sphere: { x: 520, y: 420, rotation: 36, scale: 1.06 },
    ringTwist: 62,
    rays: { opacity: 0.4, rotation: 4 },
    arch: { x: -40, opacity: 0.7 },
    slab: -8,
  }),
  research: variant({
    glyph: 'research',
    numeral: '03',
    word: 'Research',
    caption: 'Fig. III — Ratio',
    sphere: { x: 560, y: 430, rotation: 72, scale: 1.2 },
    ringTwist: 118,
    rays: { opacity: 0.75, rotation: 9 },
    arch: { x: -160, opacity: 0.3 },
    slab: 6,
  }),
  writing: variant({
    glyph: 'writing',
    numeral: '04',
    word: 'Writings',
    caption: 'Fig. IV — Litterae',
    sphere: { x: 600, y: 360, rotation: -48, scale: 0.86 },
    ringTwist: -84,
    rays: { opacity: 0.45, rotation: -12 },
    arch: { x: 30, opacity: 0.35 },
    slab: -14,
  }),
  contact: variant({
    glyph: 'contact',
    numeral: '05',
    word: 'Contact',
    caption: 'Fig. V — Epistola',
    sphere: { x: 660, y: 330, rotation: 90, scale: 0.62 },
    ringTwist: 150,
    rays: { opacity: 0.22, rotation: 15 },
    arch: { x: -200, opacity: 0.2 },
    slab: 22,
  }),
  interests: variant({
    glyph: 'research',
    numeral: '03·b',
    word: 'Studia',
    caption: 'Fig. III·b — Studia',
    sphere: { x: 540, y: 410, rotation: 54, scale: 1.1 },
    ringTwist: 96,
    rays: { opacity: 0.6, rotation: 6 },
    arch: { x: -120, opacity: 0.35 },
    slab: 4,
  }),
  reports: variant({
    glyph: 'projects',
    numeral: '02·b',
    word: 'Reports',
    caption: 'Fig. II·b — Relatio',
    sphere: { x: 520, y: 440, rotation: 18, scale: 0.96 },
    ringTwist: 30,
    rays: { opacity: 0.35, rotation: 2 },
    arch: { x: -60, opacity: 0.6 },
    slab: -4,
  }),
  post: variant({
    glyph: 'writing',
    numeral: '04',
    word: 'Writings',
    caption: 'Fig. IV — Litterae',
    sphere: { x: 600, y: 360, rotation: -48, scale: 0.86 },
    ringTwist: -84,
    rays: { opacity: 0.4, rotation: -12 },
    arch: { x: 30, opacity: 0.8 },
    slab: -14,
  }),
  'not-found': variant({
    numeral: '∅',
    word: 'Lost',
    caption: 'Fig. ∅ — Selva oscura',
    sphere: { x: 560, y: 470, rotation: 180, scale: 0.9 },
    ringTwist: 200,
    rays: { opacity: 0.15, rotation: 30 },
    arch: { x: 0, opacity: 1 },
  }),
}

export function compositionKeyFor(dest: Destination): CompositionKey {
  switch (dest.kind) {
    case 'section':
      return dest.section
    case 'post':
      return 'post'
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
  const dx = config.sphere.x - STAGE.cx
  const dy = config.sphere.y - STAGE.cy
  return {
    rays: { '--tx': round((dx / STAGE.raysBox) * 100), '--ty': round((dy / STAGE.raysBox) * 100), '--rot': config.rays.rotation, opacity: config.rays.opacity },
    sphere: {
      '--tx': round((dx / STAGE.sphereBox) * 100),
      '--ty': round((dy / STAGE.sphereBox) * 100),
      '--rot': config.sphere.rotation,
      '--s': config.sphere.scale,
    },
    rings: { '--rot': config.ringTwist },
    arch: { '--tx': config.arch.x / 10, opacity: config.arch.opacity },
    slab: { '--tx': config.slab },
  }
}
