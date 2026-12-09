import { useSearchParams } from 'react-router'
import { useIsClient } from '../../app/useIsClient.ts'
import { WRITING_ART, isWritingArt, type WritingArt } from './specs.ts'

export function useWritingArt(): WritingArt {
  const isClient = useIsClient()
  const [params] = useSearchParams()
  const requested = params.get('writings')
  return isClient && isWritingArt(requested) ? requested : WRITING_ART
}
