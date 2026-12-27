import {media} from '../media'
import { useEffect, useState } from 'react'
import { INSC_PHOTO, INSCRIPTION } from '../data/inscription'
import { usePhotos } from '../data/photos'
import { T, useI18n } from '../i18n'
import { useStore } from '../store'
import { Sheet } from './Overlays'
import { Credit } from './Photos'

/** The 16 lines of the envoy's inscription, read group by group, with the lines lighting up as they are read. */
export function InscriptionSheet() {
  const { setPanel } = useStore()
  const { t, lang } = useI18n()
  const photos = usePhotos()
  const photo = photos.find(p => p.id === INSC_PHOTO)
  const [active, setActive] = useState(-1)
  const [auto, setAuto] = useState(false)
  const primary = (lang === 'zhuz' ? 'zh' : lang) as 'uz' | 'ru' | 'en' | 'zh'
  const second = lang === 'zhuz' ? ('uz' as const) : null

  // in Uzbek and Chinese each passage is read aloud by the audio guide's voice; other languages advance on a timer
  const withAudio = primary === 'uz' || primary === 'zh'
  useEffect(() => {
    if (!auto) return
    if (active < 0) { const tm = setTimeout(() => setActive(0), 500); return () => clearTimeout(tm) }
    const next = () => { if (active >= INSCRIPTION.length - 1) setAuto(false); else setActive(a => a + 1) }
    if (withAudio) {
      const a = new Audio(media(`./audio/insc-${active + 1}-${primary}.mp3`))
      let done = false
      const go = () => { if (!done) { done = true; setTimeout(next, 700) } }
      a.onended = go
      a.onerror = () => setTimeout(go, Math.max(3500, INSCRIPTION[active][primary].length * (primary === 'zh' ? 220 : 65)))
      a.play().catch(() => setTimeout(go, Math.max(3500, INSCRIPTION[active][primary].length * (primary === 'zh' ? 220 : 65))))
      return () => { done = true; a.pause() }
    }
    const tm = setTimeout(next, Math.max(3500, INSCRIPTION[active][primary].length * 65))
    return () => clearTimeout(tm)
  }, [auto, active, primary, withAudio])

  const lit = (n: number) => active >= 0 && n >= INSCRIPTION[active].lines[0] && n <= INSCRIPTION[active].lines[1]
  const read = (n: number) => active >= 0 && n < INSCRIPTION[active].lines[0]

  return (
    <Sheet title={<T k="inTitle" />} kicker={<T k="inKicker" inline />} onClose={() => setPanel(null)} wide>
      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,360px)_1fr]">
        <div className="space-y-3">
          {/* the sixteen lines, drawn as glowing strokes — a scheme, not the letters themselves */}
          <div className="relative overflow-hidden rounded-sm border border-bronze-400/30 bg-[#140d08] p-4">
            {photo && <img src={photo.thumb ?? photo.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-25" />}
            <div className="relative flex h-[230px] items-stretch justify-between gap-1">
              {Array.from({ length: 16 }, (_, i) => i + 1).map(n => (
                <button key={n} className="group flex flex-1 flex-col items-center gap-1" onClick={() => { setAuto(false); setActive(INSCRIPTION.findIndex(g => n >= g.lines[0] && n <= g.lines[1])) }}
                  aria-label={`${t('inLine')} ${n}`}>
                  <span className={`w-[3px] flex-1 rounded-full transition-all duration-700 ${lit(n) ? 'bg-[#fff1cf] shadow-[0_0_10px_3px_rgba(255,214,150,.85)]' : read(n) ? 'bg-[#c8a26e]/70' : 'bg-[#6d5238]/70 group-hover:bg-[#a5825a]'}`}
                    style={{ minHeight: 60 + ((n * 37) % 5) * 22 }} />
                  <span className={`font-mono text-[11px] ${lit(n) ? 'text-[#ffe2b0]' : 'text-sand-400'}`}>{n}</span>
                </button>
              ))}
            </div>
          </div>
          <p className="text-[13px] text-sand-400"><T k="inScheme" /></p>
          <div className="flex gap-2">
            <button className="btn flex-1 px-4 py-2" onClick={() => { setActive(-1); setAuto(true) }}>{withAudio ? '🎧' : '▶'} <T k="inPlay" inline /></button>
            {auto && <button className="btn px-4" onClick={() => setAuto(false)}>❚❚</button>}
          </div>
          {photo && (
            <figure className="hidden lg:block">
              <img src={photo.thumb ?? photo.src} alt={photo.title} className="w-full rounded-sm border border-bronze-400/30" />
              <figcaption className="mt-1"><Credit p={photo} /></figcaption>
            </figure>
          )}
        </div>

        <ol className="space-y-2">
          {INSCRIPTION.map((g, i) => (
            <li key={i}>
              <button onClick={() => { setAuto(false); setActive(i) }}
                className={`w-full rounded-sm border px-4 py-3 text-left transition-colors duration-500 ${i === active ? 'border-bronze-400 bg-bronze-500/20' : 'border-bronze-400/20 hover:border-bronze-400/50'}`}>
                <span className="font-mono text-[12px] text-bronze-400">
                  {t('inLines')} {g.lines[0] === g.lines[1] ? g.lines[0] : `${g.lines[0]}–${g.lines[1]}`}{g.debated ? ` · ${t('inDebated')}` : ''}
                </span>
                <span className={`mt-1 block leading-relaxed ${i === active ? 'text-[19px] text-[#ffe9c4]' : 'text-[16px] text-sand-300'}`}>{g[primary]}</span>
                {second && <span className="mt-1 block text-[15px] text-sand-400">{g[second]}</span>}
              </button>
            </li>
          ))}
          <li className="pt-2 text-[13px] leading-relaxed text-sand-400"><T k="inSource" /></li>
        </ol>
      </div>
    </Sheet>
  )
}
