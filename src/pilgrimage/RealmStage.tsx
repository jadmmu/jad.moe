import { Canvas } from '@react-three/fiber'
import { AdaptiveDpr } from '@react-three/drei'
import type { Domain } from '../app/routes.ts'

export default function RealmStage({ domain }: { domain: Domain | null }) {
  return (
    <div className="absolute inset-0 -z-10" aria-hidden="true" data-realm-stage={domain ?? 'threshold'}>
      <Canvas
        frameloop="demand"
        dpr={[1, 2]}
        gl={{ antialias: false, powerPreference: 'low-power' }}
        onCreated={({ gl, scene }) => {
          const bg = getComputedStyle(gl.domElement).getPropertyValue('--dv-bg').trim()
          if (bg) gl.setClearColor(bg)
          scene.background = null
        }}
      >
        <AdaptiveDpr />
      </Canvas>
    </div>
  )
}
