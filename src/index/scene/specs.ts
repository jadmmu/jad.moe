import type { Section } from '../../app/routes.ts'
import { ARTWORKS, artworkCredit, type ArtworkId, type ArtworkVariant } from '../../content/artworks.ts'
import type { FigureId } from './Figures.tsx'

export type Reveal = 'light' | 'draw'

export interface SceneSpec {
  id: string
  art: ArtworkId
  variant: ArtworkVariant
  focus: string
  focusMobile: string
  scale: number
  tone: string
  mask: string
  maskMobile: string
  reveal: Reveal
  ink?: string
  origin?: string
  figure?: FigureId
}

export type SceneKey = 'home' | Extract<Section, 'about' | 'projects' | 'research' | 'writing' | 'contact'>

const fade = (direction: string, from: number, to = from + 30) => `linear-gradient(${direction}, transparent ${from}%, #000 ${to}%)`
const edges = (...layers: string[]) => layers.join(', ')

export const HOME_SCENE: Record<SceneKey, SceneSpec> = {
  home: {
    id: 'home-zurbaran',
    art: 'zurbaran',
    variant: 'color',
    focus: '50% 20%',
    focusMobile: '62% 12%',
    scale: 1,
    tone: 'contrast(1.04)',
    mask: edges(fade('to right', 0, 30), fade('to top', 0, 30)),
    maskMobile: edges(fade('to top', 0, 34), fade('to bottom', 0, 12)),
    reveal: 'light',
  },
  about: {
    id: 'home-ribera',
    art: 'ribera',
    variant: 'color',
    focus: '46% 22%',
    focusMobile: '46% 16%',
    scale: 1.04,
    tone: 'none',
    mask: edges(fade('to right', 2, 36), fade('to top', 0, 22)),
    maskMobile: edges(fade('to top', 0, 36), fade('to bottom', 0, 12)),
    reveal: 'light',
  },
  projects: {
    id: 'home-forge',
    art: 'forge',
    variant: 'color',
    focus: '24% 34%',
    focusMobile: '22% 30%',
    scale: 1.06,
    tone: 'contrast(1.05)',
    mask: edges(fade('to right', 0, 42), fade('to top', 0, 24)),
    maskMobile: edges(fade('to top', 0, 38), fade('to bottom', 0, 14)),
    reveal: 'light',
    figure: 'airfoil',
  },
  research: {
    id: 'home-water',
    art: 'water',
    variant: 'ink',
    focus: '62% 46%',
    focusMobile: '70% 40%',
    scale: 1,
    tone: 'none',
    mask: edges(fade('to right', 4, 30), fade('to top', 0, 30)),
    maskMobile: fade('to top', 0, 30),
    reveal: 'draw',
    ink: 'var(--ch-lit)',
    figure: 'vortex',
  },
  writing: {
    id: 'home-jerome',
    art: 'jerome',
    variant: 'color',
    focus: '58% 48%',
    focusMobile: '74% 40%',
    scale: 1.04,
    tone: 'brightness(0.96) contrast(1.1)',
    mask: edges(fade('to right', 6, 36), fade('to top', 0, 24), fade('to bottom', 0, 14)),
    maskMobile: edges(fade('to top', 0, 34), fade('to bottom', 0, 12)),
    reveal: 'light',
    origin: '18% 14%',
  },
  contact: {
    id: 'home-zurbaran-hands',
    art: 'zurbaran',
    variant: 'color',
    focus: '60% 64%',
    focusMobile: '60% 64%',
    scale: 1.3,
    tone: 'contrast(1.04)',
    mask: edges(fade('to right', 0, 34), fade('to top', 0, 20)),
    maskMobile: edges(fade('to top', 0, 34), fade('to bottom', 0, 12)),
    reveal: 'light',
  },
}

export const CHAPTER_PLATES = {
  about: {
    id: 'about-ribera',
    art: 'ribera',
    variant: 'color',
    focus: '46% 20%',
    focusMobile: '46% 14%',
    scale: 1,
    tone: 'none',
    mask: edges(fade('to right', 0, 40), fade('to top', 0, 26)),
    maskMobile: edges(fade('to top', 0, 40), fade('to right', 0, 16)),
    reveal: 'light',
  },
  projects: {
    id: 'projects-forge',
    art: 'forge',
    variant: 'color',
    focus: '30% 38%',
    focusMobile: '24% 34%',
    scale: 1.02,
    tone: 'contrast(1.05)',
    mask: edges(fade('to right', 0, 46), fade('to top', 0, 48), fade('to bottom', 0, 22)),
    maskMobile: edges(fade('to top', 0, 52), fade('to bottom', 0, 16)),
    reveal: 'light',
  },
  research: {
    id: 'research-water',
    art: 'water',
    variant: 'ink',
    focus: '64% 40%',
    focusMobile: '72% 40%',
    scale: 1,
    tone: 'none',
    mask: edges(fade('to right', 0, 34), fade('to top', 0, 30), fade('to bottom', 0, 14)),
    maskMobile: edges(fade('to top', 0, 44), fade('to bottom', 0, 14)),
    reveal: 'draw',
    ink: 'var(--ch-ochre)',
  },
  writing: {
    id: 'writing-jerome',
    art: 'jerome',
    variant: 'color',
    focus: '50% 44%',
    focusMobile: '70% 42%',
    scale: 1.02,
    tone: 'brightness(0.96) contrast(1.1)',
    mask: edges(fade('to top', 0, 46), fade('to right', 0, 18), fade('to top right', 0, 42), fade('to bottom', 0, 22)),
    maskMobile: edges(fade('to top', 0, 58), fade('to top right', 0, 36), fade('to bottom', 16, 54)),
    reveal: 'light',
    origin: '18% 14%',
  },
  contact: {
    id: 'contact-hands',
    art: 'zurbaran',
    variant: 'color',
    focus: '62% 66%',
    focusMobile: '62% 66%',
    scale: 1.45,
    tone: 'contrast(1.04)',
    mask: edges(fade('to right', 0, 44), fade('to top', 0, 30), fade('to bottom', 0, 12)),
    maskMobile: edges(fade('to top', 0, 44), fade('to bottom', 0, 12)),
    reveal: 'light',
  },
} satisfies Record<string, SceneSpec>

export type ChapterPlate = keyof typeof CHAPTER_PLATES

export const creditOf = (spec: SceneSpec) => artworkCredit(ARTWORKS[spec.art])
