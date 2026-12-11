import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { duckAmbient, startAmbient, stopAmbient } from '../audio/ambient'
import { hasClip, loadAudioIndex, onDuck, pause, play, resume, stop, useGuide, type GuideLang } from '../audio/guide'
import { HOTSPOTS } from '../data/content'
import { NARRATION } from '../data/narration'
import type { RoomId } from '../data/types'
import { PACKS, Ruby, useI18n, type Lang } from '../i18n'
import { useStore, type RoyalSide } from '../store'

export const guideLang = (l: Lang): GuideLang => (l === 'zhuz' ? 'zh' : l)

/** Text spoken for a narration key, plus the Uzbek line shown under Chinese in bilingual mode */
export function narrationFor(key: string, lang: Lang) {
  const g = guideLang(lang)
  const P = PACKS[g]
  const n = NARRATION[key]
  let text = ''
  if (g === 'uz' || g === 'zh') text = n?.[g] ?? ''
  if (!text) {
    if (key.startsWith('room-')) text = P.rooms[key.slice(5) as RoomId]?.intro ?? ''
    else { const h = P.hs[key]; text = h ? `${h.title}. ${h.context}` : '' }
  }
  return { g, text, second: lang === 'zhuz' ? n?.uz ?? null : null }
}

export function ListenButton({ nkey, compact }: { nkey: string; compact?: boolean }) {
  const { lang } = useStore()
  const { t } = useI18n()
  const gs = useGuide()
  const active = gs.key === nkey && gs.playing
  const g = guideLang(lang)
  useEffect(() => { loadAudioIndex() }, [])
  const ai = hasClip(nkey, g)
  const onClick = () => {
    if (active) { stop(); return }
    const n = narrationFor(nkey, lang)
    play(nkey, n.g, n.text)
  }
  return (
    <button onClick={onClick} className={`btn flex items-center gap-2 ${compact ? 'w-11 justify-center' : 'px-3 text-[15px]'} ${active ? '!border-bronze-400 !bg-bronze-500/30' : ''}`}
      aria-pressed={active} aria-label={active ? t('stopAudio') : t('listen')} title={`${t('audioGuide')} · ${ai ? t('audioAi') : t('audioTts')}`}>
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
        {active ? <path d="M6 5h3v10H6zM11 5h3v10h-3z" fill="currentColor" stroke="none" /> : <><path d="M4 13V8a6 6 0 0 1 12 0v5" /><rect x="2.5" y="11" width="3.5" height="6" rx="1" /><rect x="14" y="11" width="3.5" height="6" rx="1" /></>}
      </svg>
      {!compact && <span>{active ? t('stopAudio') : t('listen')}</span>}
    </button>
  )
}

