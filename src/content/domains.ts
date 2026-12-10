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
    subjects: ['Logic and formal reasoning', 'Epistemology and metaphysics', 'Political philosophy', 'Philosophy of science'],
  },
  mechanica: {
    id: 'mechanica',
    numeral: 'II',
    name: 'Mechanica',
    verb: 'To create.',
    plain: 'Engineering',
    environment: 'A Renaissance workshop that gradually admits contemporary aerospace instruments and flow visualisation.',
    subjects: [
      'Fluid mechanics and aerodynamics',
      'Computational fluid dynamics',
      'Turbulence and wake dynamics',
      'Propulsion',
      'Aerospace and mechanical design',
      'Dynamic soaring',
    ],
  },
  scientia: {
    id: 'scientia',
    numeral: 'III',
    name: 'Scientia',
    verb: 'To understand.',
    plain: 'Natural science',
    environment: 'A celestial observatory joining astronomical instruments, geometry and computational representation.',
    subjects: ['Applied mathematics', 'Partial differential equations', 'Computational physics', 'Numerical methods', 'Mathematical modeling'],
  },
}

export const domainLabel = (d: Domain) => `${DOMAIN_INFO[d].name} (${DOMAIN_INFO[d].plain})`

export function adjacentDomains(domain: Domain): { previous: Domain | null; next: Domain | null } {
  const i = DOMAINS.indexOf(domain)
  return { previous: DOMAINS[i - 1] ?? null, next: DOMAINS[i + 1] ?? null }
}
