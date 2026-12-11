import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { getMural } from '../art/murals'
import { ROOMS } from '../data/content'
import type { RenderMode, WallId } from '../data/types'
import { useStore } from '../store'
import { MODE_LABEL } from './ui'
import { usePhotos } from '../data/photos'

// ───────────────────────── Loading / entrance ─────────────────────────
export function Loading({ onReady }: { onReady: () => void }) {
  const { setEntered } = useStore()
  const [p, setP] = useState(0)
  const [bg, setBg] = useState<string | null>(null)
  const jobs: [WallId, 'surviving' | 'reconstruction'][] = [['west', 'surviving'], ['south', 'surviving'], ['north', 'surviving'], ['east', 'surviving'], ['west', 'reconstruction']]
  useEffect(() => {
    let i = 0, alive = true
    const step = () => {
      if (!alive) return
      if (i >= jobs.length) { setP(1); onReady(); return }
      const [w, m] = jobs[i]
      const cv = getMural(w, m, { transparentDoor: w === 'east' && m === 'surviving' })
      if (i === 0) setBg(cv.toDataURL('image/jpeg', 0.6))
      i++; setP(i / jobs.length)
      setTimeout(step, 30)
    }
    const t = setTimeout(step, 250)
    return () => { alive = false; clearTimeout(t) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const done = p >= 1
  return (
    <motion.div className="grain fixed inset-0 z-50 overflow-hidden bg-clay-950" exit={{ opacity: 0, transition: { duration: 1.2 } }}>
      {bg && <motion.img src={bg} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-0 blur-[2px]"
        initial={{ opacity: 0, scale: 1.25, x: '6%' }} animate={{ opacity: 0.28, scale: 1.12, x: '-6%' }} transition={{ duration: 24, ease: 'linear' }} />}
      <div className="vignette absolute inset-0" />
      <div className="relative flex h-full flex-col items-center justify-center px-6 text-center">
        <motion.div className="font-caps text-[15px] tracking-[.08em] text-bronze-400" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2, duration: 1 }}>
          Samarkand · Sogdiana · mid-7th century CE
        </motion.div>
        <motion.h1 className="mt-4 font-display text-[clamp(48px,9vw,120px)] font-semibold leading-[.95] text-sand-200"
          initial={{ opacity: 0, letterSpacing: '0.2em' }} animate={{ opacity: 1, letterSpacing: '0.01em' }} transition={{ delay: .4, duration: 1.8, ease: [0.2, 0.7, 0.2, 1] }}>
          Afrasiab
        </motion.h1>
        <motion.p className="mt-3 font-display text-[clamp(20px,2.6vw,30px)] italic text-sand-300" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 1.2 }}>
          A memory museum of the Hall of the Ambassadors
        </motion.p>
        <div className="mt-10 h-px w-[min(360px,70vw)] bg-bronze-400/20">
          <motion.div className="h-px bg-bronze-400" animate={{ width: `${p * 100}%` }} transition={{ duration: .3 }} />
        </div>
        <div className="mt-3 h-6 text-[14px] text-sand-400" aria-live="polite">{done ? 'The hall is ready' : `Preparing the walls · ${Math.round(p * 100)}%`}</div>
        <AnimatePresence>
          {done && (
            <motion.button className="btn mt-6 px-8 font-caps text-[17px] tracking-wide" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} onClick={() => setEntered(true)} autoFocus>
              Enter the museum
            </motion.button>
          )}
        </AnimatePresence>
        <p className="absolute bottom-6 max-w-[640px] px-6 text-[13px] leading-relaxed text-sand-400">
          The paintings in this virtual hall are schematic artistic renderings based on published archaeological descriptions. They are not photographs or facsimiles of the original murals, which are preserved in the Afrasiab Museum, Samarkand.
        </p>
      </div>
    </motion.div>
  )
}

