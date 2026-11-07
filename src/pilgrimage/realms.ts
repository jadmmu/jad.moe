import { REALMS, type Realm } from '../app/routes.ts'

export interface RealmInfo {
  id: Realm
  name: string
  canticle: string
}

export const REALM_INFO: Record<Realm, RealmInfo> = {
  inferno: { id: 'inferno', name: 'Inferno', canticle: 'The first canticle' },
  purgatorio: { id: 'purgatorio', name: 'Purgatorio', canticle: 'The second canticle' },
  paradiso: { id: 'paradiso', name: 'Paradiso', canticle: 'The third canticle' },
}

export function adjacentRealms(realm: Realm): { previous: Realm | null; next: Realm | null } {
  const i = REALMS.indexOf(realm)
  return { previous: REALMS[i - 1] ?? null, next: REALMS[i + 1] ?? null }
}
