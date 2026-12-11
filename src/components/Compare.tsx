import { animate } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { COMPARE, COMPARE_WALLS } from '../data/compare'
import { usePhotos } from '../data/photos'
import type { WallId } from '../data/types'
import { T, Tx, useI18n } from '../i18n'
import { useStore } from '../store'
import { Sheet } from './Overlays'
import { Credit } from './Photos'

/** "Today ↔ restored": photograph of the wall now vs. the NAHF digital restoration, under a draggable divider. */
export function CompareSheet() {
  const { setPanel, openViewer, compareWall, setCompareWall } = useStore()
  const { t, P } = useI18n()
  const photos = usePhotos()
  const wall: WallId = compareWall && COMPARE[compareWall] ? compareWall : 'west'
  const pair = COMPARE[wall]!
  const today = photos.find(p => p.id === pair.today)
  const restored = photos.find(p => p.id === pair.restored)
  const [pos, setPos] = useState(50)
  // zoom: a window onto the wall (wide walls are tiny on phones); pan picks which part
  const [zoom, setZoom] = useState(() => (window.matchMedia('(max-width: 640px)').matches ? 3 : 1))
  const [pan, setPan] = useState(0.5)
  const box = useRef<HTMLDivElement>(null)
  const touched = useRef(false)

  // a short sweep the first time each wall opens, so the change is seen at once
  useEffect(() => {
    if (!today || !restored) return
    touched.current = false
    const ctl: { stop: () => void }[] = []
    const step = (from: number, to: number, dur: number) => () => { if (!touched.current) ctl.push(animate(from, to, { duration: dur, ease: 'easeInOut', onUpdate: v => { if (!touched.current) setPos(v) } })) }
    const timers = [setTimeout(step(50, 8, 0.9), 600), setTimeout(step(8, 92, 1.6), 1600), setTimeout(step(92, 50, 0.9), 3400)]
    return () => { timers.forEach(clearTimeout); ctl.forEach(c => c.stop()); setPos(50) }
  }, [wall, today, restored])

  const drag = (clientX: number) => {
    touched.current = true
    const r = box.current!.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }

  const W = today?.width ?? 2560, H = today?.height ?? 600
  const vw = W / zoom, vx = pan * (W - vw)
  const [a, b, c, d, e, f] = pair.m
  const matrix = `matrix(${a} ${(d * H) / W} ${(b * W) / H} ${e} ${c * W} ${f * H})`

  return (
    <Sheet title={<T k="cmpTitle" />} kicker={<T k="cmpKicker" inline />} onClose={() => setPanel(null)} wide>
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap gap-1">
          {COMPARE_WALLS.map(w => (
            <button key={w} className="btn px-3" aria-pressed={w === wall} onClick={() => setCompareWall(w)}>{P.walls[w].name}</button>
          ))}
        </div>

        {!today || !restored ? (
          <p className="rounded-sm bg-clay-950/60 p-4 text-[15px] text-sand-300"><T k="cmpMissing" /></p>
        ) : (
          <>
            <div ref={box} className="relative select-none overflow-hidden rounded-sm border border-bronze-400/30 bg-clay-950 touch-none cursor-ew-resize"
              style={{ aspectRatio: `${vw} / ${H}` }}
              onPointerDown={ev => { (ev.target as Element).setPointerCapture?.(ev.pointerId); drag(ev.clientX) }}
              onPointerMove={ev => { if (ev.buttons) drag(ev.clientX) }}>
              <svg viewBox={`${vx} 0 ${vw} ${H}`} className="absolute inset-0 h-full w-full" role="img"
                aria-label={`${P.walls[wall].name}: ${t('cmpToday')} / ${t('cmpRestored')}`}>
                <defs>
                  <clipPath id={`cmp-clip-${wall}`}><rect x={vx + (pos / 100) * vw} y={-H} width={W * 2} height={H * 3} /></clipPath>
                </defs>
                <image href={today.src} width={W} height={H} preserveAspectRatio="none" />
                <g clipPath={`url(#cmp-clip-${wall})`}>
                  <rect width={W} height={H} fill="#2a1d14" />
                  <image href={restored.src} width={W} height={H} preserveAspectRatio="none" transform={matrix} />
                </g>
              </svg>
              <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-sand-200 shadow-[0_0_12px_rgba(0,0,0,.8)]" style={{ left: `${pos}%` }}>
                <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-sand-200 bg-clay-900 px-2 py-1 text-[13px]">⇆</div>
              </div>
              <span className="pointer-events-none absolute left-2 top-2 rounded-sm bg-clay-950/80 px-2 py-0.5 text-[13px]"><T k="cmpToday" inline /></span>
              <span className="pointer-events-none absolute right-2 top-2 rounded-sm bg-clay-950/80 px-2 py-0.5 text-[13px]"><T k="cmpRestored" inline /></span>
            </div>
            <input type="range" min={0} max={100} value={Math.round(pos)} onChange={ev => { touched.current = true; setPos(+ev.target.value) }}
              aria-label={t('divider')} className="w-full accent-[#c08a4a]" />
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex gap-1" role="group" aria-label={t('zoomIn')}>
                {[1, 2, 3, 5].map(z => <button key={z} className="btn w-12 text-sm" aria-pressed={z === zoom} onClick={() => setZoom(z)}>{z}×</button>)}
              </div>
              {zoom > 1 && (
                <label className="flex min-w-[200px] flex-1 items-center gap-2 text-[14px] text-sand-400">
                  <span aria-hidden>↔</span>
                  <input type="range" min={0} max={1000} value={Math.round(pan * 1000)} onChange={ev => setPan(+ev.target.value / 1000)}
                    aria-label={t('cmpPan')} className="w-full accent-[#8a6a3a]" />
                </label>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-sm border border-bronze-400/20 p-4">
                <div className="font-display text-2xl text-sand-200"><T k="cmpToday" inline /></div>
                <p className="mt-1 text-[15px] leading-relaxed text-sand-300"><T k="cmpTodayNote" /></p>
                <div className="mt-2"><Credit p={today} /></div>
              </div>
              <div className="rounded-sm border border-bronze-400/20 p-4">
                <div className="font-display text-2xl text-sand-200"><T k="cmpRestored" inline /></div>
                <p className="mt-1 text-[15px] leading-relaxed text-sand-300"><T k="cmpRestoredNote" /></p>
                <div className="mt-2"><Credit p={restored} /></div>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 rounded-sm bg-clay-950/60 p-4">
              <span className="mr-2 text-[15px] text-sand-300"><Tx get={p => p.walls[wall].name} inline />: <Tx get={p => p.walls[wall].preservation} inline /></span>
              <button className="btn ml-auto px-4" onClick={() => openViewer({ wall })}><T k="studyWall" inline /></button>
            </div>
            <p className="text-[13px] text-sand-400"><T k="cmpHonest" /></p>
          </>
        )}
      </div>
    </Sheet>
  )
}
