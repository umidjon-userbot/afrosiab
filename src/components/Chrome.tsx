import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { getMural } from '../art/murals'
import { ROOMS } from '../data/content'
import type { RenderMode, WallId } from '../data/types'
import { usePhotos } from '../data/photos'
import { WALL_PHOTO_ID } from '../data/photoSpots'
import { LANGS, T, Tx, useI18n } from '../i18n'
import { useStore } from '../store'
import { ListenButton } from './Guide'

// ───────────────────────── Loading / entrance ─────────────────────────
export function Loading({ onReady }: { onReady: () => void }) {
  const { setEntered, lang } = useStore()
  const { t } = useI18n()
  const [p, setP] = useState(0)
  const [bg, setBg] = useState<string | null>(null)
  const jobs: [WallId, 'surviving' | 'reconstruction'][] = [['west', 'surviving'], ['south', 'surviving'], ['north', 'surviving'], ['east', 'surviving'], ['west', 'reconstruction']]
  useEffect(() => {
    let i = 0, alive = true
    const step = () => {
      if (!alive) return
      if (i >= jobs.length) { setP(1); onReady(); return }
      const [w, m] = jobs[i]
      const cv = getMural(w, m, { transparentDoor: w === 'east' && m === 'surviving', lang })
      if (i === 0) setBg(cv.toDataURL('image/jpeg', 0.6))
      i++; setP(i / jobs.length)
      setTimeout(step, 30)
    }
    const tm = setTimeout(step, 250)
    return () => { alive = false; clearTimeout(tm) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const done = p >= 1
  // the real west wall photograph behind the title; the schematic drawing shows until it has loaded (or if there are no photos)
  const photos = usePhotos()
  const wallPhoto = photos?.find(x => x.id === WALL_PHOTO_ID.west) ?? photos?.find(x => x.wall === 'west') ?? null
  const [photoReady, setPhotoReady] = useState(false)
  return (
    <motion.div className="grain fixed inset-0 z-50 overflow-hidden bg-clay-950" exit={{ opacity: 0, transition: { duration: 1.2 } }}>
      {wallPhoto && <motion.img src={wallPhoto.src} alt="" aria-hidden onLoad={() => setPhotoReady(true)}
        className="absolute inset-0 h-full w-full object-cover"
        initial={{ opacity: 0, scale: 1.18, x: '5%' }} animate={{ opacity: photoReady ? 0.42 : 0, scale: 1.08, x: '-5%' }}
        transition={{ opacity: { duration: 2 }, default: { duration: 30, ease: 'linear' } }} />}
      {bg && !photoReady && <motion.img src={bg} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover opacity-0 blur-[2px]"
        initial={{ opacity: 0, scale: 1.25, x: '6%' }} animate={{ opacity: 0.28, scale: 1.12, x: '-6%' }} transition={{ duration: 24, ease: 'linear' }} />}
      <div className="vignette absolute inset-0" />
      <div className="absolute right-4 top-4 z-10"><LanguageMenu /></div>
      <div className="scroll-thin relative flex h-full flex-col items-center justify-center overflow-y-auto px-6 py-16 text-center">
        <motion.div className="font-caps text-[15px] tracking-[.08em] text-bronze-400" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2, duration: 1 }}>
          <T k="tagline" />
        </motion.div>
        <motion.h1 className="mt-4 font-display text-[clamp(44px,9vw,120px)] font-semibold leading-[.95] text-sand-200"
          initial={{ opacity: 0, letterSpacing: '0.2em' }} animate={{ opacity: 1, letterSpacing: '0.01em' }} transition={{ delay: .4, duration: 1.8, ease: [0.2, 0.7, 0.2, 1] }}>
          <T k="title" />
        </motion.h1>
        <motion.p className="mt-3 font-display text-[clamp(20px,2.6vw,30px)] italic text-sand-300" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 1.2 }}>
          <T k="subtitle" />
        </motion.p>
        <div className="mt-10 h-px w-[min(360px,70vw)] bg-bronze-400/20">
          <motion.div className="h-px bg-bronze-400" animate={{ width: `${p * 100}%` }} transition={{ duration: .3 }} />
        </div>
        <div className="mt-3 min-h-6 text-[14px] text-sand-400" aria-live="polite">{done ? <T k="ready" /> : `${t('preparing')} · ${Math.round(p * 100)}%`}</div>
        <AnimatePresence>
          {done && (
            <motion.button className="btn mt-6 px-8 font-caps text-[17px] tracking-wide" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} onClick={() => setEntered(true)} autoFocus>
              <T k="enter" />
            </motion.button>
          )}
        </AnimatePresence>
        <p className="mt-10 max-w-[680px] px-2 text-[13px] leading-relaxed text-sand-400"><T k="disclaimer" /></p>
        <a className="mt-3 px-2 text-[13px] text-bronze-400 underline-offset-2 hover:underline" href="https://t.me/xiaogou_hsk" target="_blank" rel="noreferrer">
          <T k="channelLink" />
        </a>
        {wallPhoto && photoReady && (
          <a className="mt-3 max-w-[680px] px-2 text-[12px] text-sand-400/80 underline-offset-2 hover:underline" href={wallPhoto.page} target="_blank" rel="noreferrer">
            {wallPhoto.title} · {wallPhoto.author} · {wallPhoto.license}
          </a>
        )}
      </div>
    </motion.div>
  )
}

