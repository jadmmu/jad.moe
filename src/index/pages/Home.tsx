import { contactLinks, profile } from '../../content/profile.ts'
import { featuredProjects } from '../../content/projects.ts'
import { DestinationLink } from '../../app/navigation/NavigationProvider.tsx'
import { ContactList } from '../components/ContactList.tsx'
import { ProjectCard } from '../components/ProjectCard.tsx'

export default function Home() {
  return (
    <>
      <section aria-labelledby="hero-name" className="text-center">
        <img
          src={profile.portrait.src}
          alt={profile.portrait.alt}
          width={180}
          height={180}
          className="mx-auto mb-6 size-44 rounded-md border-2 border-accent object-cover"
        />
        <h1 id="hero-name" className="text-3xl">
          {profile.name}
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-fg-muted">{profile.intro}</p>
        <ContactList links={contactLinks} className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm" />
      </section>

      <section aria-labelledby="recent-projects" className="mt-16">
        <h2 id="recent-projects" className="mb-6 text-2xl">
          Recent Projects
        </h2>
        <div className="space-y-6">
          {featuredProjects.map((p) => (
            <ProjectCard key={p.id} project={p} variant="summary" headingLevel={3} />
          ))}
        </div>
        <p className="mt-8 text-center">
          <DestinationLink to={{ kind: 'section', section: 'projects' }}>View all projects →</DestinationLink>
        </p>
      </section>
    </>
  )
}
