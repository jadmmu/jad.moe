import Chiaroscuro from './Chiaroscuro.tsx'
import Ivory from './Ivory.tsx'
import Obsidian from './Obsidian.tsx'
import Prussian from './Prussian.tsx'
import type { StudyId } from './config.ts'

const STUDIES = { obsidian: Obsidian, prussian: Prussian, ivory: Ivory, chiaroscuro: Chiaroscuro } satisfies Record<StudyId, () => unknown>

export default function StudyRoot({ id }: { id: StudyId }) {
  const Study = STUDIES[id]
  return <Study />
}
