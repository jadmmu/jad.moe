import { ArrowUpRight, FileText } from 'lucide-react'
import type { Project } from '../../content/types.ts'
import { findPost } from '../../content/posts.ts'
import { PROJECT_CATEGORIES } from '../../content/projects.ts'
import { domainLabel } from '../../content/domains.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ExternalLink } from './ExternalLink.tsx'
import { Inline } from './Inline.tsx'

const STATUS_LABEL = { active: 'In progress', complete: 'Complete' } as const

const categoryLabel = (id: string) => PROJECT_CATEGORIES.find((c) => c.id === id)?.label ?? id

export function ProjectCard({ project, index }: { project: Project; index: number }) {
  const related = (project.relatedPosts ?? []).map(findPost).filter((p) => p !== undefined)
  const headingId = `project-${project.id}`

  return (
    <article className="dv-artifact" aria-labelledby={headingId} data-project={project.id} data-reveal>
      <p className="dv-artifact__index" aria-hidden="true">
        A-{String(index + 1).padStart(2, '0')}
      </p>
      <div className="dv-artifact__body">
        <h2 id={headingId} className="dv-artifact__title dv-display">
          {project.repositoryUrl ? (
            <ExternalLink href={project.repositoryUrl}>{project.title}</ExternalLink>
          ) : (
            project.title
          )}
        </h2>
        <p className="dv-artifact__description">
          <Inline text={project.description} />
        </p>
        {project.details && (
          <p className="dv-artifact__details">
            <Inline text={project.details} />
          </p>
        )}
        {(project.repositoryUrl || project.documentationUrl || related.length > 0) && (
          <ul className="dv-artifact__links">
            {project.repositoryUrl && (
              <li>
                <ExternalLink href={project.repositoryUrl} className="dv-artifact__link">
                  Repository
                  <ArrowUpRight aria-hidden="true" size={14} />
                </ExternalLink>
              </li>
            )}
            {project.documentationUrl && (
              <li>
                <ExternalLink href={project.documentationUrl} className="dv-artifact__link">
                  <FileText aria-hidden="true" size={14} />
                  View Full Report (PDF)
                </ExternalLink>
              </li>
            )}
            {related.map((post) => (
              <li key={post.slug}>
                <DestinationLink to={{ kind: 'post', slug: post.slug }} className="dv-artifact__link dv-artifact__link--writing">
                  Writing: {post.title}
                </DestinationLink>
              </li>
            ))}
          </ul>
        )}
      </div>
      <dl className="dv-artifact__specs">
        <div>
          <dt>Status</dt>
          <dd data-status={project.status ?? 'unstated'}>{project.status ? STATUS_LABEL[project.status] : '—'}</dd>
        </div>
        <div>
          <dt>Domain</dt>
          <dd>{project.domains.map(domainLabel).join(' · ')}</dd>
        </div>
        <div>
          <dt>Field</dt>
          <dd>{project.categories.map(categoryLabel).join(' · ')}</dd>
        </div>
        <div>
          <dt>Stack</dt>
          <dd>
            <ul aria-label="Technologies" className="dv-artifact__stack">
              {project.technologies.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </article>
  )
}
