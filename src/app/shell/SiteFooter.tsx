import { socialLinks } from '../../content/profile.ts'
import { ExternalLink } from '../../index/components/ExternalLink.tsx'
import { useIsClient } from '../useIsClient.ts'
import { useUiStore, type MotionPreference } from '../store.ts'

const MOTION_OPTIONS: readonly { value: MotionPreference; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'reduce', label: 'Reduced' },
  { value: 'full', label: 'Full' },
]

function MotionControl() {
  const motion = useUiStore((s) => s.motion)
  const setMotion = useUiStore((s) => s.setMotion)
  return (
    <label className="flex items-center gap-2">
      Motion
      <select
        value={motion}
        onChange={(e) => setMotion(e.target.value as MotionPreference)}
        className="rounded-sm border border-border bg-surface px-2 py-1 text-fg"
      >
        {MOTION_OPTIONS.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export function SiteFooter() {
  const isClient = useIsClient()
  return (
    <footer className="mx-auto mt-16 max-w-measure border-t border-border px-6 py-8 font-mono text-sm text-fg-subtle">
      <ul className="flex flex-wrap justify-center gap-6">
        {socialLinks.map((link) => (
          <li key={link.kind}>
            <ExternalLink href={link.href} className="text-fg-subtle hover:text-accent">
              {link.label}
            </ExternalLink>
          </li>
        ))}
      </ul>
      {isClient && (
        <div className="mt-6 flex justify-center">
          <MotionControl />
        </div>
      )}
    </footer>
  )
}
