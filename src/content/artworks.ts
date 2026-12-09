export type ArtworkId = 'forge' | 'ribera' | 'zurbaran' | 'athens' | 'rembrandt' | 'jerome' | 'water' | 'birds' | 'atlanticus' | 'botticelli'

export type ArtworkKind = 'painting' | 'drawing'

export interface Artwork {
  id: ArtworkId
  kind: ArtworkKind
  artist: string
  shortArtist: string
  title: string
  date: string
  collection: string
  source: string
  rights: string
  widths: readonly number[]
  aspect: number
}

const COMMONS = 'https://commons.wikimedia.org/wiki/File:'

export const ARTWORKS: Record<ArtworkId, Artwork> = {
  forge: {
    id: 'forge',
    kind: 'painting',
    artist: 'Diego Velázquez',
    shortArtist: 'Velázquez',
    title: 'Apollo in the Forge of Vulcan',
    date: '1630',
    collection: 'Museo Nacional del Prado, Madrid',
    source: `${COMMONS}Velázquez_-_La_Fragua_de_Vulcano_(Museo_del_Prado,_1630).jpg`,
    rights: 'Public domain (PD-Art); Wikimedia Commons reproduction',
    widths: [900, 1600],
    aspect: 0.8239,
  },
  ribera: {
    id: 'ribera',
    kind: 'painting',
    artist: 'Jusepe de Ribera',
    shortArtist: 'Ribera',
    title: 'Archimedes',
    date: 'c. 1630',
    collection: 'Museo Nacional del Prado, Madrid (P001120)',
    source: `${COMMONS}Ribera_-_Arquímedes,_P001120.jpg`,
    rights: 'Public domain (PD-Art); Prado reproduction via Wikimedia Commons',
    widths: [700, 1200],
    aspect: 0.7767,
  },
  zurbaran: {
    id: 'zurbaran',
    kind: 'painting',
    artist: 'Francisco de Zurbarán',
    shortArtist: 'Zurbarán',
    title: 'Saint Francis in Meditation',
    date: '1635–39',
    collection: 'The National Gallery, London',
    source: `${COMMONS}Francisco_de_Zurbarán_053.jpg`,
    rights: 'Public domain (PD-Art); Wikimedia Commons reproduction',
    widths: [700, 1200],
    aspect: 0.722,
  },
  athens: {
    id: 'athens',
    kind: 'painting',
    artist: 'Raphael',
    shortArtist: 'Raphael',
    title: 'The School of Athens',
    date: '1509–11',
    collection: 'Stanza della Segnatura, Vatican',
    source: `${COMMONS}%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg`,
    rights: 'Public domain (PD-Art); Wikimedia Commons reproduction stitched from vatican.va',
    widths: [900, 1600],
    aspect: 1.4585,
  },
  rembrandt: {
    id: 'rembrandt',
    kind: 'painting',
    artist: 'Rembrandt van Rijn',
    shortArtist: 'Rembrandt',
    title: 'Philosopher in Meditation',
    date: '1632',
    collection: 'Musée du Louvre, Paris (INV 1740)',
    source: `${COMMONS}Rembrandt_Harmensz._van_Rijn_038.jpg`,
    rights: 'Public domain (PD-Art); The Yorck Project reproduction via Wikimedia Commons',
    widths: [900, 1600],
    aspect: 1.1666,
  },
  jerome: {
    id: 'jerome',
    kind: 'painting',
    artist: 'Michelangelo Merisi da Caravaggio',
    shortArtist: 'Caravaggio',
    title: 'Saint Jerome Writing',
    date: 'c. 1605–06',
    collection: 'Galleria Borghese, Rome',
    source: `${COMMONS}Caravaggio_-_Saint_Jerome_-_Galleria_Borghese.jpg`,
    rights: 'Public domain (PD-Art); Galleria Borghese reproduction via Wikimedia Commons',
    widths: [900, 1600],
    aspect: 1.3727,
  },
  water: {
    id: 'water',
    kind: 'drawing',
    artist: 'Leonardo da Vinci',
    shortArtist: 'Leonardo',
    title: 'Studies of water, and a seated old man (RCIN 912579)',
    date: 'c. 1510–13',
    collection: 'Royal Collection Trust',
    source: `${COMMONS}Leonardo_da_Vinci_-_RCIN_912579,_Recto_Studies_of_water,_and_a_seated_old_man.jpg`,
    rights: 'Public domain (PD-Art); Wikimedia Commons reproduction',
    widths: [900, 1600],
    aspect: 1.4172,
  },
  birds: {
    id: 'birds',
    kind: 'drawing',
    artist: 'Leonardo da Vinci',
    shortArtist: 'Leonardo',
    title: 'Codex on the Flight of Birds',
    date: 'c. 1505',
    collection: 'Biblioteca Reale, Turin',
    source: `${COMMONS}Leonardo_da_vinci,_Codex_on_the_flight_of_birds.jpg`,
    rights: 'Public domain (PD-Art); Web Gallery of Art reproduction via Wikimedia Commons',
    widths: [800],
    aspect: 0.6823,
  },
  atlanticus: {
    id: 'atlanticus',
    kind: 'drawing',
    artist: 'Leonardo da Vinci',
    shortArtist: 'Leonardo',
    title: 'Codex Atlanticus, f. 1069 recto',
    date: 'c. 1482',
    collection: 'Biblioteca Ambrosiana, Milan',
    source: `${COMMONS}Codex_Atlanticus_f1069_recto.png`,
    rights: 'Public domain (PD-Art); Ambrosiana reproduction via Wikimedia Commons',
    widths: [900, 1600],
    aspect: 1.3937,
  },
  botticelli: {
    id: 'botticelli',
    kind: 'painting',
    artist: 'Sandro Botticelli',
    shortArtist: 'Botticelli',
    title: 'Chart of Hell (Mappa dell’Inferno)',
    date: 'c. 1480–90',
    collection: 'Biblioteca Apostolica Vaticana',
    source: `${COMMONS}Sandro_Botticelli_-_La_Carte_de_l%27Enfer.jpg`,
    rights: 'Public domain (PD-Art); Wikimedia Commons reproduction',
    widths: [900, 1600],
    aspect: 1.4324,
  },
}

export type ArtworkVariant = 'color' | 'ink' | 'paper'

export function artworkSrc(art: Artwork, variant: ArtworkVariant, width: number): string {
  const suffix = art.kind === 'painting' ? '' : `-${variant === 'color' ? 'paper' : variant}`
  return `/art/${art.id}${suffix}-${width}.webp`
}

export function artworkSrcSet(art: Artwork, variant: ArtworkVariant): string {
  return art.widths.map((w) => `${artworkSrc(art, variant, w)} ${w}w`).join(', ')
}

export const artworkCredit = (art: Artwork) => `${art.shortArtist} · ${art.title} · ${art.date}`
