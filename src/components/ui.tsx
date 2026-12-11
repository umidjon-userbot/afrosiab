import { useEffect, useRef } from 'react'
import { EVIDENCE_LABEL } from '../data/content'
import type { Evidence, RenderMode } from '../data/types'
import { getMural, MH, MW } from '../art/murals'
import { Tx, useI18n } from '../i18n'
import type { WallId } from '../data/types'

export function EvidenceBadge({ e, compact }: { e: Evidence; compact?: boolean }) {
  const l = EVIDENCE_LABEL[e]
  const { P } = useI18n()
  return (
    <span className="inline-flex flex-wrap items-center gap-2 rounded-sm border px-2 py-1 text-[13px] leading-snug"
      style={{ borderColor: l.color + '88', color: l.color, background: l.color + '14' }} title={P.ev[e].note}>
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: l.color }} />
      <Tx get={p => p.ev[e].label} inline />{!compact && <span className="hidden text-sand-400 sm:inline">· {P.ev[e].note}</span>}
    </span>
  )
}

export function CloseButton({ onClick, label }: { onClick: () => void; label?: string }) {
  const { t } = useI18n()
  return (
    <button onClick={onClick} aria-label={label ?? t('close')} className="btn grid h-11 w-11 shrink-0 place-items-center text-xl">
      <span aria-hidden>×</span>
    </button>
  )
}

/** Magnified crop of a mural-normalised rectangle, from a schematic mural or any mural-shaped canvas */
export function Crop({ rect, wall, mode, src, className, label }: {
  rect: { x: number; y: number; w: number; h: number }
  wall?: WallId; mode?: RenderMode; src?: HTMLCanvasElement | null
  className?: string; label?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const { lang } = useI18n()
  useEffect(() => {
    const cv = ref.current; if (!cv) return
    const source = src ?? (wall && mode ? getMural(wall, mode, { scale: 1.5, lang }) : null)
    if (!source) return
    const sc = source.width / MW
    const pad = 0.15
    const sx = Math.max(0, (rect.x - rect.w * pad) * MW), sy = Math.max(0, (rect.y - rect.h * pad) * MH)
    const sw = Math.min(MW - sx, rect.w * MW * (1 + pad * 2)), sh = Math.min(MH - sy, rect.h * MH * (1 + pad * 2))
    const W = 640
    cv.width = W; cv.height = Math.max(1, Math.round(W * sh / sw))
    const c = cv.getContext('2d')!
    c.imageSmoothingQuality = 'high'
    c.drawImage(source, sx * sc, sy * sc, sw * sc, sh * sc, 0, 0, cv.width, cv.height)
  }, [rect.x, rect.y, rect.w, rect.h, wall, mode, src, lang])
  return <canvas ref={ref} className={className} aria-label={label} role="img" />
}
