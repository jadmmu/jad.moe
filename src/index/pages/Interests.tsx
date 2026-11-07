import { interests, interestsIntro } from '../../content/interests.ts'
import { PageHeader } from '../components/PageHeader.tsx'

export default function Interests() {
  return (
    <>
      <PageHeader title="Areas of Interest">{interestsIntro}</PageHeader>
      <div className="space-y-6">
        {interests.map((interest) => (
          <section key={interest.title} className="card">
            <h2 className="text-xl">{interest.title}</h2>
            <p className="mt-3 text-fg-muted">{interest.body}</p>
          </section>
        ))}
      </div>
    </>
  )
}
