export interface Report {
  id: string
  title: string
  summary: string
  url: string
}

export const reportsIntro =
  'In-depth technical writeups on compiler internals, systems programming, and performance optimization.'

export const reportsPendingNote =
  'Reports coming soon. Topics will include LLVM IR optimization, kernel synchronization primitives, and low-level performance analysis.'

export const reports: readonly Report[] = []
