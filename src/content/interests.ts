import type { Interest } from './types.ts'

export const interestsIntro =
  'Directions of study across philosophy, engineering, and natural science. Most are exploratory: reading and coursework rather than finished work.'

export const practiceIntro = 'Technical areas with built work behind them.'

export const interests: readonly Interest[] = [
  {
    title: 'Computational Physics',
    body: 'Particle-based simulation methods (SPH, DEM), numerical integration schemes, GPU parallel algorithms for physics computation, real-time rendering techniques.',
    projectIds: ['aquadesic', 'mathematical-menagerie'],
  },
  {
    title: 'Compiler Architecture',
    body: 'Formal verification with proof assistants, LLVM IR optimization, AST transformation, type system implementation, code generation strategies.',
    projectIds: ['phi', 'haskompile', 'murasaki-cc'],
  },
  {
    title: 'Low-Latency C++',
    body: 'Lock-free data structures, memory ordering semantics, cache-aware algorithm design, branch prediction optimization, SIMD vectorization.',
    projectIds: ['ioctl-kernel-driver'],
  },
  {
    title: 'Graphics Programming',
    body: 'OpenGL compute shaders, GPU-resident data structures, screen-space rendering, particle system optimization, real-time physics visualization.',
    projectIds: ['aquadesic'],
  },
]
