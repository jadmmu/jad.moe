import type { ContactLink } from './types.ts'

export const profile = {
  name: 'Jad Assaf',
  intro:
    'Undergraduate student at Youngstown State University, working toward a dual major in Philosophy and Mechanical Engineering. Interested in philosophy, aerospace engineering, fluid dynamics, and natural science; background in compilers, formal verification, and high-performance software.',
  email: 'assaf.jad230@gmail.com',
  resume: '/assets/resume.pdf',
} as const

export const contactLinks: readonly ContactLink[] = [
  { kind: 'github', label: 'GitHub', value: '@jadmmu', href: 'https://github.com/jadmmu' },
  { kind: 'discord', label: 'Discord', value: 'jadmmu' },
  { kind: 'email', label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
  { kind: 'resume', label: 'Resume', value: 'PDF', href: profile.resume },
]

export const socialLinks: readonly ContactLink[] = [
  { kind: 'github', label: 'GitHub', value: '@jadmmu', href: 'https://github.com/jadmmu' },
  { kind: 'x', label: 'X', value: '@squallstrings', href: 'https://x.com/squallstrings' },
  { kind: 'linkedin', label: 'LinkedIn', value: 'jad-assaf-6964b93a0', href: 'https://www.linkedin.com/in/jad-assaf-6964b93a0/' },
]
