import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { getMural, MH, MW } from '../art/murals'
import { hotspotsFor, WALLS } from '../data/content'
import type { RenderMode, WallId } from '../data/types'
import { useStore, type ViewerState } from '../store'
import { CloseButton, Crop, EvidenceBadge, MODE_LABEL } from './ui'
import { photoCanvas, photosForHotspot, usePhotos, wallPhoto } from '../data/photos'
import { PhotoStrip } from './Photos'

type M = RenderMode
const MODES: M[] = ['surviving', 'documentation', 'reconstruction']
const WALL_ORDER: WallId[] = ['west', 'south', 'north', 'east']

export default function MuralViewer({ v: viewer }: { v: ViewerState }) {
  const { openViewer, mode: globalMode } = useStore()
  const wall = viewer.wall
  const [mode, setMode] = useState<M>(globalMode)
  const [sel, setSel] = useState<string | undefined>(viewer.hotspot)
  const [showSpots, setShowSpots] = useState(true)
  const [hover, setHover] = useState<string | null>(null)
  const spots = useMemo(() => hotspotsFor(wall), [wall])
  const selected = spots.find(s => s.id === sel)
  const info = WALLS[wall]
  const photos = usePhotos()
  const wPhoto = wallPhoto(photos, wall)
  const [photoMode, setPhotoMode] = useState(false)
  useEffect(() => { if (!wPhoto) setPhotoMode(false) }, [wPhoto])
  const wallPhotos = useMemo(() => photos.filter(p => p.wall === wall || p.hotspots.some(h => spots.some(s => s.id === h))), [photos, wall, spots])

  useEffect(() => { setSel(viewer.hotspot) }, [viewer])

  // ── zoom / pan ──
  const stage = useRef<HTMLDivElement>(null)
  const canvasHost = useRef<HTMLDivElement>(null)
  const [t, setT] = useState({ k: 0.5, x: 0, y: 0 })
  const [animate, setAnimate] = useState(false)
  const fitK = useRef(0.5)

  const fit = useCallback((target?: { x: number; y: number; w: number; h: number }) => {
    const el = stage.current; if (!el) return
    const W = el.clientWidth, H = el.clientHeight
    const k0 = Math.min(W / MW, H / MH) * 0.96
    fitK.current = k0
    setAnimate(true)
    if (!target) { setT({ k: k0, x: (W - MW * k0) / 2, y: (H - MH * k0) / 2 }); return }
    const rw = target.w * MW, rh = target.h * MH
    const k = Math.min(Math.max(Math.min((W * 0.72) / rw, (H * 0.78) / rh), k0), k0 * 6)
    const cx = (target.x + target.w / 2) * MW, cy = (target.y + target.h / 2) * MH
    setT({ k, x: W / 2 - cx * k, y: H / 2 - cy * k })
  }, [])

  useLayoutEffect(() => {
    fit(selected)
    const ro = new ResizeObserver(() => fit(selected))
    if (stage.current) ro.observe(stage.current)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, wall, fit])

  // mural canvas
  useEffect(() => {
    const host = canvasHost.current; if (!host) return
    let alive = true
    const show = (cv: HTMLCanvasElement, label: string) => {
      if (!alive) return
      host.innerHTML = ''
      const clone = document.createElement('canvas')
      clone.width = cv.width; clone.height = cv.height
      clone.getContext('2d')!.drawImage(cv, 0, 0)
      clone.style.width = MW + 'px'; clone.style.height = MH + 'px'; clone.style.display = 'block'
      clone.setAttribute('role', 'img')
      clone.setAttribute('aria-label', label)
      host.appendChild(clone)
    }
    if (photoMode && wPhoto) photoCanvas(wPhoto, 1.5).then(cv => show(cv, `${info.name}: photograph`)).catch(() => setPhotoMode(false))
    else show(getMural(wall, mode, { scale: 1.5 }), `${info.name}: ${MODE_LABEL[mode].short}`)
    return () => { alive = false }
  }, [wall, mode, info.name, photoMode, wPhoto])

  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; k: number; cx: number; cy: number; tx: number; ty: number } | null>(null)
  const moved = useRef(0)

  const zoomAt = (factor: number, cx: number, cy: number) => {
    setAnimate(false)
    setT(p => {
      const k = Math.min(Math.max(p.k * factor, fitK.current * 0.8), fitK.current * 8)
      const f = k / p.k
      return { k, x: cx - (cx - p.x) * f, y: cy - (cy - p.y) * f }
    })
  }
  const onWheel = (e: React.WheelEvent) => {
    const r = stage.current!.getBoundingClientRect()
    zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top)
  }
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    moved.current = 0
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const r = stage.current!.getBoundingClientRect()
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), k: t.k, cx: (a.x + b.x) / 2 - r.left, cy: (a.y + b.y) / 2 - r.top, tx: t.x, ty: t.y }
    }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId); if (!prev) return
    const cur = { x: e.clientX, y: e.clientY }
    pointers.current.set(e.pointerId, cur)
    setAnimate(false)
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()]
      const pc = pinch.current
      const k = Math.min(Math.max(pc.k * Math.hypot(a.x - b.x, a.y - b.y) / pc.d, fitK.current * 0.8), fitK.current * 8)
      const f = k / pc.k
      setT({ k, x: pc.cx - (pc.cx - pc.tx) * f, y: pc.cy - (pc.cy - pc.ty) * f })
      moved.current = 99
      return
    }
    moved.current += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y)
    setT(p => ({ ...p, x: p.x + cur.x - prev.x, y: p.y + cur.y - prev.y }))
  }
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
  }
  const pick = (id: string) => { if (moved.current < 6) setSel(id) }

  // keyboard
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (sel) setSel(undefined); else openViewer(null) }
      const i = spots.findIndex(s => s.id === sel)
      if (e.key === 'ArrowRight' || e.key === ']') setSel(spots[(i + 1) % spots.length].id)
      if (e.key === 'ArrowLeft' || e.key === '[') setSel(spots[(i - 1 + spots.length) % spots.length].id)
      if (e.key === '+' || e.key === '=') zoomAt(1.25, stage.current!.clientWidth / 2, stage.current!.clientHeight / 2)
      if (e.key === '-') zoomAt(0.8, stage.current!.clientWidth / 2, stage.current!.clientHeight / 2)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const idx = spots.findIndex(s => s.id === sel)
  const step = (d: number) => setSel(spots[(Math.max(idx, 0) + d + spots.length) % spots.length].id)

  return (
    <motion.div className="fixed inset-0 z-40 flex flex-col bg-clay-950" role="dialog" aria-modal="true" aria-label={`${info.name} — ${info.theme}`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      {/* header */}
      <header className="flex flex-wrap items-center gap-2 border-b border-bronze-400/20 px-4 py-3 sm:px-6">
        <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
          <div className="font-caps text-[13px] tracking-wide text-bronze-400">Hall of the Ambassadors · {info.name}</div>
          <h2 className="truncate font-display text-2xl font-semibold leading-tight text-sand-200 sm:text-3xl">{info.theme}</h2>
        </div>
        <nav aria-label="Walls" className="flex flex-1 gap-1 sm:flex-none">
          {WALL_ORDER.map(w => (
            <button key={w} className="btn flex-1 px-2 text-sm capitalize sm:flex-none sm:px-3" aria-pressed={w === wall} onClick={() => openViewer({ wall: w })}>{w}</button>
          ))}
        </nav>
        <CloseButton onClick={() => openViewer(null)} label="Return to the hall" />
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* stage */}
        <div className="relative flex h-[50vh] flex-none flex-col lg:h-auto lg:min-h-0 lg:flex-1">
          <div className="relative min-h-0 flex-1">
          <div ref={stage} className="absolute inset-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
            onWheel={onWheel} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
            onDoubleClick={e => { const r = stage.current!.getBoundingClientRect(); zoomAt(1.8, e.clientX - r.left, e.clientY - r.top) }}>
            <div className="absolute left-0 top-0 origin-top-left shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]"
              style={{ width: MW, height: MH, transform: `translate(${t.x}px, ${t.y}px) scale(${t.k})`, transition: animate ? 'transform .7s cubic-bezier(.2,.7,.2,1)' : 'none' }}>
              <div ref={canvasHost} />
              <svg className="absolute inset-0" width={MW} height={MH} viewBox={`0 0 ${MW} ${MH}`}>
                {!photoMode && selected && (
                  <path fillRule="evenodd" fill="rgba(10,6,4,.62)"
                    d={`M0 0H${MW}V${MH}H0Z M${selected.x * MW} ${selected.y * MH}h${selected.w * MW}v${selected.h * MH}h${-selected.w * MW}Z`} />
                )}
                {spots.map((s, i) => {
                  const on = s.id === sel, hv = s.id === hover
                  if (photoMode || (!showSpots && !on)) return null
                  return (
                    <g key={s.id} role="button" tabIndex={0} aria-label={s.title} className="cursor-pointer outline-none"
                      onPointerUp={() => pick(s.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setSel(s.id) }}
                      onPointerEnter={() => setHover(s.id)} onPointerLeave={() => setHover(null)}>
                      <rect x={s.x * MW} y={s.y * MH} width={s.w * MW} height={s.h * MH} fill={hv && !on ? 'rgba(255,208,138,.08)' : 'transparent'}
                        stroke={on ? '#ffd08a' : hv ? 'rgba(255,208,138,.9)' : 'rgba(255,230,190,.35)'} strokeWidth={(on ? 3 : 2) / t.k}
                        strokeDasharray={on ? undefined : `${8 / t.k} ${6 / t.k}`} />
                      {!on && (
                        <g transform={`translate(${s.x * MW + 14 / t.k}, ${s.y * MH + 14 / t.k}) scale(${1 / t.k})`}>
                          <circle r={13} fill={s.evidence === 'lost' ? '#8c8072' : '#c08a4a'} stroke="#1c140e" strokeWidth={2} />
                          <text textAnchor="middle" dy={5} fontSize={14} fontWeight={700} fill="#140d08">{i + 1}</text>
                        </g>
                      )}
                    </g>
                  )
                })}
              </svg>
            </div>
          </div>

          <p className="pointer-events-none absolute left-3 top-3 hidden max-w-[min(560px,80%)] rounded-sm bg-clay-950/70 px-2 py-1 text-[13px] text-sand-400 sm:block">
            {photoMode && wPhoto ? `Photograph: ${wPhoto.author} · ${wPhoto.license}. Hotspots are hidden because they are placed on the schematic rendering.` : `${MODE_LABEL[mode].long}. Schematic rendering from published descriptions — not a photograph.`}
          </p>
          </div>
          {/* stage controls */}
          <div className="flex flex-wrap items-end justify-between gap-2 border-t border-bronze-400/15 p-2 lg:pointer-events-none lg:absolute lg:inset-x-3 lg:bottom-3 lg:border-0 lg:p-0">
            <div className="pointer-events-auto panel flex flex-wrap gap-1 p-1" role="radiogroup" aria-label="Rendering">
              {MODES.map(m => (
                <button key={m} role="radio" aria-checked={!photoMode && m === mode} aria-pressed={!photoMode && m === mode} className="btn px-3 text-sm" title={MODE_LABEL[m].long} onClick={() => { setPhotoMode(false); setMode(m) }}>
                  {MODE_LABEL[m].short}
                </button>
              ))}
              {wPhoto && (
                <button role="radio" aria-checked={photoMode} aria-pressed={photoMode} className="btn px-3 text-sm" title="Real photograph of this wall" onClick={() => setPhotoMode(true)}>Photograph</button>
              )}
            </div>
            <div className="pointer-events-auto panel flex gap-1 p-1">
              <button className="btn w-11 text-lg" aria-label="Zoom in" onClick={() => zoomAt(1.3, stage.current!.clientWidth / 2, stage.current!.clientHeight / 2)}>+</button>
              <button className="btn w-11 text-lg" aria-label="Zoom out" onClick={() => zoomAt(0.77, stage.current!.clientWidth / 2, stage.current!.clientHeight / 2)}>−</button>
              <button className="btn px-3 text-sm" onClick={() => { setSel(undefined); fit() }}>Full mural</button>
              <button className="btn px-3 text-sm" aria-pressed={showSpots} onClick={() => setShowSpots(v => !v)}>Hotspots</button>
            </div>
          </div>
        </div>

        {/* information panel */}
        <aside className="scroll-thin min-h-0 flex-1 overflow-y-auto border-t border-bronze-400/20 bg-clay-900/95 lg:max-h-none lg:w-[420px] lg:border-l lg:border-t-0" aria-live="polite">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div key={selected.id} className="space-y-4 p-5" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-caps text-[13px] text-bronze-400">Detail {idx + 1} of {spots.length}</span>
                  <div className="flex gap-1">
                    <button className="btn w-11" aria-label="Previous detail" onClick={() => step(-1)}>‹</button>
                    <button className="btn w-11" aria-label="Next detail" onClick={() => step(1)}>›</button>
                  </div>
                </div>
                <h3 className="font-display text-3xl font-semibold leading-tight text-sand-200 [text-wrap:balance]">{selected.title}</h3>
                <EvidenceBadge e={selected.evidence} compact />
                <div className="flex justify-center rounded-sm border border-bronze-400/30 bg-clay-950"><Crop h={selected} mode={mode} className="max-h-[280px] max-w-full" /></div>
                <PhotoStrip photos={photosForHotspot(photos, selected.id)} />
                <section>
                  <h4 className="font-caps text-[13px] text-bronze-400">What you see</h4>
                  <p className="mt-1 text-[16px] leading-relaxed text-sand-300">{selected.visible}</p>
                </section>
                <section>
                  <h4 className="font-caps text-[13px] text-bronze-400">Historical context</h4>
                  <p className="mt-1 text-[16px] leading-relaxed text-sand-200">{selected.context}</p>
                </section>
                <div className="flex flex-wrap gap-1.5">
                  {selected.categories.map(c => <span key={c} className="rounded-sm bg-turq-600/25 px-2 py-0.5 text-[13px] capitalize text-turq-400">{c}</span>)}
                </div>
                <section>
                  <h4 className="font-caps text-[13px] text-bronze-400">Sources</h4>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] text-sand-400">{selected.sources.map(s => <li key={s}>{s}</li>)}</ul>
                </section>
                <button className="btn w-full px-4" onClick={() => { setSel(undefined); fit() }}>← Return to the complete mural</button>
              </motion.div>
            ) : (
              <motion.div key="wall" className="space-y-4 p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <p className="text-[16px] leading-relaxed text-sand-200">{info.summary}</p>
                <p className="text-[15px] leading-relaxed text-sand-400"><span className="font-caps text-[13px] text-bronze-400">Preservation · </span>{info.preservation}</p>
                <PhotoStrip photos={wallPhotos} label="Original photographs of this wall" />
                <ol className="space-y-1">
                  {spots.map((s, i) => (
                    <li key={s.id}>
                      <button className="btn flex w-full items-center gap-3 px-3 text-left" onClick={() => setSel(s.id)}>
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-bronze-500 text-sm font-bold text-clay-950">{i + 1}</span>
                        <span className="flex-1">{s.title}</span>
                        <span className="h-2 w-2 rounded-full" style={{ background: s.evidence === 'lost' ? '#a7998a' : s.evidence === 'surviving' ? '#7fb3a6' : s.evidence === 'debated' ? '#d6a44f' : '#d97c4f' }} />
                      </button>
                    </li>
                  ))}
                </ol>
                <p className="text-[13px] text-sand-400">Drag to pan · scroll or pinch to zoom · ← → to step through details · Esc to close</p>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </motion.div>
  )
}
