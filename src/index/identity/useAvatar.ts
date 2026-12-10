import { useSearchParams } from 'react-router'
import { identity, isAvatarId, type AvatarId } from '../../content/identity.ts'
import { useIsClient } from '../../app/useIsClient.ts'

export function useAvatarId(): AvatarId {
  const isClient = useIsClient()
  const [params] = useSearchParams()
  const requested = params.get('avatar')
  return isClient && isAvatarId(requested) ? requested : identity.avatar
}
