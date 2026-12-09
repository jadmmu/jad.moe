import { contactLinks, profile, socialLinks } from '../../content/profile.ts'
import { CopyEmail } from '../components/CopyEmail.tsx'
import { ExternalLink } from '../components/ExternalLink.tsx'
import { ChapterHeader, ChapterPlateArt } from '../chapter/Chapter.tsx'

const channels = [...contactLinks, ...socialLinks.filter((s) => !contactLinks.some((c) => c.kind === s.kind))].filter((l) => l.kind !== 'email')

export default function Contact() {
  return (
    <div className="ch-correspondence">
      <ChapterPlateArt plate="contact" sizes="(min-width: 64rem) 50vw, 100vw" className="ch-correspondence__hands" />
      <ChapterHeader
        numeral="V"
        kicker="Chapter"
        title="Contact"
        lead="If you're interested in my work or just want to get in touch, you can reach me below."
        className="ch-correspondence__head"
      />
      <div className="ch-correspondence__address" data-reveal>
        <p className="ch-correspondence__label">Email</p>
        <p className="ch-correspondence__email">
          <a href={`mailto:${profile.email}`}>{profile.email}</a>
          <CopyEmail email={profile.email} />
        </p>
      </div>
      <dl className="ch-correspondence__channels" data-reveal>
        {channels.map((link) => (
          <div key={link.kind} className="ch-correspondence__row">
            <dt>{link.label}</dt>
            <dd>
              {!link.href ? (
                link.value
              ) : link.kind === 'resume' ? (
                <a href={link.href} className="ch-link">
                  Download (PDF)
                </a>
              ) : (
                <ExternalLink href={link.href} className="ch-link">
                  {link.value}
                </ExternalLink>
              )}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
