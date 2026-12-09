import { useEffect, useRef, useState } from 'react'
import { useIsClient } from '../../app/useIsClient.ts'

type CopyState = 'idle' | 'copied' | 'selected'

const MESSAGES: Record<CopyState, string> = {
  idle: '',
  copied: 'Email address copied to clipboard',
  selected: 'Clipboard unavailable. The address is selected; copy it with your keyboard.',
}

const LABELS: Record<CopyState, string> = { idle: 'Copy', copied: 'Copied', selected: 'Selected' }

export function CopyEmail({ email }: { email: string }) {
  const isClient = useIsClient()
  const [state, setState] = useState<CopyState>('idle')
  const source = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (state === 'idle') return
    const id = setTimeout(() => setState('idle'), 2400)
    return () => clearTimeout(id)
  }, [state])

  if (!isClient) return null

  const selectAddress = () => {
    const el = source.current
    const selection = window.getSelection()
    if (!el || !selection) return
    const range = document.createRange()
    range.selectNodeContents(el)
    selection.removeAllRanges()
    selection.addRange(range)
    setState('selected')
  }

  const copy = () => {
    if (!navigator.clipboard) return selectAddress()
    navigator.clipboard.writeText(email).then(() => setState('copied'), selectAddress)
  }

  return (
    <>
      <button type="button" className="dv-copy" data-state={state} onClick={copy}>
        {LABELS[state]}
        <span className="sr-only"> email address</span>
      </button>
      <span ref={source} className="dv-copy__source" aria-hidden="true">
        {email}
      </span>
      <span role="status" className="sr-only">
        {MESSAGES[state]}
      </span>
    </>
  )
}
