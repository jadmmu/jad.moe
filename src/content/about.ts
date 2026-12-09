export interface AboutSection {
  heading: string
  paragraphs?: readonly string[]
  list?: readonly string[]
}

export const aboutStudy = 'B.S. in Mathematics @ Youngstown State University.'

export const aboutFocus =
  'Interested in analysis, partial differential equations, computational physics, compiler construction, formal verification, and high-performance software.'

export const aboutInvitation = "If you're interested in my work or just want to get in touch, you can reach me below."

export const aboutOutside =
  'Outside of that: chess (2000 Elo), League of Legends, anime and manga, cats, and a running side interest in biochemistry and pharmacology.'

export const aboutIntro: readonly string[] = [`${aboutStudy} ${aboutFocus} ${aboutInvitation}`, aboutOutside]

export const aboutInterests: readonly string[] = [
  'PDE analysis and classical analysis',
  'Ordinary differential equations',
  'Applied mathematics, multivariable calculus, and linear algebra',
  'Compiler architecture and optimization',
  'Kernel programming and operating systems',
  'Computational physics and numerical methods',
  'Low-latency C++ and performance engineering',
  'Concurrency primitives and parallel computing',
  'Graphics programming and rendering techniques',
]

export const aboutBackground =
  'Experience with C, C++, Haskell, Python, and Rust. Familiar with LLVM IR, kernel-mode programming, concurrent systems, and high-performance computing. Working on compiler design, physics simulations, and low-level optimization.'

export const aboutCurrentWork =
  'Building the *Mathematical Menagerie*: a Besov-space norm analyzer, a Kato-Ponce commutator engine, and a 3D NLS blow-up simulator, aimed at the regularity problem for 3D incompressible flow. Reading more math and physics papers to support it.'

export interface Reading {
  title: string
  author?: string
}

export const aboutReading: readonly Reading[] = [
  { title: 'C++ Concurrency in Action', author: 'Williams' },
  { title: 'Theory of Ordinary Differential Equations' },
  { title: 'States of Matter', author: 'David Goodstein' },
  { title: 'Operating Systems: Three Easy Pieces (OSTEP)' },
  { title: 'Various papers on SPH, GPU compute, compiler verification, and numerical methods' },
]

export const aboutSections: readonly AboutSection[] = [
  { heading: 'Technical Interests', list: aboutInterests },
  { heading: 'Technical Background', paragraphs: [aboutBackground] },
  { heading: 'Current Work', paragraphs: [aboutCurrentWork] },
  { heading: 'Current Reading', list: aboutReading.map((r) => (r.author ? `${r.title} — ${r.author}` : r.title)) },
]
