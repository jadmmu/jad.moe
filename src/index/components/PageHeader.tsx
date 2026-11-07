import type { ReactNode } from 'react'

export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <header className="mb-10">
      <h1 className="text-3xl">{title}</h1>
      {children && <div className="mt-3 text-fg-muted">{children}</div>}
    </header>
  )
}
