import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getMural, MH, MW } from '../art/murals'
import { EVIDENCE_LABEL, HOTSPOTS, TIMELINE } from '../data/content'
import type { Category, Evidence, RenderMode, WallId } from '../data/types'
import { T, Tx, useI18n, type UiKey } from '../i18n'
import { useStore } from '../store'
import { CloseButton, Crop, EvidenceBadge } from './ui'

export function Sheet({ title, kicker, onClose, children, wide }: { title: React.ReactNode; kicker: React.ReactNode; onClose: () => void; children: React.ReactNode; wide?: boolean }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <motion.div className="fixed inset-0 z-30 flex items-end justify-center bg-clay-950/60 sm:items-center sm:p-6" onClick={onClose}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.section role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}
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
const CERT_COLOR: Record<string, string> = { established: '#7fb3a6', approximate: '#d6a44f', debated: '#d97c4f' }

export function TimelineOverlay() {
  const { setPanel } = useStore()
  const { t } = useI18n()
  const sorted = useMemo(() => [...TIMELINE].sort((a, b) => a.sortYear - b.sortYear), [])
  const [active, setActive] = useState(sorted[3].id)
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
    <Sheet title={<T k="tlTitle" />} kicker={t('timeline')} onClose={() => setPanel(null)} wide>
      <div className="relative px-2 pt-6">
        <div className="pointer-events-none absolute inset-x-0 top-[78px] h-px bg-bronze-400/40" />
        <ol className="scroll-thin flex snap-x snap-mandatory gap-2 overflow-x-auto px-4 pb-4">
          {sorted.map((e, i) => {
            const newEra = i === 0 || sorted[i - 1].era !== e.era
            return (
              <li key={e.id} id={`tl-${e.id}`} className="w-[170px] shrink-0 snap-center">
                <div className="h-6 truncate font-caps text-[13px] text-turq-400">{newEra ? t(`era_${e.era}` as UiKey) : ''}</div>
                <button onClick={() => setActive(e.id)} aria-pressed={e.id === active}
                  className={`group mt-2 flex w-full flex-col items-start gap-2 rounded-sm p-2 text-left transition ${e.id === active ? 'bg-bronze-400/15' : 'hover:bg-bronze-400/10'}`}>
                  <span className="h-4 w-4 rotate-45 border-2" style={{ borderColor: CERT_COLOR[e.certainty], background: e.id === active ? CERT_COLOR[e.certainty] : '#1c140e' }} />
                  <span className="font-display text-xl font-semibold leading-tight text-sand-200"><Tx get={p => p.tl[e.id].date} /></span>
                  <span className="text-[14px] leading-snug text-sand-400"><Tx get={p => p.tl[e.id].title} /></span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <motion.article key={cur.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 border-t border-bronze-400/20 p-5 md:grid-cols-[1fr_280px]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-display text-4xl font-semibold text-sand-200"><Tx get={p => p.tl[cur.id].date} inline /></span>
            <span className="rounded-sm border px-2 py-1 text-[13px]" style={{ color: CERT_COLOR[cur.certainty], borderColor: CERT_COLOR[cur.certainty] + '88' }}><T k={`cert_${cur.certainty}` as UiKey} inline /></span>
          </div>
          <h3 className="mt-2 font-display text-2xl text-sand-200"><Tx get={p => p.tl[cur.id].title} /></h3>
          <p className="mt-2 max-w-[62ch] text-[16px] leading-relaxed text-sand-300"><Tx get={p => p.tl[cur.id].text} /></p>
        </div>
        <div className="space-y-3 text-[13px] text-sand-400">
          <div><span className="font-caps text-bronze-400">{t('source')} · </span>{cur.source}</div>
          <div className="flex gap-1">
            <button className="btn flex-1" onClick={() => go(-1)}>{t('earlier')}</button>
            <button className="btn flex-1" onClick={() => go(1)}>{t('later')}</button>
          </div>
        </div>
      </motion.article>
    </Sheet>
  )
}

// ───────────────────────── Daily life ─────────────────────────
const FILTERS: Category[] = ['clothing', 'music', 'animals', 'objects', 'ritual']
const F_KEY: Record<string, UiKey> = { clothing: 'f_clothing', music: 'f_music', animals: 'f_animals', objects: 'f_objects', ritual: 'f_ritual' }

export function DailyLifePanel() {
  const { setPanel, openViewer, mode } = useStore()
  const { P } = useI18n()
  const [f, setF] = useState<Category>('clothing')
  const items = HOTSPOTS.filter(h => h.categories.includes(f) && h.evidence !== 'lost')
  return (
    <Sheet title={<T k="dailyTitle" />} kicker={<T k="dailyKicker" inline />} onClose={() => setPanel(null)} wide>
      <div className="flex flex-wrap gap-2 px-5 pt-4" role="tablist">
        {FILTERS.map(x => <button key={x} role="tab" aria-selected={x === f} aria-pressed={x === f} className="btn px-4" onClick={() => setF(x)}><T k={F_KEY[x]} inline /></button>)}
      </div>
      <ul className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(h => (
          <li key={h.id}>
            <button className="group block w-full overflow-hidden rounded-sm border border-bronze-400/25 bg-clay-900 text-left transition hover:border-bronze-400/70"
              onClick={() => openViewer({ wall: h.wall, hotspot: h.id })}>
              <div className="flex h-44 items-center justify-center overflow-hidden bg-clay-950">
                <Crop rect={h} wall={h.wall} mode={mode} className="max-h-full max-w-full transition duration-500 group-hover:scale-105" />
              </div>
              <div className="space-y-2 p-3">
                <div className="font-caps text-[13px] text-bronze-400">{P.walls[h.wall].name}</div>
                <div className="font-display text-xl font-semibold leading-tight text-sand-200"><Tx get={p => p.hs[h.id].title} /></div>
                <EvidenceBadge e={h.evidence} compact />
                <p className="line-clamp-3 text-[14px] text-sand-400"><Tx get={p => p.hs[h.id].visible} inline /></p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}

// ───────────────────────── Restoration studio ─────────────────────────
function useMuralURL(wall: WallId, mode: RenderMode, lang: string) {
  return useMemo(() => getMural(wall, mode, { lang: lang as never }).toDataURL('image/jpeg', 0.86), [wall, mode, lang])
}

export function RestorationStudio() {
  const { setPanel, openViewer, openCompare } = useStore()
  const { t, P, lang } = useI18n()
  const [wall, setWall] = useState<WallId>('east')
  const [left, setLeft] = useState<RenderMode>('surviving')
  const [right, setRight] = useState<RenderMode>('reconstruction')
  const [pos, setPos] = useState(50)
  const a = useMuralURL(wall, left, lang), b = useMuralURL(wall, right, lang)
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
  const modes: RenderMode[] = ['surviving', 'documentation', 'reconstruction']
  const sel = (v: RenderMode, set: (m: RenderMode) => void, label: string) => (
    <label className="flex items-center gap-2 text-[14px] text-sand-400">{label}
      <select value={v} onChange={e => set(e.target.value as RenderMode)} className="btn min-h-11 px-2 text-[16px]">
        {modes.map(m => <option key={m} value={m}>{P.modes[m].short}</option>)}
      </select>
    </label>
  )
  return (
    <Sheet title={<T k="restTitle" />} kicker={<T k="restKicker" inline />} onClose={() => setPanel(null)} wide>
      <div className="space-y-4 p-5">
        <button className="btn w-full justify-center px-4 py-3 text-[16px]" onClick={() => openCompare(wall === 'east' ? 'west' : wall)}>⇆ <T k="cmpOpen" inline /> — <T k="cmpKicker" inline /></button>
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex flex-wrap gap-1">
            {(['west', 'south', 'north', 'east'] as WallId[]).map(w => <button key={w} className="btn px-3" aria-pressed={w === wall} onClick={() => setWall(w)}>{P.walls[w].name}</button>)}
          </div>
          <div className="ml-auto flex flex-wrap gap-3">{sel(left, setLeft, t('leftSide'))}{sel(right, setRight, t('rightSide'))}</div>
        </div>
        <div ref={box} className="relative select-none overflow-hidden rounded-sm border border-bronze-400/30 bg-clay-950 touch-none" style={{ aspectRatio: `${MW} / ${MH}` }}
          onPointerDown={e => { (e.target as Element).setPointerCapture(e.pointerId); drag(e.clientX) }}
          onPointerMove={e => { if (e.buttons) drag(e.clientX) }}>
          <img src={b} alt={`${P.walls[wall].name}, ${P.modes[right].short}`} className="absolute inset-0 h-full w-full" draggable={false} />
          <img src={a} alt={`${P.walls[wall].name}, ${P.modes[left].short}`} className="absolute inset-0 h-full w-full" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} draggable={false} />
          <div className="absolute inset-y-0 w-0.5 bg-sand-200 shadow-[0_0_12px_rgba(0,0,0,.8)]" style={{ left: `${pos}%` }}>
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-sand-200 bg-clay-900 px-2 py-1 text-[13px]">⇆</div>
          </div>
          <span className="absolute left-2 top-2 rounded-sm bg-clay-950/80 px-2 py-0.5 text-[13px]">{P.modes[left].short}</span>
          <span className="absolute right-2 top-2 rounded-sm bg-clay-950/80 px-2 py-0.5 text-[13px]">{P.modes[right].short}</span>
        </div>
        <input type="range" min={0} max={100} value={pos} onChange={e => setPos(+e.target.value)} aria-label={t('divider')} className="w-full accent-[#c08a4a]" />
        <div className="grid gap-4 md:grid-cols-3">
          {modes.map((m, i) => (
            <div key={m} className="rounded-sm border border-bronze-400/20 p-4">
              <div className="font-caps text-[13px] text-bronze-400">{t('layer')} {i + 1}</div>
              <div className="font-display text-2xl text-sand-200"><Tx get={p => p.modes[m].short} inline /></div>
              <p className="mt-1 text-[15px] leading-relaxed text-sand-300"><T k={(['layer1', 'layer2', 'layer3'] as const)[i]} /></p>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 rounded-sm bg-clay-950/60 p-4">
          <span className="mr-2 text-[15px] text-sand-300"><Tx get={p => p.walls[wall].name} inline />: <Tx get={p => p.walls[wall].preservation} inline /></span>
          {(Object.keys(counts) as Evidence[]).filter(e => counts[e]).map(e => (
            <span key={e} className="text-[13px]" style={{ color: EVIDENCE_LABEL[e].color }}>{counts[e]} × {P.ev[e].label}</span>
          ))}
          <button className="btn ml-auto px-4" onClick={() => openViewer({ wall })}><T k="studyWall" inline /></button>
        </div>
        <p className="text-[13px] text-sand-400"><T k="restNote" /></p>
      </div>
    </Sheet>
  )
}
