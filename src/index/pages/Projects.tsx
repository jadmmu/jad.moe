import { useSearchParams } from 'react-router'
import { PROJECT_CATEGORIES, isProjectCategory, projects } from '../../content/projects.ts'
import { useIsClient } from '../../app/useIsClient.ts'
import { PageHeader } from '../components/PageHeader.tsx'
import { ProjectCard } from '../components/ProjectCard.tsx'

const FILTERS = [{ id: null, label: 'All' }, ...PROJECT_CATEGORIES]

const countFor = (id: string | null) => (id ? projects.filter((p) => p.categories.some((c) => c === id)).length : projects.length)

export default function Projects() {
  const [params, setParams] = useSearchParams()
  const isClient = useIsClient()
  const requested = params.get('category')
  const active = isClient && isProjectCategory(requested) ? requested : null
  const visible = active ? projects.filter((p) => p.categories.includes(active)) : projects

  return (
    <>
      <PageHeader title="Projects" kicker={`Works · ${projects.length} artifacts`} />
      <nav aria-label="Filter projects by category" className="dv-filter" data-reveal>
        <ul>
          {FILTERS.map((f) => (
            <li key={f.label}>
              <a
                href={f.id ? `?category=${f.id}` : '?'}
                aria-current={active === f.id ? 'true' : undefined}
                className="dv-filter__link"
                onClick={(e) => {
                  e.preventDefault()
                  setParams(f.id ? { category: f.id } : {}, { preventScrollReset: true })
                }}
              >
                {f.label}
                <span className="dv-filter__count" aria-hidden="true">
                  {countFor(f.id)}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p role="status" className="sr-only">
        {`${visible.length} project${visible.length === 1 ? '' : 's'} shown`}
      </p>
      <div className="dv-catalogue">
        {visible.map((p) => (
          <ProjectCard key={p.id} project={p} index={projects.indexOf(p)} />
        ))}
      </div>
    </>
  )
}
