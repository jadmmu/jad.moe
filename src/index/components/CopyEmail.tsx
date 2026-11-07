import { useEffect, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { useIsClient } from '../../app/useIsClient.ts'

export function CopyEmail({ email }: { email: string }) {
  const isClient = useIsClient()
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 1400)
    return () => clearTimeout(id)
  }, [copied])

  if (!isClient || !navigator.clipboard) return null

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center gap-1 rounded-sm border font-mono font-normal normal-case tracking-normal border-border px-2 py-0.5 text-xs text-fg-muted hover:text-fg"
        onClick={() => navigator.clipboard.writeText(email).then(() => setCopied(true), () => setCopied(false))}
      >
        {copied ? <Check aria-hidden="true" size={14} /> : <Copy aria-hidden="true" size={14} />}
        {copied ? 'Copied' : 'Copy'}
        <span className="sr-only"> email address</span>
      </button>
      <span role="status" className="sr-only">
        {copied ? 'Email address copied to clipboard' : ''}
      </span>
    </>
  )
}
