import { aboutIntro, aboutSections } from '../../content/about.ts'
import { Inline } from '../components/Inline.tsx'
import { PageHeader } from '../components/PageHeader.tsx'

export default function About() {
  return (
    <>
      <PageHeader title="About" />
      <div className="space-y-4">
        {aboutIntro.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
      {aboutSections.map((section) => (
        <section key={section.heading} className="mt-10">
          <h2 className="mb-3 text-2xl">{section.heading}</h2>
          {section.paragraphs?.map((p) => (
            <p key={p}>
              <Inline text={p} />
            </p>
          ))}
          {section.list && (
            <ul className="list-disc space-y-1 pl-6 text-fg-muted">
              {section.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </>
  )
}
