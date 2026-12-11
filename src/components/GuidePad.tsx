import { useEffect, useState } from 'react'
import { loadAudioIndex, pause, play, resume, stop, useGuide, type GuideLang } from '../audio/guide'
import { HOTSPOTS } from '../data/content'
import { GUIDE_ORDER } from '../data/guideOrder'
import { NARRATION } from '../data/narration'
import { loadPhotos } from '../data/photos'
import type { RoomId } from '../data/types'
import { PACKS } from '../i18n'
import { CaptionThumbFor } from './Guide'

const SITE = './'
const L = {
  uz: { title: 'Afrosiyob audiogidi', hint: 'Xaritadagi raqamni tering va ▶ ni bosing', play: 'Tinglash', none: 'Bunday raqam yo‘q', room: 'Xona tanishtiruvi', museum: '3D muzeyga o‘tish', lang: 'Til' },
  zh: { title: '阿弗拉西阿卜语音导览', hint: '输入地图上的编号，然后按 ▶', play: '收听', none: '没有这个编号', room: '展厅介绍', museum: '进入 3D 博物馆', lang: '语言' },
}

/** A phone version of the museum audio handset: type the number printed on the map, press play. Opened with #gid or #gid/12. */
export default function GuidePad() {
  const initial = Number((location.hash.match(/#gid\/(\d+)/) ?? [])[1] ?? '') || 0
  const [num, setNum] = useState(initial ? String(initial) : '')
  const [cur, setCur] = useState(initial)
  const [lang, setLang] = useState<GuideLang>(() => (localStorage.getItem('afr-lang')?.startsWith('zh') ? 'zh' : 'uz'))
  const gs = useGuide()
  const s = L[lang === 'zh' ? 'zh' : 'uz']
  useEffect(() => { loadAudioIndex(); loadPhotos() }, [])

  const key = cur >= 1 && cur <= GUIDE_ORDER.length ? GUIDE_ORDER[cur - 1] : null
  const P = PACKS[lang]
  const title = key ? (key.startsWith('room-') ? P.rooms[key.slice(5) as RoomId].title : P.hs[key]?.title) : ''
  const place = key ? (key.startsWith('room-') ? s.room : P.walls[HOTSPOTS.find(h => h.id === key)!.wall].name) : ''
  const text = key ? NARRATION[key]?.[lang as 'uz' | 'zh'] ?? '' : ''
  const isPlaying = gs.playing && gs.key === key

  const start = (n: number) => {
    const k = n >= 1 && n <= GUIDE_ORDER.length ? GUIDE_ORDER[n - 1] : null
    setCur(n); setNum(String(n))
    history.replaceState(null, '', `#gid/${n}`)
    if (k) play(k, lang, NARRATION[k]?.[lang as 'uz' | 'zh'] ?? '')
    else stop()
  }
  const press = (d: string) => setNum(v => (v.length >= 2 ? d : v + d))
  const go = () => { const n = Number(num); if (n) start(n) }

  const total = gs.words?.length ? gs.words[gs.words.length - 1][2] || 1 : 0
  const progress = isPlaying && total ? Math.min(1, gs.time / total) : 0

  return (
    <main className="min-h-full w-full overflow-auto bg-clay-950 text-sand-200">
      <div className="mx-auto flex max-w-[460px] flex-col gap-4 px-4 py-5">
        <header className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-[#8e2b1f] text-xl" aria-hidden>🎧</span>
          <div className="flex-1">
            <h1 className="font-display text-[26px] leading-tight">{s.title}</h1>
            <p className="text-[13px] text-sand-400">{s.hint}</p>
          </div>
          <div className="flex gap-1" role="group" aria-label={s.lang}>
            {(['uz', 'zh'] as const).map(l => (
              <button key={l} className="btn px-2 text-sm" aria-pressed={lang === l} onClick={() => { stop(); setLang(l) }}>{l === 'uz' ? 'UZ' : '中文'}</button>
            ))}
          </div>
        </header>

        {/* screen */}
        <section className="rounded-xl border border-bronze-400/40 bg-gradient-to-b from-[#2a1d14] to-[#1a120c] p-4 shadow-inner">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[44px] leading-none tabular-nums text-[#ffd08a]">{num.padStart(2, '·') || '··'}</span>
            {key && <span className="text-right text-[13px] text-bronze-400">{place}</span>}
          </div>
          {key ? (
            <div className="mt-3 flex gap-3">
              {!key.startsWith('room-') && <CaptionThumbFor hkey={key} />}
              <div className="min-w-0">
                <div className="font-display text-[22px] leading-tight">{title}</div>
                <p className="mt-1 text-[15px] leading-relaxed text-sand-300">
                  {isPlaying && gs.words && lang === 'uz'
                    ? gs.words.map(([w, s0], i) => <span key={i} className={gs.time >= s0 ? 'text-sand-200' : 'text-sand-400/60'}>{w} </span>)
                    : text}
                </p>
              </div>
            </div>
          ) : cur ? <p className="mt-3 text-[15px] text-sand-400">{s.none}</p> : null}
          <div className="mt-3 h-1 rounded bg-bronze-400/15"><div className="h-1 rounded bg-[#ffd08a]" style={{ width: `${progress * 100}%` }} /></div>
        </section>

        {/* keypad */}
        <section className="grid grid-cols-3 gap-2" aria-label="keypad">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
            <button key={d} className="btn h-16 rounded-full text-[26px]" onClick={() => press(d)}>{d}</button>
          ))}
          <button className="btn h-16 rounded-full text-[18px]" onClick={() => setNum('')} aria-label="clear">C</button>
          <button className="btn h-16 rounded-full text-[26px]" onClick={() => press('0')}>0</button>
          <button className="btn h-16 rounded-full !border-[#3f8f4a] !bg-[#2f6b38] text-[24px]" onClick={go} aria-label={s.play}>▶</button>
        </section>
        <div className="grid grid-cols-4 gap-2">
          <button className="btn h-12" onClick={() => start(Math.max(1, (cur || 1) - 1))} aria-label="previous">⏮</button>
          <button className="btn h-12" onClick={() => (isPlaying ? (gs.paused ? resume() : pause()) : key && start(cur))} aria-label="play / pause">{isPlaying && !gs.paused ? '❚❚' : '▶'}</button>
          <button className="btn h-12" onClick={() => stop()} aria-label="stop">■</button>
          <button className="btn h-12" onClick={() => start(Math.min(GUIDE_ORDER.length, (cur || 0) + 1))} aria-label="next">⏭</button>
        </div>
        <a href={SITE} onClick={() => stop()} className="btn flex h-12 items-center justify-center text-[15px]">{s.museum} →</a>
      </div>
    </main>
  )
}
