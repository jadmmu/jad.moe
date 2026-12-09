export const DOMAINS = ['philosophia', 'mechanica', 'scientia'] as const
export type Domain = (typeof DOMAINS)[number]

export interface DomainInfo {
  id: Domain
  numeral: string
  name: string
  verb: string
  plain: string
  subjects: readonly string[]
  environment: string
}

export const DOMAIN_INFO: Record<Domain, DomainInfo> = {
  philosophia: {
    id: 'philosophia',
    numeral: 'I',
    name: 'Philosophia',
    verb: 'To question.',
    plain: 'Philosophy',
    environment: 'A monumental classical study, lit like a Spanish Golden Age interior.',
    subjects: ['Ethics', 'Logic', 'Epistemology', 'Metaphysics', 'Political philosophy', 'Philosophy of science', 'Intellectual history'],
  },
  mechanica: {
    id: 'mechanica',
    numeral: 'II',
    name: 'Mechanica',
    verb: 'To create.',
    plain: 'Engineering',
    environment: 'A Renaissance workshop that gradually admits contemporary aerospace instruments and flow visualisation.',
    subjects: [
      'Mechanical engineering',
      'Aerospace engineering',
      'Fluid dynamics',
      'Computational fluid dynamics',
      'Engineering design',
      'Software and systems engineering',
    ],
  },
  scientia: {
    id: 'scientia',
    numeral: 'III',
    name: 'Scientia',
    verb: 'To understand.',
    plain: 'Mathematics and physics',
    environment: 'A celestial observatory joining astronomical instruments, geometry and computational representation.',
    subjects: ['Mathematics', 'Physics', 'Computational research', 'Formal verification', 'Numerical methods'],
  },
}

export const domainLabel = (d: Domain) => `${DOMAIN_INFO[d].name} (${DOMAIN_INFO[d].plain})`

export function adjacentDomains(domain: Domain): { previous: Domain | null; next: Domain | null } {
  const i = DOMAINS.indexOf(domain)
  return { previous: DOMAINS[i - 1] ?? null, next: DOMAINS[i + 1] ?? null }
}
