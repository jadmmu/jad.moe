import { useSearchParams } from 'react-router'
import { PROJECT_CATEGORIES, isProjectCategory, projects } from '../../content/projects.ts'
import { useIsClient } from '../../app/useIsClient.ts'
import { PageHeader } from '../components/PageHeader.tsx'
import { ProjectCard } from '../components/ProjectCard.tsx'

const FILTERS = [{ id: null, label: 'All' }, ...PROJECT_CATEGORIES]

export default function Projects() {
  const [params, setParams] = useSearchParams()
  const isClient = useIsClient()
  const requested = params.get('category')
  const active = isClient && isProjectCategory(requested) ? requested : null
  const visible = active ? projects.filter((p) => p.categories.includes(active)) : projects

  return (
    <>
      <PageHeader title="Projects" />
      <nav aria-label="Filter projects by category" className="mb-8">
        <ul className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <li key={f.label}>
              <a
                href={f.id ? `?category=${f.id}` : '?'}
                aria-current={active === f.id ? 'true' : undefined}
                className="inline-block rounded-sm border border-border px-3 py-1 font-mono text-sm text-fg-muted no-underline hover:text-fg aria-[current=true]:border-accent aria-[current=true]:bg-accent aria-[current=true]:text-bg"
                onClick={(e) => {
                  e.preventDefault()
                  setParams(f.id ? { category: f.id } : {}, { preventScrollReset: true })
                }}
              >
                {f.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p role="status" className="sr-only">
        {`${visible.length} project${visible.length === 1 ? '' : 's'} shown`}
      </p>
      <div className="space-y-6">
        {visible.map((p) => (
          <ProjectCard key={p.id} project={p} />
        ))}
      </div>
    </>
  )
}
