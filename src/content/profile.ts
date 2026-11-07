import type { ContactLink } from './types.ts'

export const profile = {
  name: 'Jad Assaf',
  portrait: { src: '/assets/images/jadpfp.jpg', alt: 'Jad Assaf' },
  intro:
    "B.S. in Mathematics @ Youngstown State University. Systems software and computational physics, compilers, kernel programming, low-latency C++, GPU-accelerated simulations, Classical Analysis & ODES, PDES, and graphics programming. If you're interested in my work or just want to contact me you can reach me on any of these below.",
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
