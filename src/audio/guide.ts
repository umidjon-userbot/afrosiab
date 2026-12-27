import {media} from '../media'
// Audio guide player: AI-voiced MP3 clips (public/audio/<id>-<lang>.mp3, Uzbek and Chinese)
// with word timings for synced captions; other languages use the browser's speech synthesis.
import { useSyncExternalStore } from 'react'

export type GuideLang = 'uz' | 'zh' | 'en' | 'ru'
interface ClipInfo { duration: number; words: [string, number, number][] }

let index: Record<string, ClipInfo> | null = null
let indexP: Promise<Record<string, ClipInfo>> | null = null
export function loadAudioIndex() {
  if (!indexP) indexP = fetch(media('./audio/index.json')).then(r => (r.ok ? r.json() : {})).catch(() => ({})).then(j => (index = j))
  return indexP
}

export interface GuideState {
  playing: boolean
  paused: boolean
  key: string | null
  text: string
  words: [string, number, number][] | null
  time: number
  source: 'ai' | 'tts' | null
}
let state: GuideState = { playing: false, paused: false, key: null, text: '', words: null, time: 0, source: null }
const subs = new Set<() => void>()
const emit = (s: Partial<GuideState>) => { state = { ...state, ...s }; subs.forEach(f => f()) }
export const useGuide = () => useSyncExternalStore(cb => (subs.add(cb), () => subs.delete(cb)), () => state)
export const guideState = () => state

let audio: HTMLAudioElement | null = null
let raf = 0
let finish: (() => void) | null = null
const duckers = new Set<(on: boolean) => void>()
export const onDuck = (f: (on: boolean) => void) => { duckers.add(f); return () => duckers.delete(f) }

export function hasClip(key: string, lang: GuideLang) { return !!index?.[`${key}-${lang}`] }

export function stop() {
  cancelAnimationFrame(raf)
  if (audio) { audio.pause(); audio.src = ''; audio = null }
  try { window.speechSynthesis?.cancel() } catch { /* ignore */ }
  const f = finish; finish = null
  duckers.forEach(d => d(false))
  emit({ playing: false, paused: false, key: null, words: null, time: 0, source: null })
  f?.()
}

export function pause() {
  if (!state.playing) return
  if (audio) audio.pause(); else try { window.speechSynthesis.pause() } catch { /* ignore */ }
  emit({ paused: true })
}
export function resume() {
  if (!state.paused) return
  if (audio) audio.play().catch(() => {}); else try { window.speechSynthesis.resume() } catch { /* ignore */ }
  emit({ paused: false })
}

const TTS_LANG: Record<GuideLang, string> = { en: 'en-GB', ru: 'ru-RU', uz: 'uz-UZ', zh: 'zh-CN' }
export function ttsAvailable(lang: GuideLang) {
  try {
    const v = window.speechSynthesis?.getVoices() ?? []
    return v.some(x => x.lang.toLowerCase().startsWith(TTS_LANG[lang].slice(0, 2)))
  } catch { return false }
}

/**
 * Play the narration `key` in `lang`. Resolves when it ends or is stopped.
 * `fallbackText` is spoken by the browser if no AI clip exists.
 */
export async function play(key: string, lang: GuideLang, fallbackText: string): Promise<void> {
  stop()
  await loadAudioIndex()
  return new Promise<void>(resolve => {
    finish = resolve
    duckers.forEach(d => d(true))
    const clip = index?.[`${key}-${lang}`]
    if (clip) {
      const a = new Audio(media(`./audio/${key}-${lang}.mp3`))
      audio = a
      emit({ playing: true, paused: false, key, text: fallbackText || clip.words.map(w => w[0]).join(lang === 'zh' ? '' : ' '), words: clip.words, time: 0, source: 'ai' })
      const tick = () => { if (audio === a) { emit({ time: a.currentTime }); raf = requestAnimationFrame(tick) } }
      a.onended = () => { if (audio === a) { audio = null; stop() } }
      a.onerror = () => { if (audio === a) { audio = null; speak(key, lang, fallbackText) } }
      a.play().then(() => { raf = requestAnimationFrame(tick) }).catch(() => { if (audio === a) { audio = null; speak(key, lang, fallbackText) } })
    } else speak(key, lang, fallbackText)
  })
}

function speak(key: string, lang: GuideLang, text: string) {
  const synth = window.speechSynthesis
  // Only use the browser voice if it really speaks this language — a foreign voice reading Uzbek/Chinese sounds wrong
  const voice = synth?.getVoices().find(v => v.lang.toLowerCase().startsWith(TTS_LANG[lang].slice(0, 2)))
  if (!synth || !text || !voice) {
    // no voice at all: show the caption for a reading-time period
    emit({ playing: true, paused: false, key, text, words: null, time: 0, source: null })
    const ms = Math.min(20000, 2500 + text.length * 55)
    const t = setTimeout(() => { if (state.key === key) stop() }, ms)
    finish = ((f: (() => void) | null) => () => { clearTimeout(t); f?.() })(finish)
    return
  }
  const u = new SpeechSynthesisUtterance(text)
  u.lang = TTS_LANG[lang]
  u.voice = voice
  u.rate = 0.95
  u.onend = () => { if (state.key === key) stop() }
  u.onerror = () => { if (state.key === key) stop() }
  emit({ playing: true, paused: false, key, text, words: null, time: 0, source: 'tts' })
  synth.speak(u)
}
