import type { ResearchEntry, ResearchStage } from './types.ts'

export const researchIntro =
  'Work with a written result or running code behind it: a verified compiler, analysis tooling for incompressible flow, and a GPU fluid solver. Directions without finished work yet are collected under Areas of Interest.'

export const RESEARCH_STAGES: Record<ResearchStage, { label: string; gloss: string }> = {
  complete: { label: 'Complete', gloss: 'Finished, with a written report.' },
  'in-progress': { label: 'In progress', gloss: 'Partly built; the rest is planned but not yet written.' },
}

export const UNSTATED_STAGE = { label: 'Working software', gloss: 'The solver runs; no written report accompanies it.' }

export const currentResearch: readonly ResearchEntry[] = [
  {
    id: 'verified-compiler-construction',
    title: 'Formally Verified Compiler Construction',
    stage: 'complete',
    projectId: 'phi',
    documentUrl: '/assets/phi.pdf',
    body: 'phi: Mathematically proven LISP compiler in Lean 4. Using dependent types to verify semantic equivalence between source trees and stack bytecode. compiler_correct theorem proven with zero `sorry`, zero `admit`.',
  },
  {
    id: 'incompressible-regularity-tooling',
    title: 'Tooling for the 3D Regularity Problem',
    stage: 'in-progress',
    projectId: 'mathematical-menagerie',
    body: 'The *Mathematical Menagerie*: a Besov-space norm analyzer, a Kato-Ponce commutator engine, and a 3D NLS blow-up simulator, aimed at the regularity problem for 3D incompressible flow. The Besov-space analyzer (dyadic-besov-analyzer) is built and working; the commutator engine and the blow-up simulator are planned, with their goals written down but no code yet.',
  },
  {
    id: 'gpu-fluid-dynamics',
    title: 'GPU-Accelerated Fluid Dynamics',
    projectId: 'aquadesic',
    body: 'AQUADESIC: Weakly Compressible Smoothed Particle Hydrodynamics (WCSPH) solver using OpenGL compute shaders. Real-time CFD visualization with 12,000+ particles, spatial hashing for O(N) neighbor search, and implicit boundary handling.',
  },
]
