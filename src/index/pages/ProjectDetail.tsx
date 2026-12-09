import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { DOMAIN_INFO } from '../../content/domains.ts'
import { findPost } from '../../content/posts.ts'
import { findProject, projects } from '../../content/projects.ts'
import { currentResearch } from '../../content/research.ts'
import { ChapterHeader, Meta } from '../chapter/Chapter.tsx'
import { ProjectLinks, disciplineOf, parseNotes, projectNumber, statusLabel } from '../chapter/project.tsx'
import { Inline } from '../components/Inline.tsx'
import NotFound from './NotFound.tsx'

export default function ProjectDetail({ id }: { id: string }) {
  const project = findProject(id)
  if (!project) return <NotFound />
  const index = projects.indexOf(project)
  const previous = projects[index - 1]
  const next = projects[index + 1]
  const notes = project.details ? parseNotes(project.details) : null
  const related = (project.relatedPosts ?? []).map(findPost).filter((p) => p !== undefined)
  const research = currentResearch.find((r) => r.projectId === project.id)

  return (
    <article className="ch-project" aria-labelledby="project-title">
      <ChapterHeader
        kicker={`Projects · ${projectNumber(project)}`}
        back={{ kind: 'section', section: 'projects' }}
        title={<span id="project-title">{project.title}</span>}
        lead={<Inline text={project.summary ?? project.description} />}
        className="ch-project__head"
      />

      <dl className="ch-project__facts" data-reveal>
        {project.status && <Meta label="Status">{statusLabel(project)}</Meta>}
        <Meta label="Discipline">{disciplineOf(project)}</Meta>
        <Meta label="Domain">{project.domains.map((d) => DOMAIN_INFO[d].plain).join(', ')}</Meta>
        <Meta label="Tools">{project.technologies.join(', ')}</Meta>
      </dl>

      <div className="ch-project__body" data-reveal>
        <section aria-labelledby="project-description">
          <h2 id="project-description" className="ch-section-title">
            Description
          </h2>
          <p className="ch-project__prose">
            <Inline text={project.description} />
          </p>
        </section>

        {notes && (
          <section aria-labelledby="project-notes">
            <h2 id="project-notes" className="ch-section-title">
              {notes.label}
            </h2>
            {notes.items ? (
              <ul className="ch-project__list">
                {notes.items.map((item) => (
                  <li key={item}>
                    <Inline text={item} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="ch-project__prose">
                <Inline text={notes.text} />
              </p>
            )}
          </section>
        )}

        {project.image && (
          <figure className="ch-project__evidence">
            <img src={project.image.src} alt={project.image.alt} loading="lazy" decoding="async" />
          </figure>
        )}
      </div>

      <aside className="ch-project__apparatus" aria-label="Sources and related work" data-reveal>
        <ProjectLinks project={project} className="ch-project__links" />
        {research && (
          <p>
            Line of inquiry:{' '}
            <DestinationLink to={{ kind: 'section', section: 'research' }} className="ch-link">
              {research.title}
            </DestinationLink>
          </p>
        )}
        {related.length > 0 && (
          <>
            <h2 className="ch-section-title">Related writing</h2>
            <ul className="ch-project__related">
              {related.map((post) => (
                <li key={post.slug}>
                  <DestinationLink to={{ kind: 'post', slug: post.slug }} className="ch-link">
                    {post.title}
                  </DestinationLink>
                </li>
              ))}
            </ul>
          </>
        )}
      </aside>

      <nav aria-label="Adjacent projects" className="ch-pager">
        {previous ? (
          <DestinationLink to={{ kind: 'project', id: previous.id }} className="ch-pager__link" rel="prev">
            <span className="ch-pager__dir">Previous</span>
            <span className="ch-pager__title">{previous.title}</span>
          </DestinationLink>
        ) : (
          <span />
        )}
        {next && (
          <DestinationLink to={{ kind: 'project', id: next.id }} className="ch-pager__link ch-pager__link--next" rel="next">
            <span className="ch-pager__dir">Next</span>
            <span className="ch-pager__title">{next.title}</span>
          </DestinationLink>
        )}
      </nav>
    </article>
  )
}
