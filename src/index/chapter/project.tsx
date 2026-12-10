import { PROJECT_CATEGORIES, projects } from '../../content/projects.ts'
import type { Project } from '../../content/types.ts'
import { ExternalLink } from '../components/ExternalLink.tsx'

export const projectNumber = (p: Project) => `A-${String(projects.indexOf(p) + 1).padStart(2, '0')}`

const STATUS_LABELS = { complete: 'Complete', active: 'In progress' } as const

export const statusLabel = (p: Project) => (p.status ? STATUS_LABELS[p.status] : null)

export const disciplineOf = (p: Project) => p.categories.map((c) => PROJECT_CATEGORIES.find((x) => x.id === c)?.label ?? c).join(', ')

export function ProjectLinks({ project, className }: { project: Project; className: string }) {
  if (!project.repositoryUrl && !project.documentationUrl) return null
  return (
    <ul className={className}>
      {project.repositoryUrl && (
        <li>
          <ExternalLink href={project.repositoryUrl} className="ch-link">
            Repository
          </ExternalLink>
        </li>
      )}
      {project.documentationUrl && (
        <li>
          <a href={project.documentationUrl} className="ch-link">
            Report (PDF)
          </a>
        </li>
      )}
    </ul>
  )
}

export interface Notes {
  label: string
  items: readonly string[] | null
  text: string
}

export function parseNotes(details: string): Notes {
  const match = /^(\w+):\s*(.*)$/s.exec(details)
  const label = match?.[1] ?? 'Notes'
  const text = match?.[2] ?? details
  const listy = /^(Features|Techniques)$/.test(label)
  return { label, text, items: listy ? text.replace(/\.$/, '').split(/,\s+(?![^()]*\))/) : null }
}
