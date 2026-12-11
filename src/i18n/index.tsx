import { pinyin } from 'pinyin-pro'
import { Fragment, memo, useMemo, type ReactNode } from 'react'
import { useStore } from '../store'
import { en, type Lang, type Pack, type UiKey } from './en'
import { PACKS, primaryPack, secondaryPack } from './packs'

export type { Lang, Pack, UiKey }
export { PACKS, primaryPack, secondaryPack }

export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: 'uz', label: 'O‘zbekcha', short: 'UZ' },
  { id: 'ru', label: 'Русский', short: 'RU' },
  { id: 'en', label: 'English', short: 'EN' },
  { id: 'zh', label: '中文', short: '中' },
  { id: 'zhuz', label: '中文 + O‘zbekcha', short: '中+UZ' },
]


const fill = (s: string, vars?: Record<string, string | number>) =>
  vars ? s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? '')) : s

export function useI18n() {
  const { lang, pinyinOn } = useStore()
  return useMemo(() => {
    const P = primaryPack(lang)
    const S = secondaryPack(lang)
    /** plain string in the primary language (for attributes, canvas, aria) */
    const t = (k: UiKey, vars?: Record<string, string | number>) => fill(P.ui[k] ?? en.ui[k], vars)
    /** "主 / second" in bilingual mode, else primary only — for short attribute text */
    const tt = (k: UiKey, vars?: Record<string, string | number>) => (S ? `${t(k, vars)} / ${fill(S.ui[k], vars)}` : t(k, vars))
    return { lang, P, S, t, tt, pinyinOn: pinyinOn && (lang === 'zh' || lang === 'zhuz'), isZh: lang === 'zh' || lang === 'zhuz' }
  }, [lang, pinyinOn])
}

const HAN = /[㐀-鿿]/

/** Chinese text with pinyin above every character (ruby) */
export const Ruby = memo(function Ruby({ text }: { text: string }) {
  const parts = useMemo(() => {
    if (!HAN.test(text)) return null
    return pinyin(text, { type: 'all', toneType: 'symbol' }) as { origin: string; pinyin: string; isZh: boolean }[]
  }, [text])
  if (!parts) return <>{text}</>
  return (
    <span className="zh-ruby">
      {parts.map((p, i) => p.isZh
        ? <ruby key={i}>{p.origin}<rt>{p.pinyin}</rt></ruby>
        : <Fragment key={i}>{p.origin}</Fragment>)}
    </span>
  )
})

/**
 * Text from the language packs. In "中文 + O‘zbekcha" mode both languages are shown,
 * Chinese first (with pinyin when enabled) and Uzbek underneath.
 */
export function Tx({ get, vars, inline, className }: {
  get: (p: Pack) => string | undefined
  vars?: Record<string, string | number>
  inline?: boolean
  className?: string
}) {
  const { P, S, pinyinOn, isZh } = useI18n()
  const a = fill(get(P) ?? get(en) ?? '', vars)
  const main: ReactNode = isZh && pinyinOn ? <Ruby text={a} /> : a
  if (!S) return className ? <span className={className}>{main}</span> : <>{main}</>
  const b = fill(get(S) ?? '', vars)
  if (inline) return <span className={className}>{main}<span className="bi-sep"> · </span><span className="bi-second">{b}</span></span>
  return (
    <span className={`bi ${className ?? ''}`}>
      <span className="bi-first">{main}</span>
      <span className="bi-second block">{b}</span>
    </span>
  )
}

/** shorthand for UI keys */
export const T = ({ k, vars, inline, className }: { k: UiKey; vars?: Record<string, string | number>; inline?: boolean; className?: string }) =>
  <Tx get={p => p.ui[k]} vars={vars} inline={inline} className={className} />

/** Strings for canvas drawing: pairs in bilingual mode */
export function canvasStrings(l: Lang) {
  const P = primaryPack(l), S = secondaryPack(l)
  return { P, S }
}
