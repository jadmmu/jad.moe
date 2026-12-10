import { useSearchParams } from 'react-router'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { useIsClient } from '../../app/useIsClient.ts'
import { PROJECT_CATEGORIES, isProjectCategory, projects } from '../../content/projects.ts'
import { ChapterHeader, ChapterPlateArt } from '../chapter/Chapter.tsx'
import { ProjectLinks, disciplineOf, projectNumber, statusLabel } from '../chapter/project.tsx'
import { Inline } from '../components/Inline.tsx'

const FILTERS = [{ id: null, label: 'All' }, ...PROJECT_CATEGORIES]

const countFor = (id: string | null) => (id ? projects.filter((p) => p.categories.some((c) => c === id)).length : projects.length)

export default function Projects() {
  const [params, setParams] = useSearchParams()
  const isClient = useIsClient()
  const requested = params.get('category')
  const active = isClient && isProjectCategory(requested) ? requested : null
  const visible = active ? projects.filter((p) => p.categories.includes(active)) : projects

  return (
    <div className="ch-projects">
      <ChapterPlateArt plate="projects" sizes="(min-width: 64rem) 70vw, 100vw" className="ch-projects__band" />
      <ChapterHeader
        numeral="II"
        kicker="Chapter"
        title="Projects"
        lead="Compilers, kernel work, GPU simulation, and analysis tooling. Each entry links to its source, report, or notes where they exist."
        className="ch-projects__head"
      />

      <nav aria-label="Filter projects by discipline" className="ch-filter" data-reveal>
        <ul>
          {FILTERS.map((f) => (
            <li key={f.label}>
              <a
                href={f.id ? `?category=${f.id}` : '?'}
                aria-current={active === f.id ? 'true' : undefined}
                className="ch-filter__link"
                onClick={(e) => {
                  e.preventDefault()
                  setParams(f.id ? { category: f.id } : {}, { preventScrollReset: true })
                }}
              >
                {f.label}
                <span className="ch-filter__count" aria-hidden="true">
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

      <ol className="ch-ledger">
        {visible.map((p) => (
          <li key={p.id} className="ch-ledger__row" data-reveal data-project={p.id}>
            <p className="ch-ledger__number" aria-hidden="true">
              {projectNumber(p)}
            </p>
            <div className="ch-ledger__main">
              <h2 className="ch-ledger__title">
                <DestinationLink to={{ kind: 'project', id: p.id }} className="ch-ledger__link">
                  {p.title}
                </DestinationLink>
              </h2>
              <p className="ch-ledger__summary">
                <Inline text={p.summary ?? p.description} />
              </p>
            </div>
            <dl className="ch-ledger__facts">
              {p.status && (
                <div>
                  <dt>Status</dt>
                  <dd data-status={p.status}>{statusLabel(p)}</dd>
                </div>
              )}
              <div>
                <dt>Discipline</dt>
                <dd>{disciplineOf(p)}</dd>
              </div>
              <div>
                <dt>Tools</dt>
                <dd>{p.technologies.join(', ')}</dd>
              </div>
            </dl>
            <ProjectLinks project={p} className="ch-ledger__links" />
          </li>
        ))}
      </ol>
    </div>
  )
}