/** Live captions while the guide speaks; words light up in time with the AI voice */
export function Captions() {
  const gs = useGuide()
  const { lang, pinyinOn } = useI18n()
  const key = gs.key
  const second = key && lang === 'zhuz' ? NARRATION[key]?.uz : null
  const isZh = lang === 'zh' || lang === 'zhuz'
  const progress = gs.words?.length ? Math.min(1, gs.time / (gs.words[gs.words.length - 1][2] || 1)) : 0
  return (
    <AnimatePresence>
      {gs.playing && (
        <motion.div className="pointer-events-none fixed inset-x-0 bottom-28 z-[45] flex justify-center px-3 sm:bottom-32"
          initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }}>
          <div className="pointer-events-auto w-[min(820px,100%)] rounded-sm border border-bronze-400/30 bg-clay-950/88 px-5 py-3 shadow-2xl backdrop-blur" role="status" aria-live="polite">
            <p className={`text-center text-[17px] leading-relaxed text-sand-200 ${isZh && pinyinOn ? 'leading-[2.3]' : ''}`}>
              {gs.words && !isZh
                ? gs.words.map(([w, s], i) => <span key={i} className={gs.time >= s ? 'text-sand-200' : 'text-sand-400/70'}>{w}{' '}</span>)
                : isZh && pinyinOn ? <Ruby text={gs.text} /> : gs.text}
            </p>
            {second && <p className="mt-1 text-center text-[15px] text-sand-300">{second}</p>}
            <div className="mt-2 flex items-center gap-2">
              {gs.words && <div className="h-0.5 flex-1 bg-bronze-400/20"><div className="h-0.5 bg-bronze-400" style={{ width: `${progress * 100}%` }} /></div>}
              {!gs.words && <div className="flex-1" />}
              <button className="btn h-9 min-h-9 w-9 text-sm" aria-label={gs.paused ? 'Resume' : 'Pause'} onClick={() => (gs.paused ? resume() : pause())}>{gs.paused ? '▶' : '❚❚'}</button>
              <button className="btn h-9 min-h-9 w-9 text-sm" aria-label="Stop" onClick={() => stop()}>■</button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

// ───────────────────────── Guided tour ─────────────────────────
interface Stop { room: RoomId; side?: RoyalSide; focus?: string; key: string }
export const TOUR: Stop[] = [
  { room: 'discovery', key: 'room-discovery' },
  { room: 'ambassadors', key: 'room-ambassadors' },
  { room: 'ambassadors', focus: 'w-inscription', key: 'w-inscription' },
  { room: 'ambassadors', focus: 'w-chinese', key: 'w-chinese' },
  { room: 'ambassadors', focus: 'w-koreans', key: 'w-koreans' },
  { room: 'royal', side: 'south', key: 'room-royal' },
  { room: 'royal', side: 'south', focus: 's-geese', key: 's-geese' },
  { room: 'royal', side: 'south', focus: 's-king', key: 's-king' },
  { room: 'royal', side: 'north', focus: 'n-boat', key: 'n-boat' },
  { room: 'royal', side: 'north', focus: 'n-hunt', key: 'n-hunt' },
  { room: 'daily', key: 'room-daily' },
  { room: 'daily', focus: 'w-roundels', key: 'w-roundels' },
  { room: 'daily', focus: 's-camel', key: 's-camel' },
  { room: 'restoration', key: 'room-restoration' },
  { room: 'restoration', focus: 'e-sphere', key: 'e-sphere' },
]

export function TourController() {
  const st = useStore()
  const { tour, setTour, lang, setRoom, setRoyalSide, setFocus, openViewer, setPanel, tourPaused, setTourPaused } = st
  const { t, P } = useI18n()
  const live = useRef({ tour, room: st.room, side: st.royalSide })
  live.current = { tour, room: st.room, side: st.royalSide }

  useEffect(() => {
    if (tour === null) { stop(); setFocus(null); setTourPaused(false); return }
    const s = TOUR[tour]
    if (!s) { setTour(null); return }
    let cancelled = false
    openViewer(null); setPanel(null)
    if (live.current.room !== s.room) setRoom(s.room)
    if (s.side && live.current.side !== s.side) setRoyalSide(s.side)
    setTimeout(() => !cancelled && setFocus(s.focus ?? null), 30)
    const delay = live.current.room !== s.room ? 2600 : 1700
    const tm = setTimeout(async () => {
      if (cancelled) return
      const n = narrationFor(s.key, lang)
      await play(s.key, n.g, n.text)
      if (cancelled || live.current.tour !== tour) return
      setTimeout(() => { if (!cancelled && live.current.tour === tour) setTour(tour + 1 < TOUR.length ? tour + 1 : null) }, 1200)
    }, delay)
    return () => { cancelled = true; clearTimeout(tm) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tour, lang])

  if (tour === null) return null
  const s = TOUR[tour]
  const title = s.focus ? P.hs[s.focus]?.title : P.rooms[s.room].title
  return (
    <motion.div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex justify-center px-3 sm:bottom-5" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="panel pointer-events-auto w-[min(820px,100%)] px-4 py-2">
        <div className="flex items-baseline gap-3">
          <div className="shrink-0 font-caps text-[13px] text-bronze-400">{t('tourStep', { n: tour + 1, m: TOUR.length })}</div>
          <div className="min-w-0 flex-1 truncate font-display text-xl font-semibold text-sand-200">{title}</div>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-2">
          <div className="mr-auto flex gap-1" aria-hidden>
            {TOUR.map((_, i) => <span key={i} className={`h-1.5 w-3 rounded-full ${i < tour ? 'bg-bronze-500' : i === tour ? 'bg-sand-200' : 'bg-bronze-400/25'}`} />)}
          </div>
          <button className="btn px-3 text-[15px]" onClick={() => { if (tourPaused) { resume(); setTourPaused(false) } else { pause(); setTourPaused(true) } }}>{tourPaused ? t('tourResume') : t('tourPause')}</button>
          <button className="btn px-3 text-[15px]" onClick={() => { stop(); setTour(tour + 1 < TOUR.length ? tour + 1 : null) }}>{t('tourNext')} →</button>
          <button className="btn px-3 text-[15px]" onClick={() => setTour(null)}>{t('tourStop')}</button>
        </div>
      </div>
    </motion.div>
  )
}

/** keeps the generative ambient sound in sync with the toggle and ducks it under narration */
export function AmbientSound() {
  const { soundOn } = useStore()
  useEffect(() => { if (soundOn) startAmbient(); else stopAmbient() }, [soundOn])
  useEffect(() => { const off = onDuck(duckAmbient); return () => { off() } }, [])
  useEffect(() => () => stopAmbient(), [])
  return null
}

export const hotspotExists = (id: string) => HOTSPOTS.some(h => h.id === id)
