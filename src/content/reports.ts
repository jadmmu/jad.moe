export interface Report {
  id: string
  title: string
  date: string
  pages: number
  summary: string
  url: string
  projectId?: string
}

export const reportsIntro = 'Longer technical write-ups that accompany finished work.'

export const reports: readonly Report[] = [
  {
    id: 'phi',
    title: 'A Verified Compiler from a Small LISP to a Stack Machine in Lean 4',
    date: '2026-07-26',
    pages: 8,
    summary:
      'Describes phi, a compiler from a six-constructor expression language to stack-machine instructions, with a machine-checked Lean 4 proof that compilation preserves meaning, including let-bindings and primitives of arbitrary arity, and a constant-folding pass proven semantics-preserving.',
    url: '/assets/phi.pdf',
    projectId: 'phi',
  },
]