// ───────────────────────── Top bar ─────────────────────────
export function TopBar() {
  const { room, setRoom, setPanel, panel } = useStore()
  const [fs, setFs] = useState(false)
  useEffect(() => {
    const h = () => setFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', h); return () => document.removeEventListener('fullscreenchange', h)
  }, [])
  const toggleFs = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen() } catch { /* not allowed in this frame */ }
  }
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-start gap-2 sm:gap-3 bg-gradient-to-b from-clay-950/85 to-transparent px-3 pb-10 pt-3 sm:px-5">
      <div className="pointer-events-auto mr-auto">
        <div className="font-display text-[22px] font-semibold leading-none text-sand-200 sm:text-[28px]">Afrasiab</div>
        <div className="hidden font-caps text-[13px] text-bronze-400 sm:block">Memory Museum</div>
      </div>
      <nav aria-label="Exhibition rooms" className="pointer-events-auto flex gap-1">
        {ROOMS.map(r => (
          <button key={r.id} onClick={() => setRoom(r.id)} aria-pressed={r.id === room} aria-label={`Room ${r.num}: ${r.title}`} className="btn min-w-10 shrink-0 px-2 sm:px-3">
            <span className="font-caps text-[13px] text-bronze-400">{r.num}</span>
            <span className="ml-2 hidden text-[15px] xl:inline">{r.title.replace('The ', '')}</span>
          </button>
        ))}
      </nav>
      <div className="pointer-events-auto flex gap-1">
        <button className="btn grid w-11 place-items-center text-[15px] sm:w-auto sm:px-3" aria-label="Timeline" aria-pressed={panel === 'timeline'} onClick={() => setPanel(panel === 'timeline' ? null : 'timeline')}>
          <span className="hidden sm:inline">Timeline</span>
          <svg className="sm:hidden" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M1 10h18M4 6v8M10 4v12M16 7v6" /></svg>
        </button>
        <button className="btn hidden w-11 sm:grid sm:place-items-center" onClick={toggleFs} aria-label={fs ? 'Exit fullscreen' : 'Fullscreen exhibition mode'} title="Fullscreen">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            {fs ? <path d="M7 1v6H1M11 1v6h6M7 17v-6H1M11 17v-6h6" /> : <path d="M1 7V1h6M17 7V1h-6M1 11v6h6M17 11v6h-6" />}
          </svg>
        </button>
      </div>
    </header>
  )
}

// ───────────────────────── Room card ─────────────────────────
export function RoomCard() {
  const { room, setRoom, openViewer, setPanel, royalSide, setRoyalSide, resetStation } = useStore()
  const r = ROOMS.find(x => x.id === room)!
  const small = () => window.matchMedia('(max-width: 640px)').matches
  const [open, setOpen] = useState(() => !small())
  useEffect(() => setOpen(!small()), [room])
  const actions: { label: string; on: () => void; primary?: boolean }[] = {
    discovery: [
      { label: 'Step into the hall →', on: () => setRoom('ambassadors'), primary: true },
      { label: 'Open the timeline', on: () => setPanel('timeline') },
      { label: 'Original photographs', on: () => setPanel('photos') },
    ],
    ambassadors: [
      { label: 'Study the west wall', on: () => openViewer({ wall: 'west' }), primary: true },
      { label: 'The Sogdian inscription', on: () => openViewer({ wall: 'west', hotspot: 'w-inscription' }) },
    ],
    royal: [
      { label: royalSide === 'south' ? 'Study the south wall' : 'Study the north wall', on: () => openViewer({ wall: royalSide }), primary: true },
      { label: royalSide === 'south' ? 'Turn to the Chinese court ↺' : 'Turn to the procession ↺', on: () => setRoyalSide(royalSide === 'south' ? 'north' : 'south') },
    ],
    daily: [
      { label: 'Browse the details', on: () => setPanel('daily'), primary: true },
      { label: 'Four geese, one stencil', on: () => openViewer({ wall: 'south', hotspot: 's-geese' }) },
    ],
    restoration: [
      { label: 'Open the restoration studio', on: () => setPanel('restoration'), primary: true },
      { label: 'The east wall up close', on: () => openViewer({ wall: 'east' }) },
    ],
  }[room]
  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-20 w-[min(440px,calc(100vw-24px))] sm:bottom-5 sm:left-5">
      <AnimatePresence mode="wait">
        <motion.section key={room} className="panel pointer-events-auto p-4 sm:p-5" aria-label={`Room ${r.num}`}
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: .5, ease: [0.2, 0.7, 0.2, 1] }}>
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <div className="font-caps text-[13px] text-bronze-400">Room {r.num} · {r.kicker}</div>
              <h2 className="font-display text-[28px] font-semibold leading-[1.05] text-sand-200 sm:text-[34px]">{r.title}</h2>
            </div>
            <button className="btn w-11 text-sm" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={open ? 'Collapse' : 'Expand'}>{open ? '–' : '+'}</button>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <p className="mt-3 text-[16px] leading-relaxed text-sand-300">{r.intro}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {actions.map(a => (
                    <button key={a.label} onClick={a.on} className={`btn px-4 text-[15px] ${a.primary ? '!border-bronze-400 !bg-bronze-500/30' : ''}`}>{a.label}</button>
                  ))}
                  <button onClick={resetStation} className="btn px-3 text-[15px]" title="Return the camera to this room's viewpoint">Recentre</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.section>
      </AnimatePresence>
    </div>
  )
}

