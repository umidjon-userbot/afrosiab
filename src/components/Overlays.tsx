import { motion } from 'framer-motion'
import { useEffect, useMemo, useState } from 'react'
import { CaptionThumbFor } from './Guide'
import { HOTSPOTS, TIMELINE } from '../data/content'
import type { Category } from '../data/types'
import { T, Tx, useI18n, type UiKey } from '../i18n'
import { useStore } from '../store'
import { CloseButton, EvidenceBadge } from './ui'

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
  const { setPanel, openViewer } = useStore()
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
              <CaptionThumbFor hkey={h.id} />
              <div className="space-y-2 p-3">
                <div className="font-caps text-[13px] text-bronze-400">{P.walls[h.wall].name}</div>
                <div className="font-display text-xl font-semibold leading-tight text-sand-200"><Tx get={p => p.hs[h.id].title} /></div>
                <EvidenceBadge e={h.evidence} compact />
                <p className="line-clamp-3 text-[14px] text-sand-400"><Tx get={p => p.hs[h.id].context} inline /></p>
              </div>
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  )
}
