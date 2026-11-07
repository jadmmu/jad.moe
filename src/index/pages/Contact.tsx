import { contactLinks, socialLinks } from '../../content/profile.ts'
import { ContactList } from '../components/ContactList.tsx'
import { PageHeader } from '../components/PageHeader.tsx'

const links = [...contactLinks, ...socialLinks.filter((s) => !contactLinks.some((c) => c.kind === s.kind))]

export default function Contact() {
  return (
    <>
      <PageHeader title="Contact">
        If you&apos;re interested in my work or just want to get in touch, you can reach me below.
      </PageHeader>
      <ContactList links={links} className="space-y-3" />
    </>
  )
}
