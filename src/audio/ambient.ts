import {media} from '../media'
// Generative ambient sound for the hall, made entirely with the Web Audio API (no audio files):
// a soft drone on D and A, slowly shifting wind, and occasional plucked notes in a D-based mode
// reminiscent of Central Asian lute music. Ducks under the audio guide.

let ctx: AudioContext | null = null
let master: GainNode | null = null
let timer = 0
let running = false
let music: HTMLAudioElement | null = null

function noiseBuffer(c: AudioContext) {
  const b = c.createBuffer(1, c.sampleRate * 4, c.sampleRate)
  const d = b.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5 }
  return b
}

function pluck(c: AudioContext, out: AudioNode, freq: number, when: number, vol: number) {
  const o = c.createOscillator(), o2 = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter()
  o.type = 'triangle'; o.frequency.value = freq
  o2.type = 'sine'; o2.frequency.value = freq * 2.002
  f.type = 'lowpass'; f.frequency.setValueAtTime(2600, when); f.frequency.exponentialRampToValueAtTime(500, when + 1.6)
  g.gain.setValueAtTime(0.0001, when); g.gain.exponentialRampToValueAtTime(vol, when + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, when + 2.6)
  o.connect(f); o2.connect(f); f.connect(g); g.connect(out)
  o.start(when); o2.start(when); o.stop(when + 2.8); o2.stop(when + 2.8)
}

export function startAmbient() {
  if (running) return
  try {
    ctx = ctx ?? new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
  } catch { return }
  const c = ctx
  c.resume().catch(() => {})
  running = true
  master = c.createGain(); master.gain.value = 0
  master.gain.linearRampToValueAtTime(0.5, c.currentTime + 3)
  const verb = c.createConvolver()
  const ir = c.createBuffer(2, c.sampleRate * 3, c.sampleRate)
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3 }
  verb.buffer = ir
  const wet = c.createGain(); wet.gain.value = 0.35
  verb.connect(wet); wet.connect(master); master.connect(c.destination)

  // the background music bed (a loop cut from the museum's own film); the generative sound below is the fallback
  const el = new Audio(media('./audio/bgm.mp3'))
  el.loop = true
  music = el
  try {
    const src = c.createMediaElementSource(el), mg = c.createGain()
    mg.gain.value = 0.55
    src.connect(mg); mg.connect(master)
  } catch { /* plays outside the graph */ }
  el.play().catch(() => { if (running && music === el) { music = null; generative(c, verb) } })
}

function generative(c: AudioContext, verb: AudioNode) {
  if (!master) return
  // drone
  for (const [f, v] of [[73.42, 0.05], [110, 0.035], [146.83, 0.02]] as const) {
    const o = c.createOscillator(), g = c.createGain(), lp = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain()
    o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = Math.random() * 6 - 3
    lp.type = 'lowpass'; lp.frequency.value = 420
    lfo.frequency.value = 0.05 + Math.random() * 0.05; lg.gain.value = v * 0.4
    g.gain.value = v
    lfo.connect(lg); lg.connect(g.gain)
    o.connect(lp); lp.connect(g); g.connect(master); g.connect(verb)
    o.start(); lfo.start()
  }
  // wind
  const n = c.createBufferSource(); n.buffer = noiseBuffer(c); n.loop = true
  const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.7
  const wg = c.createGain(); wg.gain.value = 0.10
  const wl = c.createOscillator(), wlg = c.createGain(); wl.frequency.value = 0.07; wlg.gain.value = 300
  const wl2 = c.createOscillator(), wl2g = c.createGain(); wl2.frequency.value = 0.11; wl2g.gain.value = 0.06
  wl.connect(wlg); wlg.connect(bp.frequency); wl2.connect(wl2g); wl2g.connect(wg.gain)
  n.connect(bp); bp.connect(wg); wg.connect(master)
  n.start(); wl.start(); wl2.start()

  // plucked phrases: D E F G A Bb C# D (a Hijaz-like colour)
  const scale = [293.66, 311.13, 369.99, 392, 440, 466.16, 554.37, 587.33]
  const phrase = () => {
    if (!running || !ctx) return
    const t0 = c.currentTime + 0.1
    let i = Math.floor(Math.random() * 5)
    const len = 2 + Math.floor(Math.random() * 4)
    for (let k = 0; k < len; k++) {
      i = Math.max(0, Math.min(scale.length - 1, i + (Math.random() < 0.5 ? -1 : 1) * (Math.random() < 0.7 ? 1 : 2)))
      pluck(c, verb, scale[i] / 2, t0 + k * (0.32 + Math.random() * 0.25), 0.05)
    }
    timer = window.setTimeout(phrase, 5000 + Math.random() * 7000)
  }
  timer = window.setTimeout(phrase, 2500)
}

export function stopAmbient() {
  running = false
  clearTimeout(timer)
  if (music) { const el = music; music = null; setTimeout(() => el.pause(), 1500) }
  if (ctx && master) {
    const m = master, c = ctx
    m.gain.cancelScheduledValues(c.currentTime)
    m.gain.setTargetAtTime(0, c.currentTime, 0.4)
    setTimeout(() => { c.close().catch(() => {}); if (ctx === c) { ctx = null; master = null } }, 1500)
  }
}

export function duckAmbient(on: boolean) {
  if (!ctx || !master || !running) return
  master.gain.setTargetAtTime(on ? 0.15 : 0.5, ctx.currentTime, 0.5)
}

// Short filtered impacts, with a quieter reflection from the opposite wall.
let lastStep=0
let sole:AudioBuffer|undefined
export function stepSound(){
 const c=ctx
 if(!running||!master||!c||c.currentTime-lastStep<.41)return
 lastStep=c.currentTime
 sole??=noiseBuffer(c)
 for(const delay of [0,.095]){
  const t=lastStep+delay,b=c.createBufferSource(),filter=c.createBiquadFilter(),g=c.createGain()
  b.buffer=sole;filter.frequency.value=delay?290:540
  g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(delay?.055:.29,t+.011);g.gain.exponentialRampToValueAtTime(.001,t+.19)
  b.connect(filter);filter.connect(g);g.connect(master);b.start(t,Math.random()*3,.21)
 }
}
