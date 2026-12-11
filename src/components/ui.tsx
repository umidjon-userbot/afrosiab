import { useEffect, useRef } from 'react'
import { EVIDENCE_LABEL } from '../data/content'
import type { Evidence, Hotspot, RenderMode } from '../data/types'
import { getMural, MH, MW } from '../art/murals'

export function EvidenceBadge({ e, compact }: { e: Evidence; compact?: boolean }) {
  const l = EVIDENCE_LABEL[e]
  return (
    <span className="inline-flex items-center gap-2 rounded-sm border px-2 py-1 text-[13px] leading-none"
      style={{ borderColor: l.color + '88', color: l.color, background: l.color + '14' }} title={l.note}>
      <span className="h-2 w-2 rounded-full" style={{ background: l.color }} />
      {l.label}{!compact && <span className="hidden text-sand-400 sm:inline">· {l.note}</span>}
    </span>
  )
}

export function CloseButton({ onClick, label = 'Close' }: { onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick} aria-label={label}
      className="btn grid h-11 w-11 place-items-center text-xl">
      <span aria-hidden>×</span>
    </button>
  )
}

export const MODE_LABEL: Record<RenderMode, { short: string; long: string }> = {
  surviving: { short: 'Surviving state', long: 'Surviving state — schematic rendering of what remains, with losses shown as bare plaster' },
  documentation: { short: 'Documentation', long: 'Line documentation — archaeological-style tracing; hatched areas are lacunae' },
  reconstruction: { short: 'Reconstruction', long: 'Artistic reconstruction — lost parts completed hypothetically; dashed outline marks what is lost' },
}

/** Magnified crop of a hotspot drawn from the mural canvas */
export function Crop({ h, mode, className }: { h: Hotspot; mode: RenderMode; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = ref.current; if (!cv) return
    const src = getMural(h.wall, mode, { scale: 1.5 })
    const sc = src.width / MW
    const pad = 0.15
    const sx = Math.max(0, (h.x - h.w * pad) * MW), sy = Math.max(0, (h.y - h.h * pad) * MH)
    const sw = Math.min(MW - sx, h.w * MW * (1 + pad * 2)), sh = Math.min(MH - sy, h.h * MH * (1 + pad * 2))
    const W = 640
    cv.width = W; cv.height = Math.round(W * sh / sw)
    const c = cv.getContext('2d')!
    c.imageSmoothingQuality = 'high'
    c.drawImage(src, sx * sc, sy * sc, sw * sc, sh * sc, 0, 0, cv.width, cv.height)
  }, [h, mode])
  return <canvas ref={ref} className={className} aria-label={`Magnified detail: ${h.title}`} />
}
