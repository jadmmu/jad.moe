import { ArrowUpRight } from 'lucide-react'
import { contactLinks, socialLinks } from '../../content/profile.ts'
import { CopyEmail } from '../components/CopyEmail.tsx'
import { ExternalLink } from '../components/ExternalLink.tsx'
import { PageHeader } from '../components/PageHeader.tsx'

const links = [...contactLinks, ...socialLinks.filter((s) => !contactLinks.some((c) => c.kind === s.kind))]

export default function Contact() {
  return (
    <>
      <PageHeader title="Contact" kicker="Epistola">
        If you&apos;re interested in my work or just want to get in touch, you can reach me below.
      </PageHeader>
      <ul className="dv-channels">
        {links.map((link) => (
          <li key={link.kind} className="dv-channels__row" data-reveal>
            <span className="dv-channels__label dv-annotation">{link.label}</span>
            <span className="dv-channels__value">
              {link.href ? (
                link.kind === 'email' ? (
                  <a href={link.href} className="dv-channels__link dv-channels__link--address">
                    {link.value}
                  </a>
                ) : (
                  <ExternalLink href={link.href} className="dv-channels__link">
                    {link.value}
                    <ArrowUpRight aria-hidden="true" className="dv-channels__arrow" />
                  </ExternalLink>
                )
              ) : (
                link.value
              )}
              {link.kind === 'email' && <CopyEmail email={link.value} />}
            </span>
          </li>
        ))}
      </ul>
    </>
  )
}
