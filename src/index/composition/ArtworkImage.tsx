import { useEffect, useRef, useState } from 'react'
import { ARTWORKS, artworkSrc, artworkSrcSet, type ArtworkId, type ArtworkVariant } from '../../content/artworks.ts'

export function ArtworkImage({
  art,
  variant,
  sizes,
  priority = false,
  position,
}: {
  art: ArtworkId
  variant: ArtworkVariant
  sizes: string
  priority?: boolean
  position?: string
}) {
  const work = ARTWORKS[art]
  const img = useRef<HTMLImageElement>(null)
  const [mask, setMask] = useState<string | null>(null)
  const ink = variant === 'ink'

  useEffect(() => {
    const el = img.current
    if (!el) return
    const ready = () => {
      el.dataset.loaded = ''
      if (ink) setMask(el.currentSrc || el.src)
    }
    if (el.complete && el.naturalWidth) ready()
    else el.addEventListener('load', ready, { once: true })
    return () => el.removeEventListener('load', ready)
  }, [ink])

  return (
    <>
      <img
        ref={img}
        src={artworkSrc(work, variant, work.widths[0]!)}
        srcSet={artworkSrcSet(work, variant)}
        sizes={sizes}
        alt=""
        decoding="async"
        fetchPriority={priority ? 'high' : 'low'}
        className="dv-plate__img"
        style={position ? { objectPosition: position } : undefined}
      />
      {ink && (
        <div
          className="dv-plate__ink"
          style={mask ? { maskImage: `url("${mask}")`, WebkitMaskImage: `url("${mask}")`, maskPosition: position, WebkitMaskPosition: position } : undefined}
        />
      )}
    </>
  )
}
