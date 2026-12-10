import type { Project, ProjectCategory } from './types.ts'

export const PROJECT_CATEGORIES: readonly { id: ProjectCategory; label: string }[] = [
  { id: 'compiler', label: 'Compiler' },
  { id: 'kernel', label: 'Kernel' },
  { id: 'systems', label: 'Systems' },
  { id: 'graphics', label: 'Graphics' },
  { id: 'math', label: 'Math' },
]

export const projects: readonly Project[] = [
  {
    id: 'mathematical-menagerie',
    domains: ['scientia'],
    title: 'The Mathematical Menagerie',
    status: 'active',
    description:
      'Three tools aimed at the regularity problem for 3D incompressible flow: a Besov-space norm analyzer, a Kato-Ponce commutator engine, and a 3D NLS blow-up simulator.',
    details:
      'Status: dyadic-besov-analyzer is built and working. kato-ponce-engine and nls-3d-blowup-sim are planned, with goals and objectives written down but no code yet.',
    categories: ['math'],
    technologies: ['Python', 'PDE Analysis', 'Functional Analysis'],
    relatedPosts: ['2026-07-29-mathematical-menagerie'],
  },
  {
    id: 'aquadesic',
    domains: ['mechanica', 'scientia'],
    title: 'AQUADESIC',
    featured: true,
    description:
      'GPU-accelerated Weakly Compressible Smoothed Particle Hydrodynamics (WCSPH) solver for real-time computational fluid dynamics. OpenGL compute shaders with 12,000+ particles at 60 FPS.',
    summary: 'GPU-accelerated Weakly Compressible SPH solver for real-time CFD. OpenGL compute shaders, 12,000+ particles at 60 FPS, spatial hashing.',
    details:
      'Features: Spatial hashing (O(N) neighbor search), GPU-parallel bitonic sorting, implicit boundary handling, Tait equation of state, real-time parameter manipulation.',
    categories: ['graphics'],
    technologies: ['C++', 'OpenGL', 'Compute Shaders'],
    repositoryUrl: 'https://github.com/jadmmu/aquadesic',
  },
  {
    id: 'phi',
    domains: ['scientia', 'mechanica'],
    title: 'phi',
    featured: true,
    status: 'complete',
    description:
      'Formally verified LISP compiler in Lean 4. Proves semantic equivalence between source AST and stack bytecode using dependent types. compiler_correct theorem eliminates optimization bugs.',
    summary:
      'Formally verified LISP compiler in Lean 4. Proves semantic equivalence between source AST and stack bytecode using dependent types, zero `sorry`.',
    details: 'Status: Complete. Zero `sorry`, zero `admit`.',
    categories: ['compiler'],
    technologies: ['Lean 4', 'Formal Verification'],
    documentationUrl: '/assets/phi.pdf',
    relatedPosts: ['2026-07-26-what-was-actually-hard', '2024-07-25-phi-verification-gap'],
  },
  {
    id: 'haskompile',
    domains: ['mechanica'],
    title: 'haskompile',
    featured: true,
    description:
      'Ahead-of-time compiler in Haskell targeting LLVM IR for native executable generation. Exploring functional compiler design, AST optimization passes, and LLVM backend integration.',
    summary: 'Ahead-of-time compiler in Haskell targeting LLVM IR for native executable generation.',
    details:
      'Features: Lexical analysis, recursive descent parser, type inference, IR generation, optimization passes, LLVM code generation.',
    categories: ['compiler'],
    technologies: ['Haskell', 'LLVM', 'Compiler Architecture'],
    relatedPosts: ['2026-07-27-ssa-construction'],
  },
  {
    id: 'murasaki-cc',
    domains: ['mechanica'],
    title: 'murasaki-cc',
    description:
      'Minimal C-to-C compiler implementation for studying lexical analysis, parsing, and code generation fundamentals. Hand-written lexer and recursive descent parser.',
    details: 'Features: Tokenization, AST construction, symbol tables, basic type checking, C code emission.',
    categories: ['compiler'],
    technologies: ['C', 'Compiler Architecture'],
    repositoryUrl: 'https://github.com/jadmmu/murasaki-cc',
  },
  {
    id: 'ioctl-kernel-driver',
    domains: ['mechanica'],
    title: 'Windows IOCTL Kernel Driver',
    description:
      'Kernel-mode driver exploring user-kernel communication via IOCTL, Ring 0 memory management, thread synchronization primitives, and virtual-to-physical memory translation.',
    details:
      'Techniques: Direct kernel object manipulation, MDL operations, IRQL management, spinlock synchronization, physical memory access.',
    categories: ['kernel', 'systems'],
    technologies: ['C++', 'Kernel Programming'],
    repositoryUrl: 'https://github.com/jadmmu/IOCTL-kernel-driver',
  },
  {
    id: 'dots-figs',
    domains: ['mechanica'],
    title: 'dots-figs',
    description:
      'Neovim configuration and Arch Linux dotfiles. Custom LSP setup, tree-sitter integration, and optimized development workflow.',
    categories: ['systems'],
    technologies: ['Lua', 'Linux'],
  },
]

export const featuredProjects = projects.filter((p) => p.featured)

export const findProject = (id: string) => projects.find((p) => p.id === id)

export const isProjectCategory = (value: string | null): value is ProjectCategory =>
  PROJECT_CATEGORIES.some((c) => c.id === value)
