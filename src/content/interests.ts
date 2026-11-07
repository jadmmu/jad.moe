import type { Interest } from './types.ts'

export const interestsIntro = "Technical directions I keep coming back to, beyond whatever's currently in progress."

export const interests: readonly Interest[] = [
  {
    title: 'Computational Physics',
    body: 'Particle-based simulation methods (SPH, DEM), numerical integration schemes, GPU parallel algorithms for physics computation, real-time rendering techniques.',
  },
  {
    title: 'Compiler Architecture',
    body: 'Formal verification with proof assistants, LLVM IR optimization, AST transformation, type system implementation, code generation strategies.',
  },
  {
    title: 'Low-Latency C++',
    body: 'Lock-free data structures, memory ordering semantics, cache-aware algorithm design, branch prediction optimization, SIMD vectorization.',
  },
  {
    title: 'Graphics Programming',
    body: 'OpenGL compute shaders, GPU-resident data structures, screen-space rendering, particle system optimization, real-time physics visualization.',
  },
]
