import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { getMural, MH, MW } from '../art/murals'
import { HOTSPOTS, hotspotsFor } from '../data/content'
import { COMPARE } from '../data/compare'
import { photoCanvas, photosForHotspot, usePhotos, wallPhoto } from '../data/photos'
import { PHOTO_SPOTS, photoRectToMural } from '../data/photoSpots'
import type { Category, Evidence, RenderMode, WallId } from '../data/types'
import { T, Tx, useI18n, type Pack } from '../i18n'
import { useStore, type ViewerState } from '../store'
import { ListenButton } from './Guide'
import { PhotoStrip } from './Photos'
import { CloseButton, Crop, EvidenceBadge } from './ui'

const MODES: RenderMode[] = ['surviving', 'documentation', 'reconstruction']
const WALL_ORDER: WallId[] = ['west', 'south', 'north', 'east']

/** A clickable area in the viewer, from either the schematic hotspots or the photo spots */
export interface Spot {
  id: string
  x: number; y: number; w: number; h: number
  title: (p: Pack) => string
  visible: (p: Pack) => string
  context?: (p: Pack) => string
  evidence: Evidence
  categories: Category[]
  sources: string[]
  nkey?: string
  link?: string
}

export function schematicSpots(wall: WallId): Spot[] {
  return hotspotsFor(wall).map(h => ({
    id: h.id, x: h.x, y: h.y, w: h.w, h: h.h,
    title: p => p.hs[h.id].title, visible: p => p.hs[h.id].visible, context: p => p.hs[h.id].context,
    evidence: h.evidence, categories: h.categories, sources: h.sources, nkey: h.id, link: h.id,
  }))
}

export function photoSpots(wall: WallId, pw: number, ph: number): Spot[] {
  return PHOTO_SPOTS[wall].map(s => {
    const r = photoRectToMural(s, pw, ph, MW, MH)
    const hs = s.link ? HOTSPOTS.find(h => h.id === s.link) : undefined
    return {
      id: s.id, ...r, evidence: s.evidence,
      title: (p: Pack) => (s.link ? p.hs[s.link].title : p.ps[s.ps!].title),
      visible: (p: Pack) => (s.link ? p.ui.photoSpotNote : p.ps[s.ps!].text),
      context: s.link ? ((p: Pack) => p.hs[s.link!].context) : undefined,
      categories: hs?.categories ?? [], sources: hs?.sources ?? [], nkey: s.link, link: s.link,
    }
  }).sort((a, b) => a.w * a.h - b.w * b.h)
}

