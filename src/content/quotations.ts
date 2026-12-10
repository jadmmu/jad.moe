export interface Quotation {
  text: string
  lang: string
  translation: string
  author: string
  work: string
  locus: string
}

export const homeQuotation: Quotation = {
  text: 'La meccanica è il paradiso delle scienze matematiche',
  lang: 'it',
  translation: 'Mechanics is the paradise of the mathematical sciences',
  author: 'Leonardo da Vinci',
  work: 'Manuscript E',
  locus: 'fol. 8v',
}
