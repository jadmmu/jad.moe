import type { ResearchEntry } from './types.ts'

export const researchIntro =
  'Research in computational physics, compiler verification, and high-performance systems programming.'

export const currentResearch: readonly ResearchEntry[] = [
  {
    id: 'gpu-fluid-dynamics',
    title: 'GPU-Accelerated Fluid Dynamics',
    projectId: 'aquadesic',
    body: 'AQUADESIC: Weakly Compressible Smoothed Particle Hydrodynamics (WCSPH) solver using OpenGL compute shaders. Real-time CFD visualization with 12,000+ particles, spatial hashing for O(N) neighbor search, and implicit boundary handling.',
  },
  {
    id: 'verified-compiler-construction',
    title: 'Formally Verified Compiler Construction',
    projectId: 'phi',
    documentUrl: '/assets/phi.pdf',
    body: 'phi: Mathematically proven LISP compiler in Lean 4. Using dependent types to verify semantic equivalence between source trees and stack bytecode. compiler_correct theorem proven with zero `sorry`, zero `admit`.',
  },
]
