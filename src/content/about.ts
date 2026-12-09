export const academic = {
  institution: 'Youngstown State University',
  status: 'Undergraduate student',
  intendedMajor: 'Philosophy and Mechanical Engineering',
} as const

export const aboutStudy = `${academic.status} at ${academic.institution}, working toward a dual major in ${academic.intendedMajor}.`

export const aboutFocus =
  'Interested in philosophy, mechanical and aerospace engineering, fluid dynamics, and natural science, with applied mathematics and computation connecting them.'

export const aboutDirection =
  'In philosophy, mainly logic, epistemology, metaphysics, political philosophy, and the philosophy of science. In engineering, mainly fluid mechanics: computational fluid dynamics, turbulence, wake dynamics, and propulsion. Compiler construction, formal verification, and high-performance computing remain active interests.'

export const aboutExperience =
  'Experience with C, C++, Haskell, Python, and Rust. Familiar with LLVM IR, kernel-mode programming, concurrent systems, and high-performance computing. Working on compiler design, physics simulations, and low-level optimization.'

export const aboutBackground = `Most of what I have built so far is software, and that work continues. ${aboutExperience}`

export const aboutInvitation = "If you're interested in my work or just want to get in touch, you can reach me below."

export const aboutOutside =
  'Outside of that: chess (2000 Elo), League of Legends, anime and manga, cats, and a running side interest in biochemistry and pharmacology.'

export const aboutIntro: readonly string[] = [`${aboutStudy} ${aboutFocus}`, aboutDirection, aboutOutside]

export interface InterestGroup {
  heading: string
  items: readonly string[]
}

export const aboutInterests: readonly InterestGroup[] = [
  { heading: 'Philosophy', items: ['Logic', 'Epistemology', 'Metaphysics', 'Political philosophy', 'Philosophy of science'] },
  {
    heading: 'Engineering',
    items: ['Mechanical and aerospace engineering', 'Fluid mechanics and aerodynamics', 'Computational fluid dynamics', 'Turbulence and wake dynamics', 'Propulsion'],
  },
  {
    heading: 'Mathematics and physics',
    items: ['Applied mathematics', 'PDE analysis and classical analysis', 'Ordinary differential equations', 'Computational physics and numerical methods'],
  },
  {
    heading: 'Computing',
    items: [
      'Compiler architecture and optimization',
      'Formal verification',
      'Low-latency C++ and performance engineering',
      'Concurrency primitives and parallel computing',
      'Kernel programming and operating systems',
      'Graphics programming and rendering techniques',
    ],
  },
]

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
