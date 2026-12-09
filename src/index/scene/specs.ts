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

export const WRITING_CANDIDATES = {
  athens: {
    home: {
      id: 'home-athens',
      art: 'athens',
      variant: 'color',
      focus: '50% 54%',
      focusMobile: '52% 62%',
      scale: 1.1,
      tone: 'brightness(0.86) contrast(1.06)',
      mask: 'radial-gradient(68% 78% at 60% 46%, #000 42%, transparent 100%)',
      maskMobile: 'radial-gradient(90% 70% at 50% 46%, #000 40%, transparent 100%)',
      reveal: 'light',
    },
    plate: {
      id: 'writing-athens',
      art: 'athens',
      variant: 'color',
      focus: '50% 30%',
      focusMobile: '50% 34%',
      scale: 1.04,
      tone: 'brightness(0.82) contrast(1.06)',
      mask: edges(fade('to top', 0, 56), fade('to right', 0, 30), fade('to left', 0, 14), fade('to bottom', 0, 26)),
      maskMobile: edges(fade('to top', 0, 60), fade('to bottom', 0, 16)),
      reveal: 'light',
    },
  },
  rembrandt: {
    home: {
      id: 'home-rembrandt',
      art: 'rembrandt',
      variant: 'color',
      focus: '46% 56%',
      focusMobile: '36% 62%',
      scale: 1.06,
      tone: 'saturate(0.6) brightness(0.92) contrast(1.06)',
      mask: edges(fade('to right', 0, 30), fade('to top', 0, 22), fade('to bottom', 0, 12)),
      maskMobile: edges(fade('to top', 0, 34), fade('to bottom', 0, 12)),
      reveal: 'light',
      origin: '28% 46%',
    },
    plate: {
      id: 'writing-rembrandt',
      art: 'rembrandt',
      variant: 'color',
      focus: '50% 64%',
      focusMobile: '36% 62%',
      scale: 1.02,
      tone: 'saturate(0.6) brightness(0.92) contrast(1.06)',
      mask: edges(fade('to top', 0, 46), fade('to right', 0, 22), fade('to bottom', 0, 22)),
      maskMobile: edges(fade('to top', 0, 52), fade('to bottom', 0, 16)),
      reveal: 'light',
      origin: '28% 46%',
    },
  },
  jerome: {
    home: {
      id: 'home-jerome',
      art: 'jerome',
      variant: 'color',
      focus: '58% 48%',
      focusMobile: '74% 40%',
      scale: 1.04,
      tone: 'brightness(0.96) contrast(1.1)',
      mask: edges(fade('to right', 0, 26), fade('to top', 0, 24), fade('to bottom', 0, 14)),
      maskMobile: edges(fade('to top', 0, 34), fade('to bottom', 0, 12)),
      reveal: 'light',
      origin: '18% 14%',
    },
    plate: {
      id: 'writing-jerome',
      art: 'jerome',
      variant: 'color',
      focus: '50% 44%',
      focusMobile: '70% 42%',
      scale: 1.02,
      tone: 'brightness(0.96) contrast(1.1)',
      mask: edges(fade('to top', 0, 46), fade('to right', 0, 18), fade('to top right', 0, 42), fade('to bottom', 0, 22)),
      maskMobile: edges(fade('to top', 0, 52), fade('to top right', 0, 36), fade('to bottom', 0, 16)),
      reveal: 'light',
      origin: '18% 14%',
    },
  },
} satisfies Record<string, { home: SceneSpec; plate: SceneSpec }>

export type WritingArt = keyof typeof WRITING_CANDIDATES

export const WRITING_ART: WritingArt = 'athens'

export const isWritingArt = (value: string | null): value is WritingArt => value !== null && value in WRITING_CANDIDATES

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
  writing: WRITING_CANDIDATES[WRITING_ART].home,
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
  writing: WRITING_CANDIDATES[WRITING_ART].plate,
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
