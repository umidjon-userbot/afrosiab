import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { HOTSPOTS, WALLS } from '../data/content'
import { usePhotos, type Photo } from '../data/photos'
import { useStore } from '../store'
import { Sheet } from './Overlays'
import { CloseButton } from './ui'

export function Credit({ p, short }: { p: Photo; short?: boolean }) {
  return (
    <p className="text-[13px] leading-snug text-sand-400">
      Photo: {p.author}
      {' · '}
      {p.licenseUrl ? <a className="underline decoration-bronze-400/50 underline-offset-2 hover:text-sand-200" href={p.licenseUrl} target="_blank" rel="noreferrer">{p.license}</a> : p.license}
      {!short && <>{' · '}<a className="underline decoration-bronze-400/50 underline-offset-2 hover:text-sand-200" href={p.page} target="_blank" rel="noreferrer">Wikimedia Commons</a></>}
    </p>
  )
}

/** Thumbnails of original photographs for one hotspot (or a list) */
export function PhotoStrip({ photos, label = 'Original photographs' }: { photos: Photo[]; label?: string }) {
  const { openLightbox } = useStore()
  if (!photos.length) return null
  return (
    <section>
      <h4 className="font-caps text-[13px] text-bronze-400">{label}</h4>
      <ul className="scroll-thin mt-2 flex gap-2 overflow-x-auto pb-1">
        {photos.map(p => (
          <li key={p.id} className="shrink-0">
            <button onClick={() => openLightbox(p)} className="group block overflow-hidden rounded-sm border border-bronze-400/30 hover:border-bronze-400" title={p.title}>
              <img src={p.src} alt={p.title} loading="lazy" className="h-28 w-auto max-w-[220px] object-cover transition duration-500 group-hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-1 text-[13px] text-sand-400">Real photographs of the murals in the Afrasiab Museum. Click to enlarge and see the credit.</p>
    </section>
  )
}

export function Lightbox({ p }: { p: Photo }) {
  const { openLightbox, openViewer } = useStore()
  const box = useRef<HTMLDivElement>(null)
  const [t, setT] = useState({ k: 1, x: 0, y: 0 })
  const last = useRef<{ x: number; y: number } | null>(null)
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopImmediatePropagation(); openLightbox(null) } }
    window.addEventListener('keydown', k, true); return () => window.removeEventListener('keydown', k, true)
  }, [openLightbox])
  useEffect(() => setT({ k: 1, x: 0, y: 0 }), [p])
  const zoom = (f: number, cx: number, cy: number) => setT(o => {
    const k = Math.min(8, Math.max(1, o.k * f)); const r = k / o.k
    return k === 1 ? { k: 1, x: 0, y: 0 } : { k, x: cx - (cx - o.x) * r, y: cy - (cy - o.y) * r }
  })
  const spots = HOTSPOTS.filter(h => p.hotspots.includes(h.id))
  return (
    <motion.div className="fixed inset-0 z-[60] flex flex-col bg-clay-950/95 lg:flex-row" role="dialog" aria-modal="true" aria-label={p.title}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div ref={box} className="relative min-h-0 flex-1 cursor-grab touch-none overflow-hidden active:cursor-grabbing"
        onWheel={e => { const r = box.current!.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) }}
        onPointerDown={e => { (e.target as Element).setPointerCapture(e.pointerId); last.current = { x: e.clientX, y: e.clientY } }}
        onPointerMove={e => { if (!last.current || t.k === 1) return; const dx = e.clientX - last.current.x, dy = e.clientY - last.current.y; last.current = { x: e.clientX, y: e.clientY }; setT(o => ({ ...o, x: o.x + dx, y: o.y + dy })) }}
        onPointerUp={() => (last.current = null)}
        onDoubleClick={e => { const r = box.current!.getBoundingClientRect(); zoom(t.k > 1 ? 0 : 2.5, e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2) }}>
        <img src={p.src} alt={p.title} draggable={false}
          className="absolute left-1/2 top-1/2 max-h-[calc(100%-32px)] max-w-[calc(100%-32px)] select-none"
          style={{ transform: `translate(calc(-50% + ${t.x}px), calc(-50% + ${t.y}px)) scale(${t.k})` }} />
        <div className="absolute bottom-3 left-3 flex gap-1">
          <button className="btn w-11 text-lg" aria-label="Zoom in" onClick={() => zoom(1.4, 0, 0)}>+</button>
          <button className="btn w-11 text-lg" aria-label="Zoom out" onClick={() => zoom(0.7, 0, 0)}>−</button>
          <button className="btn px-3 text-sm" onClick={() => setT({ k: 1, x: 0, y: 0 })}>Fit</button>
        </div>
      </div>
      <aside className="scroll-thin max-h-[42vh] space-y-3 overflow-y-auto border-t border-bronze-400/20 bg-clay-900 p-5 lg:max-h-none lg:w-[380px] lg:border-l lg:border-t-0">
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <div className="font-caps text-[13px] text-bronze-400">Original photograph</div>
            <h3 className="font-display text-2xl font-semibold leading-tight text-sand-200">{p.title}</h3>
          </div>
          <CloseButton onClick={() => openLightbox(null)} />
        </div>
        {p.description && <p className="text-[15px] leading-relaxed text-sand-300">{p.description}</p>}
        <Credit p={p} />
        {p.credit && <p className="text-[13px] text-sand-400">Source: {p.credit}</p>}
        {spots.length > 0 && (
          <div className="space-y-1">
            <div className="font-caps text-[13px] text-bronze-400">Shown on the mural</div>
            {spots.map(h => (
              <button key={h.id} className="btn w-full px-3 text-left text-[15px]" onClick={() => { openLightbox(null); openViewer({ wall: h.wall, hotspot: h.id }) }}>
                {WALLS[h.wall].name} · {h.title} →
              </button>
            ))}
          </div>
        )}
        <p className="text-[13px] text-sand-400">The link between a photo and a detail is matched from the photo’s Commons title and description; check the caption if in doubt.</p>
      </aside>
    </motion.div>
  )
}

export function PhotoGallery() {
  const { setPanel, openLightbox } = useStore()
  const photos = usePhotos()
  return (
    <Sheet title="The paintings as they are" kicker="Original photographs" onClose={() => setPanel(null)} wide>
      {photos.length === 0 ? (
        <div className="space-y-2 p-6 text-[16px] text-sand-300">
          <p>No photographs are loaded in this copy of the museum.</p>
          <p className="text-[14px] text-sand-400">The GitHub Pages version downloads freely licensed photographs from Wikimedia Commons when it is built. When running locally, use <code className="text-sand-200">npm run photos</code>. This preview cannot load outside images.</p>
        </div>
      ) : (
        <>
          <p className="px-5 pt-4 text-[15px] text-sand-300">{photos.length} photographs from Wikimedia Commons, each with its photographer and licence. Public-domain artworks photographed faithfully are treated as public domain on Commons; others are under Creative Commons licences.</p>
          <ul className="columns-1 gap-3 p-5 sm:columns-2 lg:columns-3">
            {photos.map(p => (
              <li key={p.id} className="mb-3 break-inside-avoid">
                <button onClick={() => openLightbox(p)} className="group block w-full overflow-hidden rounded-sm border border-bronze-400/25 bg-clay-900 text-left hover:border-bronze-400/70">
                  <img src={p.src} alt={p.title} loading="lazy" className="w-full transition duration-500 group-hover:scale-[1.03]" />
                  <div className="space-y-1 p-3">
                    <div className="font-display text-lg font-semibold leading-tight text-sand-200">{p.title}</div>
                    <Credit p={p} short />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  )
}