// ───────────────────────── Mode switch & hints ─────────────────────────
export function ModeSwitch({ compact }: { compact?: boolean }) {
  const { mode, setMode, wallPhotos, setWallPhotos, setPanel } = useStore()
  const photos = usePhotos()
  const hasWallPhoto = photos.some(p => p.wall)
  const modes: RenderMode[] = ['surviving', 'documentation', 'reconstruction']
  return (
    <div className={`pointer-events-auto panel ${compact ? 'p-1' : 'w-[340px] p-3'}`}>
      {!compact && <div className="font-caps text-[13px] text-bronze-400">Walls show</div>}
      <div className={`grid grid-cols-3 gap-1 ${compact ? '' : 'mt-2'}`} role="radiogroup" aria-label="Wall rendering">
        {modes.map(m => (
          <button key={m} role="radio" aria-checked={mode === m} aria-pressed={mode === m} onClick={() => setMode(m)} className="btn px-1 text-[13px] leading-tight" title={MODE_LABEL[m].long}>
            {compact ? MODE_LABEL[m].short.split(' ')[0] : MODE_LABEL[m].short}
          </button>
        ))}
      </div>
      {photos.length > 0 && (
        <div className={`flex gap-1 ${compact ? 'mt-1' : 'mt-2'}`}>
          {hasWallPhoto && (
            <button className="btn flex-1 px-2 text-[13px]" aria-pressed={wallPhotos} onClick={() => setWallPhotos(!wallPhotos)} title="Show the real photograph on walls where one is available">
              {wallPhotos ? 'Photo on walls ✓' : 'Photo on walls'}
            </button>
          )}
          <button className="btn flex-1 px-2 text-[13px]" onClick={() => setPanel('photos')}>Photographs ({photos.length})</button>
        </div>
      )}
      {!compact && <p className="mt-2 text-[13px] leading-snug text-sand-400">{wallPhotos ? 'Photographed walls show the real paintings; the others show schematic renderings.' : 'Schematic renderings from published descriptions — not photographs.'}</p>}
    </div>
  )
}

export function MovePad() {
  const { pad } = useStore()
  const hold = (f: number, r: number) => ({
    onPointerDown: (e: React.PointerEvent) => { (e.target as Element).setPointerCapture(e.pointerId); pad.current = { f, r } },
    onPointerUp: () => { pad.current = { f: 0, r: 0 } },
    onPointerCancel: () => { pad.current = { f: 0, r: 0 } },
  })
  const b = 'btn grid h-12 w-12 place-items-center text-lg select-none touch-none'
  return (
    <div className="pointer-events-auto grid grid-cols-3 gap-1" aria-label="Walk controls">
      <span /><button className={b} aria-label="Walk forward" {...hold(1, 0)}>▲</button><span />
      <button className={b} aria-label="Step left" {...hold(0, -1)}>◀</button>
      <button className={b} aria-label="Walk back" {...hold(-1, 0)}>▼</button>
      <button className={b} aria-label="Step right" {...hold(0, 1)}>▶</button>
    </div>
  )
}

export function Hints() {
  const [show, setShow] = useState(true)
  useEffect(() => { const t = setTimeout(() => setShow(false), 9000); return () => clearTimeout(t) }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="pointer-events-none fixed left-1/2 top-24 z-10 -translate-x-1/2 rounded-sm bg-clay-950/75 px-4 py-2 text-center text-[14px] text-sand-300"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          Drag to look · WASD or arrows to walk · click a glowing ring or any part of a wall
        </motion.div>
      )}
    </AnimatePresence>
  )
}
