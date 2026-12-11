import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getMural, MH, MW } from '../art/murals'
import { EVIDENCE_LABEL, HOTSPOTS, TIMELINE, WALLS } from '../data/content'
import type { Category, Evidence, WallId } from '../data/types'
import { useStore } from '../store'
import { CloseButton, Crop, EvidenceBadge, MODE_LABEL } from './ui'

export function Sheet({ title, kicker, onClose, children, wide }: { title: string; kicker: string; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <motion.div className="fixed inset-0 z-30 flex items-end justify-center bg-clay-950/60 sm:items-center sm:p-6" onClick={onClose}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.section role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}
        className={`panel flex max-h-[88vh] w-full flex-col ${wide ? 'max-w-[1240px]' : 'max-w-[880px]'}`}
        initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }} transition={{ type: 'spring', damping: 26, stiffness: 220 }}>
        <header className="flex items-start gap-3 border-b border-bronze-400/20 px-5 py-4">
          <div className="flex-1">
            <div className="font-caps text-[13px] text-bronze-400">{kicker}</div>
            <h2 className="font-display text-3xl font-semibold leading-tight text-sand-200">{title}</h2>
          </div>
          <CloseButton onClick={onClose} />
        </header>
        <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">{children}</div>
      </motion.section>
    </motion.div>
  )
}

// ───────────────────────── Timeline ─────────────────────────
const CERT: Record<string, { label: string; color: string }> = {
  established: { label: 'Established date', color: '#7fb3a6' },
  approximate: { label: 'Approximate', color: '#d6a44f' },
  debated: { label: 'Debated', color: '#d97c4f' },
}
const ERA: Record<string, string> = { ancient: 'Ancient Marakanda', sogdian: 'Sogdian Samarkand', medieval: 'Islamic & Mongol eras', discovery: 'Discovery & study', museum: 'Museum & conservation' }