export default function MuralViewer({ v: viewer }: { v: ViewerState }) {
  const { openViewer, mode: globalMode, wallPhotos: globalPhotos, openCompare, setPanel } = useStore()
  const { t, P, lang } = useI18n()
  const wall = viewer.wall
  const [mode, setMode] = useState<RenderMode>(globalMode)
  const photos = usePhotos()
  const wPhoto = wallPhoto(photos, wall)
  const cmp = COMPARE[wall]
  const hasCompare = !!cmp && photos.some(p => p.id === cmp.restored) && photos.some(p => p.id === cmp.today)
  // open on the photograph, unless the requested detail has no marked place on it yet
  const onPhoto = !viewer.hotspot || PHOTO_SPOTS[wall].some(s => s.link === viewer.hotspot || s.id === viewer.hotspot)
  const want = globalPhotos && onPhoto
  const [photoMode, setPhotoMode] = useState(want && !!wPhoto)
  useEffect(() => { if (!wPhoto) setPhotoMode(false); else setPhotoMode(want) }, [wPhoto, want, viewer])
  const [photoCv, setPhotoCv] = useState<HTMLCanvasElement | null>(null)
  useEffect(() => {
    let alive = true
    setPhotoCv(null)
    if (photoMode && wPhoto) photoCanvas(wPhoto, 1.5).then(cv => alive && setPhotoCv(cv)).catch(() => alive && setPhotoMode(false))
    return () => { alive = false }
  }, [photoMode, wPhoto])

  const spots = useMemo(() => (photoMode && wPhoto ? photoSpots(wall, wPhoto.width, wPhoto.height) : schematicSpots(wall)), [photoMode, wPhoto, wall])
  const order = useMemo(() => [...spots].sort((a, b) => a.x - b.x), [spots])

  // initial selection may be a hotspot id; in photo mode map it to a linked photo spot
  const pick0 = (id?: string) => id && (spots.find(s => s.id === id) ?? spots.find(s => s.link === id))?.id
  const [sel, setSel] = useState<string | undefined>(pick0(viewer.hotspot))
  useEffect(() => { setSel(pick0(viewer.hotspot)) }, [viewer]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { setSel(s => (s && spots.some(x => x.id === s) ? s : undefined)) }, [spots])
  const selected = spots.find(s => s.id === sel)
  const [showSpots, setShowSpots] = useState(true)
  const [hover, setHover] = useState<string | null>(null)
  const wallPhotosList = useMemo(() => photos.filter(p => p.wall === wall || p.hotspots.some(h => HOTSPOTS.some(x => x.id === h && x.wall === wall))), [photos, wall])

  // ── zoom / pan ──
  const stage = useRef<HTMLDivElement>(null)
  const canvasHost = useRef<HTMLDivElement>(null)
  const [tf, setTf] = useState({ k: 0.5, x: 0, y: 0 })
  const [animate, setAnimate] = useState(false)
  const fitK = useRef(0.5)

  const fit = useCallback((target?: { x: number; y: number; w: number; h: number }) => {
    const el = stage.current; if (!el) return
    const W = el.clientWidth, H = el.clientHeight
    const k0 = Math.min(W / MW, H / MH) * 0.96
    fitK.current = k0
    setAnimate(true)
    if (!target) { setTf({ k: k0, x: (W - MW * k0) / 2, y: (H - MH * k0) / 2 }); return }
    const rw = target.w * MW, rh = target.h * MH
    const k = Math.min(Math.max(Math.min((W * 0.72) / rw, (H * 0.78) / rh), k0), k0 * 6)
    const cx = (target.x + target.w / 2) * MW, cy = (target.y + target.h / 2) * MH
    setTf({ k, x: W / 2 - cx * k, y: H / 2 - cy * k })
  }, [])

  useLayoutEffect(() => {
    fit(selected)
    const ro = new ResizeObserver(() => fit(selected))
    if (stage.current) ro.observe(stage.current)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sel, wall, fit, photoMode])

  useEffect(() => {
    const host = canvasHost.current; if (!host) return
    const cv = photoMode ? photoCv : getMural(wall, mode, { scale: 1.5, lang })
    if (!cv) return
    host.innerHTML = ''
    const clone = document.createElement('canvas')
    clone.width = cv.width; clone.height = cv.height
    clone.getContext('2d')!.drawImage(cv, 0, 0)
    clone.style.width = MW + 'px'; clone.style.height = MH + 'px'; clone.style.display = 'block'
    clone.setAttribute('role', 'img')
    clone.setAttribute('aria-label', `${P.walls[wall].name}: ${photoMode ? t('photograph') : P.modes[mode].short}`)
    host.appendChild(clone)
  }, [wall, mode, photoMode, photoCv, lang, P, t])

  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; k: number; cx: number; cy: number; tx: number; ty: number } | null>(null)
  const moved = useRef(0)
  const zoomAt = (factor: number, cx: number, cy: number) => {
    setAnimate(false)
    setTf(p => {
      const k = Math.min(Math.max(p.k * factor, fitK.current * 0.8), fitK.current * 8)
      const f = k / p.k
      return { k, x: cx - (cx - p.x) * f, y: cy - (cy - p.y) * f }
    })
  }
  const centre = () => [stage.current!.clientWidth / 2, stage.current!.clientHeight / 2] as const
  const onWheel = (e: React.WheelEvent) => { const r = stage.current!.getBoundingClientRect(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top) }
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    moved.current = 0
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      const r = stage.current!.getBoundingClientRect()
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), k: tf.k, cx: (a.x + b.x) / 2 - r.left, cy: (a.y + b.y) / 2 - r.top, tx: tf.x, ty: tf.y }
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
      setTf({ k, x: pc.cx - (pc.cx - pc.tx) * f, y: pc.cy - (pc.cy - pc.ty) * f })
      moved.current = 99
      return
    }
    moved.current += Math.abs(cur.x - prev.x) + Math.abs(cur.y - prev.y)
    setTf(p => ({ ...p, x: p.x + cur.x - prev.x, y: p.y + cur.y - prev.y }))
  }
  const onPointerUp = (e: React.PointerEvent) => { pointers.current.delete(e.pointerId); if (pointers.current.size < 2) pinch.current = null }
  const pick = (id: string) => { if (moved.current < 6) setSel(id) }

  const idx = order.findIndex(s => s.id === sel)
  const step = (d: number) => setSel(order[(Math.max(idx, 0) + d + order.length) % order.length]?.id)
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (sel) setSel(undefined); else openViewer(null) }
      if (e.key === 'ArrowRight' || e.key === ']') step(1)
      if (e.key === 'ArrowLeft' || e.key === '[') step(-1)
      if (e.key === '+' || e.key === '=') zoomAt(1.25, ...centre())
      if (e.key === '-') zoomAt(0.8, ...centre())
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const evColor = (e: Evidence) => (e === 'lost' ? '#a7998a' : e === 'surviving' ? '#7fb3a6' : e === 'debated' ? '#d6a44f' : '#d97c4f')

  return (
    <motion.div className="fixed inset-0 z-40 flex flex-col bg-clay-950" role="dialog" aria-modal="true" aria-label={`${P.walls[wall].name} — ${P.walls[wall].theme}`}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
      <header className="flex flex-wrap items-center gap-2 border-b border-bronze-400/20 px-4 py-3 sm:px-6">
        <div className="min-w-0 basis-full sm:basis-auto sm:flex-1">
          <div className="font-caps text-[13px] tracking-wide text-bronze-400"><T k="hallOf" inline /> · <Tx get={p => p.walls[wall].name} inline /></div>
          <h2 className="font-display text-2xl font-semibold leading-tight text-sand-200 sm:text-3xl"><Tx get={p => p.walls[wall].theme} /></h2>
        </div>
        <nav aria-label="Walls" className="flex flex-1 gap-1 sm:flex-none">
          {WALL_ORDER.map(w => (
            <button key={w} className="btn flex-1 px-2 text-sm sm:flex-none sm:px-3" aria-pressed={w === wall} onClick={() => openViewer({ wall: w })}>{P.walls[w].name.split(' ')[0]}</button>
          ))}
        </nav>
        <CloseButton onClick={() => openViewer(null)} label={t('returnHall')} />
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div className="relative flex h-[50vh] flex-none flex-col lg:h-auto lg:min-h-0 lg:flex-1">
          <div className="relative min-h-0 flex-1">
            <div ref={stage} className="absolute inset-0 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
              onWheel={onWheel} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
              onDoubleClick={e => { const r = stage.current!.getBoundingClientRect(); zoomAt(1.8, e.clientX - r.left, e.clientY - r.top) }}>
              <div className="absolute left-0 top-0 origin-top-left shadow-[0_30px_80px_-20px_rgba(0,0,0,.9)]"
                style={{ width: MW, height: MH, transform: `translate(${tf.x}px, ${tf.y}px) scale(${tf.k})`, transition: animate ? 'transform .7s cubic-bezier(.2,.7,.2,1)' : 'none' }}>
                <div ref={canvasHost} />
                <svg className="absolute inset-0" width={MW} height={MH} viewBox={`0 0 ${MW} ${MH}`}>
                  {selected && <path fillRule="evenodd" fill="rgba(10,6,4,.62)" d={`M0 0H${MW}V${MH}H0Z M${selected.x * MW} ${selected.y * MH}h${selected.w * MW}v${selected.h * MH}h${-selected.w * MW}Z`} />}
                  {order.map((s, i) => {
                    const on = s.id === sel, hv = s.id === hover
                    if (!showSpots && !on) return null
                    return (
                      <g key={s.id} role="button" tabIndex={0} aria-label={s.title(P)} className="cursor-pointer outline-none"
                        onPointerUp={() => pick(s.id)} onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') setSel(s.id) }}
                        onPointerEnter={() => setHover(s.id)} onPointerLeave={() => setHover(null)}>
                        <rect x={s.x * MW} y={s.y * MH} width={s.w * MW} height={s.h * MH} fill={hv && !on ? 'rgba(255,208,138,.08)' : 'transparent'}
                          stroke={on ? '#ffd08a' : hv ? 'rgba(255,208,138,.9)' : 'rgba(255,230,190,.45)'} strokeWidth={(on ? 3 : 2) / tf.k}
                          strokeDasharray={on ? undefined : `${8 / tf.k} ${6 / tf.k}`} />
                        {!on && (
                          <g transform={`translate(${s.x * MW + 14 / tf.k}, ${s.y * MH + 14 / tf.k}) scale(${1 / tf.k})`}>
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
            <p className="pointer-events-none absolute left-3 top-3 hidden max-w-[min(600px,80%)] rounded-sm bg-clay-950/75 px-2 py-1 text-[13px] text-sand-400 sm:block">
              {photoMode && wPhoto ? t('photoModeNote', { author: wPhoto.author, license: wPhoto.license }) : `${P.modes[mode].long}. ${t('schematicNote')}`}
            </p>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-2 border-t border-bronze-400/15 p-2 lg:pointer-events-none lg:absolute lg:inset-x-3 lg:bottom-3 lg:border-0 lg:p-0">
            <div className="pointer-events-auto panel flex flex-wrap gap-1 p-1" role="radiogroup">
              {MODES.map(m => (
                <button key={m} role="radio" aria-checked={!photoMode && m === mode} aria-pressed={!photoMode && m === mode} className="btn px-3 text-sm" title={P.modes[m].long} onClick={() => { setPhotoMode(false); setMode(m) }}>{P.modes[m].short}</button>
              ))}
              {wPhoto && <button role="radio" aria-checked={photoMode} aria-pressed={photoMode} className="btn px-3 text-sm" onClick={() => setPhotoMode(true)}>{t('photograph')}</button>}
              {hasCompare && <button className="btn px-3 text-sm" onClick={() => openCompare(wall)}>⇆ {t('cmpOpen')}</button>}
            </div>
            <div className="pointer-events-auto panel flex gap-1 p-1">
              <button className="btn w-11 text-lg" aria-label={t('zoomIn')} onClick={() => zoomAt(1.3, ...centre())}>+</button>
              <button className="btn w-11 text-lg" aria-label={t('zoomOut')} onClick={() => zoomAt(0.77, ...centre())}>−</button>
              <button className="btn px-3 text-sm" onClick={() => { setSel(undefined); fit() }}>{t('fullMural')}</button>
              <button className="btn px-3 text-sm" aria-pressed={showSpots} onClick={() => setShowSpots(v => !v)}>{t('hotspots')}</button>
            </div>
          </div>
        </div>

        <aside className="scroll-thin min-h-0 flex-1 overflow-y-auto border-t border-bronze-400/20 bg-clay-900/95 lg:w-[440px] lg:flex-none lg:border-l lg:border-t-0" aria-live="polite">
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div key={selected.id} className="space-y-4 p-5" initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.25 }}>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-caps text-[13px] text-bronze-400"><T k="detailOf" vars={{ n: idx + 1, m: order.length }} inline /></span>
                  <div className="flex gap-1">
                    {selected.nkey && <ListenButton nkey={selected.nkey} />}
                    <button className="btn w-11" aria-label={t('prev')} onClick={() => step(-1)}>‹</button>
                    <button className="btn w-11" aria-label={t('next')} onClick={() => step(1)}>›</button>
                  </div>
                </div>
                <h3 className="font-display text-3xl font-semibold leading-tight text-sand-200 [text-wrap:balance]"><Tx get={selected.title} /></h3>
                <EvidenceBadge e={selected.evidence} compact />
                <div className="flex justify-center rounded-sm border border-bronze-400/30 bg-clay-950">
                  <Crop rect={selected} wall={wall} mode={mode} src={photoMode ? photoCv : null} className="max-h-[280px] max-w-full" label={t('magnified')} />
                </div>
                {selected.link === 'w-inscription' && <button className="btn w-full justify-center px-4 py-2" onClick={() => { openViewer(null); setPanel('inscription') }}>📜 {t('inOpen')}</button>}
                {selected.link === 'w-inscription' && <button className="btn w-full justify-center px-4 py-2" onClick={() => { openViewer(null); setPanel('sogdian') }}>𐼼 {t('sgOpen')}</button>}
                {!photoMode && selected.link && <PhotoStrip photos={photosForHotspot(photos, selected.link)} />}
                <section>
                  <h4 className="font-caps text-[13px] text-bronze-400"><T k="whatYouSee" inline /></h4>
                  <p className="mt-1 text-[16px] leading-relaxed text-sand-300"><Tx get={selected.visible} /></p>
                </section>
                {selected.context && (
                  <section>
                    <h4 className="font-caps text-[13px] text-bronze-400"><T k="context" inline /></h4>
                    <p className="mt-1 text-[16px] leading-relaxed text-sand-200"><Tx get={selected.context} /></p>
                  </section>
                )}
                {selected.categories.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {selected.categories.map(c => <span key={c} className="rounded-sm bg-turq-600/25 px-2 py-0.5 text-[13px] text-turq-400">{P.ui[`cat_${c}` as const]}</span>)}
                  </div>
                )}
                {(selected.sources.length > 0 || (photoMode && wPhoto)) && (
                  <section>
                    <h4 className="font-caps text-[13px] text-bronze-400">{t('sources')}</h4>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-[13px] text-sand-400">
                      {photoMode && wPhoto && <li>{t('photoBy')}: {wPhoto.author} · {wPhoto.license} · Wikimedia Commons</li>}
                      {selected.sources.map(s => <li key={s}>{s}</li>)}
                    </ul>
                  </section>
                )}
                <button className="btn w-full px-4" onClick={() => { setSel(undefined); fit() }}><T k="returnFull" inline /></button>
              </motion.div>
            ) : (
              <motion.div key="wall" className="space-y-4 p-5" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <p className="text-[16px] leading-relaxed text-sand-200"><Tx get={p => p.walls[wall].summary} /></p>
                <p className="text-[15px] leading-relaxed text-sand-400"><span className="font-caps text-[13px] text-bronze-400">{t('preservation')} · </span><Tx get={p => p.walls[wall].preservation} /></p>
                {!photoMode && <PhotoStrip photos={wallPhotosList} label={t('ofThisWall')} />}
                <ol className="space-y-1">
                  {order.map((s, i) => (
                    <li key={s.id}>
                      <button className="btn flex w-full items-center gap-3 px-3 py-1 text-left" onClick={() => setSel(s.id)}>
                        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-bronze-500 text-sm font-bold text-clay-950">{i + 1}</span>
                        <span className="flex-1"><Tx get={s.title} inline /></span>
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: evColor(s.evidence) }} />
                      </button>
                    </li>
                  ))}
                </ol>
                <p className="text-[13px] text-sand-400">{t('controlsHint')}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </aside>
      </div>
    </motion.div>
  )
}
