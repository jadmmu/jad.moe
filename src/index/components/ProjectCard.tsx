import { FileText } from 'lucide-react'
import type { Project } from '../../content/types.ts'
import { findPost } from '../../content/posts.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ExternalLink } from './ExternalLink.tsx'
import { Inline } from './Inline.tsx'

const STATUS_LABEL = { active: 'WIP', complete: 'Complete' } as const

export function ProjectCard({
  project,
  variant = 'full',
  headingLevel = 2,
}: {
  project: Project
  variant?: 'full' | 'summary'
  headingLevel?: 2 | 3
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const text = variant === 'summary' ? (project.summary ?? project.description) : project.description
  const related = (project.relatedPosts ?? []).map(findPost).filter((p) => p !== undefined)

  return (
    <article className="card" aria-labelledby={`project-${project.id}`} data-project={project.id}>
      <Heading id={`project-${project.id}`} className="text-xl">
        {project.status && variant === 'full' && (
          <span className="mr-2 font-mono text-sm font-normal text-fg-subtle">{STATUS_LABEL[project.status]}</span>
        )}
        {project.repositoryUrl ? (
          <ExternalLink href={project.repositoryUrl} className="text-fg hover:text-accent-strong">
            {project.title}
          </ExternalLink>
        ) : (
          project.title
        )}
      </Heading>
      <p className="mt-3 text-fg-muted">
        <Inline text={text} />
      </p>
      {variant === 'full' && project.details && (
        <p className="mt-3 text-sm text-fg-subtle">
          <Inline text={project.details} />
        </p>
      )}
      <ul className="mt-4 flex flex-wrap gap-2" aria-label="Technologies">
        {project.technologies.map((t) => (
          <li key={t} className="tag">
            {t}
          </li>
        ))}
      </ul>
      {variant === 'full' && (project.documentationUrl || related.length > 0) && (
        <ul className="mt-4 space-y-1 text-sm">
          {project.documentationUrl && (
            <li>
              <ExternalLink href={project.documentationUrl} className="inline-flex items-center gap-1.5">
                <FileText aria-hidden="true" size={16} />
                View Full Report (PDF)
              </ExternalLink>
            </li>
          )}
          {related.map((post) => (
            <li key={post.slug}>
              <DestinationLink to={{ kind: 'post', slug: post.slug }}>Writing: {post.title}</DestinationLink>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
