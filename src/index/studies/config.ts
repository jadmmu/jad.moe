import type { ArtworkId, ArtworkVariant } from '../../content/artworks.ts'
import type { Section } from '../../app/routes.ts'

export const STUDY_IDS = ['obsidian', 'prussian', 'ivory', 'chiaroscuro'] as const
export type StudyId = (typeof STUDY_IDS)[number]

export const isStudyId = (value: string | null): value is StudyId => (STUDY_IDS as readonly string[]).includes(value ?? '')

export type StudyKey = 'home' | Section

export interface ArtSpec {
  art: ArtworkId
  variant: ArtworkVariant
  position?: string
}

export type ArtMap = Partial<Record<StudyKey, ArtSpec>> & { home: ArtSpec }

export type Reveal = 'wipe' | 'rise' | 'iris' | 'light'

export const STUDY_TITLES: Record<StudyId, string> = {
  obsidian: 'I · Obsidian and ivory',
  prussian: 'II · Prussian, ivory, brass',
  ivory: 'III · Ivory modernism',
  chiaroscuro: 'IV · Chiaroscuro',
}
