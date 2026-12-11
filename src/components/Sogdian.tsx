import { useMemo, useRef, useState } from 'react'
import { SOGD_LETTERS, toSogdian } from '../data/sogdian'
import { T, useI18n } from '../i18n'
import { useStore } from '../store'
import { Sheet } from './Overlays'

const FONT = { fontFamily: "'Noto Sans Sogdian', sans-serif" }
const EXAMPLES = ['Samarqand', 'Afrosiyob', 'Soʻgʻd', 'Umidjon']

/** Latin → Sogdian script writer */
export function SogdianSheet() {
  const { setPanel } = useStore()
  const { t } = useI18n()
  const [text, setText] = useState('Samarqand')
  const [copied, setCopied] = useState(false)
  const inp = useRef<HTMLInputElement>(null)
  const tokens = useMemo(() => toSogdian(text), [text])
  const sogd = tokens.map(x => x.glyph).join('')
  const translit = tokens.map(x => x.tr).join('')
  const insert = (s: string) => {
    const el = inp.current
    const a = el?.selectionStart ?? text.length, b = el?.selectionEnd ?? text.length
    const v = text.slice(0, a) + s + text.slice(b)
    setText(v)
    requestAnimationFrame(() => { el?.focus(); el?.setSelectionRange(a + s.length, a + s.length) })
  }
  const copy = async () => {
    try { await navigator.clipboard.writeText(sogd); setCopied(true); setTimeout(() => setCopied(false), 1500) } catch { /* clipboard unavailable */ }
  }

  return (
    <Sheet title={<T k="sgTitle" />} kicker={<T k="sgKicker" inline />} onClose={() => setPanel(null)} wide>
      <div className="space-y-5 p-5">
        <label className="block">
          <span className="font-caps text-[13px] text-bronze-400"><T k="sgInput" inline /></span>
          <input ref={inp} value={text} onChange={e => setText(e.target.value)} lang="uz" dir="ltr" autoCapitalize="off" autoComplete="off" spellCheck={false}
            className="mt-1 w-full rounded-sm border border-bronze-400/40 bg-clay-950/70 px-4 py-3 text-[20px] text-sand-200 outline-none focus:border-bronze-400"
            placeholder={t('sgPlaceholder')} />
        </label>
        <div className="flex flex-wrap gap-1">
          {EXAMPLES.map(e => <button key={e} className="btn px-3 text-sm" onClick={() => setText(e)}>{e}</button>)}
        </div>

        <section className="rounded-sm border border-bronze-400/30 bg-[#efe3c8] p-5 text-[#3a2414]">
          <div className="flex items-start justify-between gap-3">
            <span className="font-caps text-[13px] text-[#7a5532]"><T k="sgOutput" inline /></span>
            <button className="rounded-sm border border-[#7a5532]/50 px-3 py-1 text-[14px] hover:bg-[#7a5532]/10" onClick={copy}>{copied ? t('sgCopied') : t('sgCopy')}</button>
          </div>
          <p dir="rtl" lang="sog" className="mt-2 min-h-[1.6em] break-words text-right text-[56px] leading-[1.6] sm:text-[72px]" style={FONT} aria-label={translit}>
            {sogd || ' '}
          </p>
          <p className="mt-1 text-right font-mono text-[18px] tracking-wide text-[#5a3a20]" dir="ltr">{translit}</p>
        </section>

        {tokens.some(x => x.glyph !== x.src || /\S/.test(x.src)) && (
          <section>
            <h4 className="font-caps text-[13px] text-bronze-400"><T k="sgLetters" inline /></h4>
            <ol dir="rtl" className="mt-2 flex flex-wrap gap-1.5">
              {tokens.filter(x => /\S/.test(x.src)).map((x, i) => (
                <li key={i} className="flex min-w-[52px] flex-col items-center rounded-sm border border-bronze-400/25 bg-clay-950/60 px-2 py-1">
                  <span className="text-[30px] leading-tight text-sand-200" style={FONT}>{x.glyph}</span>
                  <span className="font-mono text-[14px] text-bronze-400" dir="ltr">{x.tr}</span>
                  <span className="text-[12px] text-sand-400" dir="ltr">{x.src}</span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <section>
          <h4 className="font-caps text-[13px] text-bronze-400"><T k="sgAlphabet" inline /></h4>
          <ul className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-7">
            {SOGD_LETTERS.map(l => (
              <li key={l.cp}>
                <button className="btn flex w-full flex-col items-center py-1" onClick={() => insert(l.type)} title={l.name}>
                  <span className="text-[30px] leading-tight" style={FONT}>{String.fromCodePoint(l.cp)}</span>
                  <span className="font-mono text-[14px] text-bronze-400">{l.tr}</span>
                  <span className="text-[11px] text-sand-400">{l.name}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-sm border border-bronze-400/20 p-4 text-[15px] leading-relaxed text-sand-300">
            <h4 className="font-caps text-[13px] text-bronze-400"><T k="sgRulesTitle" inline /></h4>
            <p className="mt-1"><T k="sgRules" /></p>
          </div>
          <div className="rounded-sm border border-bronze-400/20 p-4 text-[15px] leading-relaxed text-sand-300">
            <h4 className="font-caps text-[13px] text-bronze-400"><T k="sgAboutTitle" inline /></h4>
            <p className="mt-1"><T k="sgAbout" /></p>
          </div>
        </section>
        <button className="btn w-full justify-center px-4 py-3 text-[16px]" onClick={() => setPanel('inscription')}>📜 <T k="inOpen" inline /></button>
        <button className="btn w-full justify-center px-4 py-3 text-[16px]" onClick={() => setPanel('frame')}>📷 <T k="frOpen" inline /></button>
        <p className="text-[13px] text-sand-400"><T k="sgHonest" /></p>
      </div>
    </Sheet>
  )
}
