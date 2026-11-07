let cached: boolean | undefined

export function webglAvailable(): boolean {
  if (cached !== undefined) return cached
  try {
    const canvas = document.createElement('canvas')
    cached = Boolean(window.WebGL2RenderingContext && canvas.getContext('webgl2'))
  } catch {
    cached = false
  }
  return cached
}
