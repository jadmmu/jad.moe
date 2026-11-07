import { create } from 'zustand'
import type { Section } from './routes.ts'

export type TransitionPhase = 'idle' | 'leaving' | 'entering'

export type MotionPreference = 'system' | 'reduce' | 'full'

const MOTION_KEY = 'divina:motion'

function readStoredMotion(): MotionPreference {
  try {
    const value = globalThis.localStorage?.getItem(MOTION_KEY)
    return value === 'reduce' || value === 'full' ? value : 'system'
  } catch {
    return 'system'
  }
}

interface UiState {
  transition: TransitionPhase
  pendingPath: string | null
  motion: MotionPreference
  systemPrefersReducedMotion: boolean
  previewSection: Section | null
  setPreviewSection: (section: Section | null) => void
  setTransition: (transition: TransitionPhase, pendingPath?: string | null) => void
  setMotion: (motion: MotionPreference) => void
  setSystemPrefersReducedMotion: (value: boolean) => void
}

export const useUiStore = create<UiState>()((set) => ({
  transition: 'idle',
  pendingPath: null,
  motion: 'system',
  systemPrefersReducedMotion: false,
  previewSection: null,
  setPreviewSection: (previewSection) => set({ previewSection }),
  setTransition: (transition, pendingPath = null) => set({ transition, pendingPath }),
  setMotion: (motion) => {
    try {
      globalThis.localStorage?.setItem(MOTION_KEY, motion)
    } catch {}
    set({ motion })
  },
  setSystemPrefersReducedMotion: (systemPrefersReducedMotion) => set({ systemPrefersReducedMotion }),
}))

export function initializeMotionPreference(): void {
  useUiStore.setState({ motion: readStoredMotion() })
}

export const selectReducedMotion = (s: UiState): boolean =>
  s.motion === 'reduce' || (s.motion === 'system' && s.systemPrefersReducedMotion)