export function TimelineOverlay() {
  const { setPanel } = useStore()
  const sorted = useMemo(() => [...TIMELINE].sort((a, b) => a.sortYear - b.sortYear), [])
  const [active, setActive] = useState(sorted[3].id)
  const track = useRef<HTMLOListElement>(null)
  const cur = sorted.find(e => e.id === active)!
  const go = (d: number) => {
    const i = sorted.findIndex(e => e.id === active)
    const n = sorted[Math.min(sorted.length - 1, Math.max(0, i + d))]
    setActive(n.id)
    document.getElementById(`tl-${n.id}`)?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  })
  return (
    <Sheet title="Two and a half thousand years on one mound" kicker="Timeline" onClose={() => setPanel(null)} wide>
      <div className="relative px-2 pt-6">
        <div className="pointer-events-none absolute inset-x-0 top-[78px] h-px bg-bronze-400/40" />
        <ol ref={track} className="scroll-thin flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-4">
          {sorted.map((e, i) => {
            const newEra = i === 0 || sorted[i - 1].era !== e.era
            return (
              <li key={e.id} id={`tl-${e.id}`} className="w-[160px] shrink-0 snap-center">
                <div className="h-6 font-caps text-[13px] text-turq-400">{newEra ? ERA[e.era] : ''}</div>
                <button onClick={() => setActive(e.id)} aria-pressed={e.id === active}
                  className={`group mt-2 flex w-full flex-col items-start gap-2 rounded-sm p-2 text-left transition ${e.id === active ? 'bg-bronze-400/15' : 'hover:bg-bronze-400/10'}`}>
                  <span className="h-4 w-4 rotate-45 border-2" style={{ borderColor: CERT[e.certainty].color, background: e.id === active ? CERT[e.certainty].color : '#1c140e' }} />
                  <span className="whitespace-nowrap font-display text-xl font-semibold text-sand-200">{e.date}</span>
                  <span className="text-[14px] leading-snug text-sand-400">{e.title}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <motion.article key={cur.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 border-t border-bronze-400/20 p-5 md:grid-cols-[1fr_280px]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-4xl font-semibold text-sand-200">{cur.date}</span>
            <span className="rounded-sm border px-2 py-1 text-[13px]" style={{ color: CERT[cur.certainty].color, borderColor: CERT[cur.certainty].color + '88' }}>{CERT[cur.certainty].label}</span>
          </div>
          <h3 className="mt-2 font-display text-2xl text-sand-200">{cur.title}</h3>
          <p className="mt-2 max-w-[62ch] text-[16px] leading-relaxed text-sand-300">{cur.text}</p>
        </div>
        <div className="space-y-3 text-[13px] text-sand-400">
          <div><span className="font-caps text-bronze-400">Source · </span>{cur.source}</div>
          <div className="flex gap-1">
            <button className="btn flex-1" onClick={() => go(-1)}>← Earlier</button>
            <button className="btn flex-1" onClick={() => go(1)}>Later →</button>
          </div>
        </div>
      </motion.article>
    </Sheet>
  )
}

// ───────────────────────── Daily life ─────────────────────────
const FILTERS: { id: Category; label: string }[] = [
  { id: 'clothing', label: 'Clothing' }, { id: 'music', label: 'Music' }, { id: 'animals', label: 'Animals' }, { id: 'objects', label: 'Objects & gifts' }, { id: 'ritual', label: 'Ritual' },
]

export function DailyLifePanel() {
  const { setPanel, openViewer, mode } = useStore()
  const [f, setF] = useState<Category>('clothing')
  const items = HOTSPOTS.filter(h => h.categories.includes(f) && h.evidence !== 'lost')
  const m = mode
  return (
    <Sheet title="Clothing, music and animals" kicker="Room 04 · Daily life" onClose={() => setPanel(null)} wide>
      <div className="flex flex-wrap gap-2 px-5 pt-4" role="tablist">
        {FILTERS.map(x => <button key={x.id} role="tab" aria-selected={x.id === f} aria-pressed={x.id === f} className="btn px-4" onClick={() => setF(x.id)}>{x.label}</button>)}
      </div>
      <ul className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(h => (
          <li key={h.id}>
            <button className="group block w-full overflow-hidden rounded-sm border border-bronze-400/25 bg-clay-900 text-left transition hover:border-bronze-400/70"
              onClick={() => openViewer({ wall: h.wall, hotspot: h.id })}>
              <div className="flex h-44 items-center justify-center overflow-hidden bg-clay-950">
                <Crop h={h} mode={m} className="max-h-full max-w-full transition duration-500 group-hover:scale-105" />
              </div>
              <div className="space-y-2 p-3">
                <div className="font-caps text-[13px] text-bronze-400">{WALLS[h.wall].name}</div>
                <div className="font-display text-xl font-semibold leading-tight text-sand-200">{h.title}</div>
                <EvidenceBadge e={h.evidence} compact />
                <p className="line-clamp-3 text-[14px] text-sand-400">{h.visible}</p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}

// ───────────────────────── Restoration studio ─────────────────────────
type CM = 'surviving' | 'documentation' | 'reconstruction'

function useMuralURL(wall: WallId, mode: CM) {
  return useMemo(() => getMural(wall, mode, {}).toDataURL('image/jpeg', 0.86), [wall, mode])
}

export function RestorationStudio() {
  const { setPanel, openViewer } = useStore()
  const [wall, setWall] = useState<WallId>('east')
  const [left, setLeft] = useState<CM>('surviving')
  const [right, setRight] = useState<CM>('reconstruction')
  const [pos, setPos] = useState(50)
  const a = useMuralURL(wall, left), b = useMuralURL(wall, right)
  const box = useRef<HTMLDivElement>(null)
  const drag = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)))
  }
  const counts = useMemo(() => {
    const c: Record<Evidence, number> = { surviving: 0, debated: 0, fragmentary: 0, lost: 0 }
    HOTSPOTS.filter(h => h.wall === wall).forEach(h => c[h.evidence]++)
    return c
  }, [wall])
  const sel = (v: CM, set: (m: CM) => void, label: string) => (
    <label className="flex items-center gap-2 text-[14px] text-sand-400">{label}
      <select value={v} onChange={e => set(e.target.value as CM)} className="btn min-h-11 px-2 text-[16px]">
        {(['surviving', 'documentation', 'reconstruction'] as CM[]).map(m => <option key={m} value={m}>{MODE_LABEL[m].short}</option>)}
      </select>
    </label>
  )
  return (
    <Sheet title="What survives, what was recorded, what is imagined" kicker="Room 05 · The restoration" onClose={() => setPanel(null)} wide>
      <div className="space-y-4 p-5">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex gap-1">
            {(['west', 'south', 'north', 'east'] as WallId[]).map(w => <button key={w} className="btn px-3 capitalize" aria-pressed={w === wall} onClick={() => setWall(w)}>{w}</button>)}
          </div>
          <div className="ml-auto flex flex-wrap gap-3">{sel(left, setLeft, 'Left')}{sel(right, setRight, 'Right')}</div>
        </div>
        <div ref={box} className="relative select-none overflow-hidden rounded-sm border border-bronze-400/30 bg-clay-950 touch-none" style={{ aspectRatio: `${MW} / ${MH}` }}
          onPointerDown={e => { (e.target as Element).setPointerCapture(e.pointerId); drag(e.clientX) }}
          onPointerMove={e => { if (e.buttons) drag(e.clientX) }}>
          <img src={b} alt={`${WALLS[wall].name}, ${MODE_LABEL[right].short}`} className="absolute inset-0 h-full w-full" draggable={false} />
          <img src={a} alt={`${WALLS[wall].name}, ${MODE_LABEL[left].short}`} className="absolute inset-0 h-full w-full" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} draggable={false} />
          <div className="absolute inset-y-0 w-0.5 bg-sand-200 shadow-[0_0_12px_rgba(0,0,0,.8)]" style={{ left: `${pos}%` }}>
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-sand-200 bg-clay-900 px-2 py-1 text-[13px]">⇆</div>
          </div>
          <span className="absolute left-2 top-2 rounded-sm bg-clay-950/80 px-2 py-0.5 text-[13px]">{MODE_LABEL[left].short}</span>
          <span className="absolute right-2 top-2 rounded-sm bg-clay-950/80 px-2 py-0.5 text-[13px]">{MODE_LABEL[right].short}</span>
        </div>
        <input type="range" min={0} max={100} value={pos} onChange={e => setPos(+e.target.value)} aria-label="Comparison divider" className="w-full accent-[#c08a4a]" />
        <div className="grid gap-4 md:grid-cols-3">
          {(['surviving', 'documentation', 'reconstruction'] as CM[]).map((m, i) => (
            <div key={m} className="rounded-sm border border-bronze-400/20 p-4">
              <div className="font-caps text-[13px] text-bronze-400">Layer {i + 1}</div>
              <div className="font-display text-2xl text-sand-200">{MODE_LABEL[m].short}</div>
              <p className="mt-1 text-[15px] leading-relaxed text-sand-300">{[
                'What a visitor sees today after detachment and conservation: faded pigments, cracks, abrasion, and large areas of bare plaster where the paint is gone. The upper walls were already destroyed around the 10th–11th centuries.',
                'What archaeologists record: full-scale tracings — like the 1978 tracing of the west wall — reduce the paint to outlines and mark gaps (lacunae) so that nothing lost is mistaken for evidence.',
                'What scholars propose: restitution drawings, such as those prepared after the 1998 mission of F. Grenet and A. Barbet, complete figures where the evidence allows and leave unknowable areas blank.',
              ][i]}</p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-sm bg-clay-950/60 p-4">
          <span className="mr-2 text-[15px] text-sand-300">{WALLS[wall].name}: {WALLS[wall].preservation}</span>
          {(Object.keys(counts) as Evidence[]).filter(e => counts[e]).map(e => (
            <span key={e} className="text-[13px]" style={{ color: EVIDENCE_LABEL[e].color }}>{counts[e]} × {EVIDENCE_LABEL[e].label}</span>
          ))}
          <button className="btn ml-auto px-4" onClick={() => openViewer({ wall })}>Study this wall in detail →</button>
        </div>
        <p className="text-[13px] text-sand-400">All three layers here are this museum’s own schematic renderings built from the published descriptions; they are not photographs of the paintings or copies of any published restitution.</p>
      </div>
    </Sheet>
  )
}

export { EvidenceBadge }
export const MURAL_RATIO = MW / MH
