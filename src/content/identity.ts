export type AvatarId = 'stirner' | 'voltaire'

export interface Avatar {
  id: AvatarId
  subject: string
  artist: string
  date: string
  ink: string
  original: string
  aspect: number
  provenance: string
}

export const AVATARS: Record<AvatarId, Avatar> = {
  stirner: {
    id: 'stirner',
    subject: 'Max Stirner',
    artist: 'Friedrich Engels',
    date: '1892',
    ink: '/identity/stirner-ink.webp',
    original: '/identity/stirner.png',
    aspect: 220 / 231,
    provenance: 'Supplied reproduction of Engels’ 1892 sketch drawn from memory; underlying work public domain',
  },
  voltaire: {
    id: 'voltaire',
    subject: 'Voltaire',
    artist: 'Unattributed',
    date: 'unknown',
    ink: '/identity/voltaire-ink.webp',
    original: '/identity/voltaire.png',
    aspect: 311 / 407,
    provenance: 'Supplied reproduction; artist and source unverified',
  },
}

export const identity = {
  name: 'Jad Assaf',
  avatar: 'stirner' as AvatarId,
  disciplines: ['Philosophy', 'Engineering', 'Natural Science'],
} as const

export const isAvatarId = (value: string | null): value is AvatarId => value === 'stirner' || value === 'voltaire'