// ───────────────────────── Language menu ─────────────────────────
export function LanguageMenu() {
  const { lang, setLang, pinyinOn, setPinyinOn } = useStore()
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const h = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    window.addEventListener('pointerdown', h); return () => window.removeEventListener('pointerdown', h)
  }, [open])
  const cur = LANGS.find(l => l.id === lang)!
  return (
    <div ref={ref} className="pointer-events-auto relative">
      <button className="btn flex items-center gap-2 px-3 text-[15px]" aria-haspopup="menu" aria-expanded={open} aria-label={t('language')} onClick={() => setOpen(o => !o)}>
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><circle cx="10" cy="10" r="8" /><path d="M2 10h16M10 2c2.5 2.6 2.5 13.4 0 16M10 2c-2.5 2.6-2.5 13.4 0 16" /></svg>
        <span>{cur.short}</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div role="menu" className="panel absolute right-0 top-12 z-50 w-60 p-1" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
            {LANGS.map(l => (
              <button key={l.id} role="menuitemradio" aria-checked={l.id === lang} onClick={() => { setLang(l.id); setOpen(false) }}
                className={`flex min-h-11 w-full items-center justify-between rounded-sm px-3 text-left text-[15px] hover:bg-bronze-400/15 ${l.id === lang ? 'text-sand-200' : 'text-sand-300'}`}>
                <span>{l.label}</span>{l.id === lang && <span aria-hidden className="text-bronze-400">●</span>}
              </button>
            ))}
            {(lang === 'zh' || lang === 'zhuz') && (
              <label className="mt-1 flex min-h-11 cursor-pointer items-center justify-between border-t border-bronze-400/20 px-3 text-[15px] text-sand-300">
                <span>{t('pinyin')} · pīnyīn</span>
                <input type="checkbox" checked={pinyinOn} onChange={e => setPinyinOn(e.target.checked)} className="h-5 w-5 accent-[#c08a4a]" />
              </label>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ───────────────────────── Top bar ─────────────────────────
export function TopBar() {
  const { room, setRoom, setPanel, panel, soundOn, setSoundOn, tour, setTour } = useStore()
  const { t, P } = useI18n()
  const [fs, setFs] = useState(false)
  useEffect(() => {
    const h = () => setFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', h); return () => document.removeEventListener('fullscreenchange', h)
  }, [])
  const toggleFs = async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen() } catch { /* not allowed in this frame */ }
  }
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-20 flex flex-wrap items-start gap-2 bg-gradient-to-b from-clay-950/85 to-transparent px-3 pb-10 pt-3 sm:gap-3 sm:px-5">
      <div className="pointer-events-auto mr-auto">
        <div className="font-display text-[22px] font-semibold leading-none text-sand-200 sm:text-[28px]"><Tx get={p => p.ui.title} inline /></div>
        <div className="hidden font-caps text-[13px] text-bronze-400 sm:block"><T k="brandSub" inline /></div>
      </div>
      <nav aria-label={t('room')} className="pointer-events-auto order-3 flex w-full gap-1 overflow-x-auto scroll-thin md:order-none md:w-auto">
        {ROOMS.map(r => (
          <button key={r.id} onClick={() => { setTour(null); setRoom(r.id) }} aria-pressed={r.id === room} aria-label={`${t('room')} ${r.num}: ${P.rooms[r.id].title}`} className="btn min-w-10 shrink-0 px-2 sm:px-3">
            <span className="font-caps text-[13px] text-bronze-400">{r.num}</span>
            <span className="ml-2 hidden text-[15px] 2xl:inline">{P.rooms[r.id].title}</span>
          </button>
        ))}
      </nav>
      <div className="pointer-events-auto flex gap-1">
        <button className={`btn px-3 text-[15px] ${tour !== null ? '!border-bronze-400 !bg-bronze-500/30' : ''}`} onClick={() => setTour(tour === null ? 0 : null)} aria-pressed={tour !== null}>
          <span aria-hidden className="mr-1">{tour === null ? '▶' : '■'}</span>
          <span className="hidden sm:inline">{tour === null ? t('tourStart') : t('tourStop')}</span>
        </button>
        <button className="btn grid w-11 place-items-center" aria-pressed={soundOn} aria-label={t('sound')} title={soundOn ? t('soundOn') : t('soundOff')} onClick={() => setSoundOn(!soundOn)}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
            <path d="M3 8h3l4-3v10l-4-3H3z" />{soundOn ? <path d="M13 7c1.5 1.5 1.5 4.5 0 6M15.5 5c2.8 2.8 2.8 7.2 0 10" /> : <path d="M13 8l4 4M17 8l-4 4" />}
          </svg>
        </button>
        <button className="btn grid w-11 place-items-center text-[15px] lg:w-auto lg:px-3" aria-label={t('timeline')} aria-pressed={panel === 'timeline'} onClick={() => setPanel(panel === 'timeline' ? null : 'timeline')}>
          <span className="hidden lg:inline">{t('timeline')}</span>
          <svg className="lg:hidden" width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M1 10h18M4 6v8M10 4v12M16 7v6" /></svg>
        </button>
        <LanguageMenu />
        <button className="btn hidden w-11 sm:grid sm:place-items-center" onClick={toggleFs} aria-label={fs ? t('exitFullscreen') : t('fullscreen')} title={fs ? t('exitFullscreen') : t('fullscreen')}>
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
  const { room, setRoom, openViewer, setPanel, royalSide, setRoyalSide, resetStation, tour, openCompare } = useStore()
  const { t } = useI18n()
  const r = ROOMS.find(x => x.id === room)!
  const small = () => window.matchMedia('(max-width: 640px)').matches
  const [open, setOpen] = useState(() => !small())
  useEffect(() => setOpen(!small()), [room])
  if (tour !== null) return null
  const actions: { k: Parameters<typeof t>[0]; on: () => void; primary?: boolean }[] = {
    discovery: [
      { k: 'stepIn' as const, on: () => setRoom('ambassadors'), primary: true },
      { k: 'openTimeline' as const, on: () => setPanel('timeline') },
      { k: 'panoOpen' as const, on: () => setPanel('pano') },
      { k: 'sgOpen' as const, on: () => setPanel('sogdian') },
      { k: 'frOpen' as const, on: () => setPanel('frame') },
      { k: 'originalPhotos' as const, on: () => setPanel('photos') },
    ],
    ambassadors: [
      { k: 'studyWest' as const, on: () => openViewer({ wall: 'west' }), primary: true },
      { k: 'inOpen' as const, on: () => setPanel('inscription') },
      { k: 'cmpOpen' as const, on: () => openCompare('west') },
      { k: 'sgOpen' as const, on: () => setPanel('sogdian') },
    ],
    royal: [
      { k: (royalSide === 'south' ? 'studySouth' : 'studyNorth') as 'studySouth', on: () => openViewer({ wall: royalSide }), primary: true },
      { k: (royalSide === 'south' ? 'turnNorth' : 'turnSouth') as 'turnNorth', on: () => setRoyalSide(royalSide === 'south' ? 'north' : 'south') },
      { k: 'cmpOpen' as const, on: () => openCompare(royalSide) },
    ],
    daily: [
      { k: 'browseDetails' as const, on: () => setPanel('daily'), primary: true },
      { k: 'geese' as const, on: () => openViewer({ wall: 'south', hotspot: 's-geese' }) },
    ],
    restoration: [
      { k: 'cmpOpen' as const, on: () => openCompare('west'), primary: true },
      { k: 'openStudio' as const, on: () => setPanel('restoration') },
      { k: 'eastClose' as const, on: () => openViewer({ wall: 'east' }) },
    ],
  }[room]
  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-20 w-[min(460px,calc(100vw-24px))] sm:bottom-5 sm:left-5">
      <AnimatePresence mode="wait">
        <motion.section key={room} className="panel scroll-thin pointer-events-auto max-h-[56vh] overflow-y-auto p-4 sm:p-5" aria-label={`${t('room')} ${r.num}`}
          initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} transition={{ duration: .5, ease: [0.2, 0.7, 0.2, 1] }}>
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <div className="font-caps text-[13px] text-bronze-400">{t('room')} {r.num} · <Tx get={p => p.rooms[room].kicker} inline /></div>
              <h2 className="font-display text-[28px] font-semibold leading-[1.05] text-sand-200 sm:text-[34px]"><Tx get={p => p.rooms[room].title} /></h2>
            </div>
            <ListenButton nkey={`room-${room}`} compact />
            <button className="btn w-11 text-sm" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={open ? t('collapse') : t('expand')}>{open ? '–' : '+'}</button>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                <p className="mt-3 text-[16px] leading-relaxed text-sand-300"><Tx get={p => p.rooms[room].intro} /></p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {actions.map(a => (
                    <button key={a.k} onClick={a.on} className={`btn px-4 text-[15px] ${a.primary ? '!border-bronze-400 !bg-bronze-500/30' : ''}`}><T k={a.k} inline /></button>
                  ))}
                  <button onClick={resetStation} className="btn px-3 text-[15px]" title={t('recentreTitle')}><T k="recentre" inline /></button>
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
/** Phones: one small button that opens the view options, so the hall stays visible. */
export function ViewMenu() {
  const [open, setOpen] = useState(false)
  const { t } = useI18n()
  const { lampMode, wallPhotos } = useStore()
  return (
    <div className="pointer-events-auto flex flex-col items-end gap-1">
      <button className="btn px-3 text-[13px]" aria-expanded={open} onClick={() => setOpen(o => !o)}>
        👁 {t('viewMenu')}{wallPhotos ? ' · 📷' : ''}{lampMode ? ' · 🪔' : ''} {open ? '▴' : '▾'}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="w-[min(330px,calc(100vw-24px))]">
            <ModeSwitch compact onPick={() => setOpen(false)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export function ModeSwitch({ compact, onPick }: { compact?: boolean; onPick?: () => void }) {
  const { mode, setMode, wallPhotos, setWallPhotos, setPanel, lampMode, setLampMode } = useStore()
  const { t, P } = useI18n()
  const photos = usePhotos()
  const hasWallPhoto = photos.some(p => p.wall)
  const modes: RenderMode[] = ['surviving', 'documentation', 'reconstruction']
  return (
    <div className={`pointer-events-auto panel ${compact ? 'p-1' : 'w-[350px] p-3'}`}>
      {!compact && <div className="font-caps text-[13px] text-bronze-400">{t('wallsShow')}</div>}
      <div className={`grid grid-cols-3 gap-1 ${compact ? '' : 'mt-2'}`} role="radiogroup" aria-label={t('wallsShow')}>
        {modes.map(m => (
          <button key={m} role="radio" aria-checked={mode === m && !wallPhotos} aria-pressed={mode === m && !wallPhotos} onClick={() => { setWallPhotos(false); setMode(m); onPick?.() }} className="btn px-1 text-[13px] leading-tight" title={P.modes[m].long}>
            {compact ? P.modes[m].short.split(' ')[0] : P.modes[m].short}
          </button>
        ))}
      </div>
      {photos.length > 0 && (
        <div className={`flex gap-1 ${compact ? 'mt-1' : 'mt-2'}`}>
          {hasWallPhoto && (
            <button className="btn flex-1 px-2 text-[13px]" aria-pressed={wallPhotos} onClick={() => { setWallPhotos(!wallPhotos); onPick?.() }} title={t('notePhoto')}>
              {t('photoWalls')}{wallPhotos ? ' ✓' : ''}
            </button>
          )}
          <button className="btn flex-1 px-2 text-[13px]" onClick={() => setPanel('photos')}>{t('photographs')} ({photos.length})</button>
        </div>
      )}
      <div className={`flex gap-1 ${compact ? 'mt-1' : 'mt-2'}`}>
        <button className="btn flex-1 px-2 text-[13px]" aria-pressed={lampMode} onClick={() => { setLampMode(!lampMode); onPick?.() }} title={t('lampNote')}>{t('lampOn')}{lampMode ? ' ✓' : ''}</button>
        <button className="btn flex-1 px-2 text-[13px]" onClick={() => setPanel('pano')}>{t('panoOpen')}</button>
      </div>
      {!compact && lampMode && <p className="mt-2 text-[13px] leading-snug text-sand-400"><T k="lampNote" /></p>}
      {!compact && !lampMode && <p className="mt-2 text-[13px] leading-snug text-sand-400">{wallPhotos ? <T k="notePhoto" /> : <T k="noteSchematic" />}</p>}
    </div>
  )
}

export function MovePad() {
  const { pad } = useStore()
  const { t } = useI18n()
  const hold = (f: number, r: number) => ({
    onPointerDown: (e: React.PointerEvent) => { (e.target as Element).setPointerCapture(e.pointerId); pad.current = { f, r } },
    onPointerUp: () => { pad.current = { f: 0, r: 0 } },
    onPointerCancel: () => { pad.current = { f: 0, r: 0 } },
  })
  const b = 'btn grid h-12 w-12 place-items-center text-lg select-none touch-none'
  return (
    <div className="pointer-events-auto grid grid-cols-3 gap-1">
      <span /><button className={b} aria-label={t('forward')} {...hold(1, 0)}>▲</button><span />
      <button className={b} aria-label={t('left')} {...hold(0, -1)}>◀</button>
      <button className={b} aria-label={t('back')} {...hold(-1, 0)}>▼</button>
      <button className={b} aria-label={t('right')} {...hold(0, 1)}>▶</button>
    </div>
  )
}

/** a short note that appears when oil-lamp lighting is switched on (phones show no side panel) */
export function LampToast() {
  const { lampMode } = useStore()
  const [show, setShow] = useState(false)
  useEffect(() => { if (!lampMode) { setShow(false); return } setShow(true); const tm = setTimeout(() => setShow(false), 6500); return () => clearTimeout(tm) }, [lampMode])
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="pointer-events-none fixed left-1/2 top-[120px] z-20 w-[min(520px,calc(100vw-24px))] -translate-x-1/2 rounded-sm bg-clay-950/85 px-4 py-2 text-center text-[13px] leading-snug text-sand-300 sm:hidden"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <T k="lampNote" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function Hints() {
  const [show, setShow] = useState(true)
  useEffect(() => { const tm = setTimeout(() => setShow(false), 9000); return () => clearTimeout(tm) }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.div className="pointer-events-none fixed left-1/2 top-28 z-10 w-[min(640px,calc(100vw-24px))] -translate-x-1/2 rounded-sm bg-clay-950/75 px-4 py-2 text-center text-[14px] text-sand-300"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <T k="hint" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
