import type { ReactNode } from 'react'
import { useDestination } from '../../app/navigation/NavigationProvider.tsx'
import { COMPOSITIONS, compositionKeyFor } from '../composition/compositions.ts'

export function PageHeader({ title, kicker, children }: { title: string; kicker?: string; children?: ReactNode }) {
  const { numeral } = COMPOSITIONS[compositionKeyFor(useDestination())]
  return (
    <header className="dv-page-header">
      <p className="dv-page-header__kicker dv-annotation" data-reveal>
        <span className="dv-page-header__numeral">{numeral}</span>
        <span>Index · {kicker ?? title}</span>
      </p>
      <h1 className="dv-page-title dv-display" data-reveal>
        {title}
      </h1>
      {children && (
        <div className="dv-page-lead dv-literary" data-reveal>
          {children}
        </div>
      )}
    </header>
  )
}
