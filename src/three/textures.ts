import * as THREE from 'three'
import { rng } from '../art/painter'

function canvas(w: number, h: number) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  return [c, c.getContext('2d')!] as const
}

function tex(c: HTMLCanvasElement, repeat?: [number, number], srgb = true) {
  const t = new THREE.CanvasTexture(c)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat) }
  return t
}

const memo = new Map<string, THREE.Texture>()
const once = (k: string, f: () => THREE.Texture) => memo.get(k) ?? (memo.set(k, f()), memo.get(k)!)

/** Rough lime/clay plaster for the walls */
export const plasterTex = (rx: number, ry: number) => once(`plaster${rx}x${ry}`, () => {
  const [c, x] = canvas(512, 512)
  const r = rng(9)
  x.fillStyle = '#6a5440'; x.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 60; i++) {
    const g = x.createRadialGradient(r() * 512, r() * 512, 0, r() * 512, r() * 512, 40 + r() * 120)
    g.addColorStop(0, `rgba(${r() < .5 ? '140,112,84' : '60,44,30'},${.12 + r() * .14})`); g.addColorStop(1, 'rgba(0,0,0,0)')
    x.fillStyle = g; x.fillRect(0, 0, 512, 512)
  }
  for (let i = 0; i < 16000; i++) { x.fillStyle = r() < .5 ? `rgba(30,20,12,${r() * .22})` : `rgba(200,176,140,${r() * .16})`; x.fillRect(r() * 512, r() * 512, 1.6, 1.6) }
  x.strokeStyle = 'rgba(30,20,12,.35)'; x.lineWidth = 1
  for (let i = 0; i < 14; i++) { let px = r() * 512, py = r() * 512; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 10; k++) { px += (r() - .5) * 40; py += r() * 26; x.lineTo(px, py) } x.stroke() }
  return tex(c, [rx, ry])
})

/** Fired-brick / stone floor */
export const floorTex = (rx: number, ry: number) => once(`floor${rx}x${ry}`, () => {
  const [c, x] = canvas(512, 512)
  const r = rng(21)
  x.fillStyle = '#2a1f17'; x.fillRect(0, 0, 512, 512)
  const n = 4, s = 512 / n
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const v = 50 + r() * 26
    x.fillStyle = `rgb(${v + 12},${v},${v - 12})`
    x.fillRect(i * s + 3, j * s + 3, s - 6, s - 6)
    for (let k = 0; k < 500; k++) { x.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '200,170,130'},${r() * .12})`; x.fillRect(i * s + r() * s, j * s + r() * s, 2, 2) }
  }
  return tex(c, [rx, ry])
})

/** Soft round sprite for dust motes */
export const dustSprite = () => once('dust', () => {
  const [c, x] = canvas(64, 64)
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32)
  g.addColorStop(0, 'rgba(255,236,200,1)'); g.addColorStop(.35, 'rgba(255,220,170,.45)'); g.addColorStop(1, 'rgba(255,220,170,0)')
  x.fillStyle = g; x.fillRect(0, 0, 64, 64)
  return tex(c)
})

const CJK = /[\u3400-\u9fff]/
/** split text into lines that fit maxW (by word, or by character for Chinese) */
function lines(x: CanvasRenderingContext2D, text: string, maxW: number) {
  const units = CJK.test(text) ? Array.from(text) : text.split(' ')
  const sep = CJK.test(text) ? '' : ' '
  const out: string[] = []
  let line = ''
  for (const u of units) {
    const t = line ? line + sep + u : u
    if (x.measureText(t).width > maxW && line) { out.push(line); line = u } else line = t
  }
  if (line) out.push(line)
  return out
}

type PinyinFn = (s: string) => string
/** draw wrapped text; Chinese lines get a pinyin line above when `py` is given */
function block(x: CanvasRenderingContext2D, text: string, cx: number, y: number, maxW: number, size: number, lh: number, py?: PinyinFn) {
  const zh = CJK.test(text)
  const ls = lines(x, text, maxW)
  for (const l of ls) {
    if (zh && py) {
      const f = x.font
      x.save(); x.font = `400 ${Math.round(size * 0.42)}px "Pinyin", "Alegreya Sans", system-ui, sans-serif`; x.globalAlpha = 0.8
      x.fillText(py(l), cx, y - size * 0.92)
      x.restore(); x.font = f
      y += size * 0.45
    }
    x.fillText(l, cx, y); y += lh
  }
  return y
}

export interface PanelText { kicker: string; title: string; body: string[] }
/** Museum wall panel; `second` adds the Uzbek text under the Chinese in bilingual mode */
export const panelTex = (key: string, a: PanelText, second: PanelText | null, py?: PinyinFn, draw?: (x: CanvasRenderingContext2D) => void) => once(`panel-${key}`, () => {
  const [c, x] = canvas(1024, 1280)
  const g = x.createLinearGradient(0, 0, 0, 1280)
  g.addColorStop(0, '#2b2018'); g.addColorStop(1, '#1b140f')
  x.fillStyle = g; x.fillRect(0, 0, 1024, 1280)
  x.strokeStyle = 'rgba(192,138,74,.6)'; x.lineWidth = 3; x.strokeRect(28, 28, 968, 1224)
  const dense = !!second || !!py
  x.fillStyle = '#c08a4a'; x.font = '500 32px Marcellus, "Noto Sans SC", Georgia, serif'
  x.fillText(second ? `${a.kicker} · ${second.kicker}` : a.kicker, 80, 110)
  x.fillStyle = '#efe2c6'; x.font = `600 ${dense ? 66 : 84}px "Cormorant Garamond", "Noto Serif SC", Georgia, serif`
  let y = block(x, a.title, 80, py ? 230 : 200, 860, dense ? 66 : 84, dense ? 74 : 86, py)
  if (second) { x.font = '600 44px "Cormorant Garamond", Georgia, serif'; x.fillStyle = '#d9c7a4'; y = block(x, second.title, 80, y + 4, 860, 44, 50) }
  if (draw) { x.save(); x.translate(80, y - 10); draw(x); x.restore(); y += 380 }
  const bodySize = dense ? 32 : 38
  for (let i = 0; i < a.body.length; i++) {
    x.font = `400 ${bodySize}px "Alegreya Sans", "Noto Sans SC", system-ui, sans-serif`; x.fillStyle = '#e3d3b2'
    y = block(x, a.body[i], 80, y + (py ? 40 : 18), 860, bodySize, bodySize * 1.38, py) + 4
    if (second?.body[i]) { x.font = '400 28px "Alegreya Sans", system-ui, sans-serif'; x.fillStyle = '#b9a787'; y = block(x, second.body[i], 80, y + 4, 860, 28, 36) + 6 }
  }
  return tex(c)
})

/** Plan of Room 1 used on the discovery panel */
export function drawPlan(x: CanvasRenderingContext2D, L: { west: string; east: string; north: string; south: string } = { west: 'WEST · embassies', east: 'EAST · India · door', north: 'NORTH · China', south: 'SOUTH · Samarkand' }) {
  const s = 300, ox = 260
  x.strokeStyle = '#e3cfa8'; x.lineWidth = 10
  x.strokeRect(ox, 20, s, s)
  x.fillStyle = '#1b140f'; x.fillRect(ox + s - 6, 20 + s / 2 - 30, 14, 60)
  x.fillStyle = '#c08a4a'; x.fillRect(ox + 4, 20 + s / 2 - 50, 26, 100)
  x.font = '600 26px Marcellus, "Noto Sans SC", Georgia, serif'; x.fillStyle = '#efe2c6'; x.textAlign = 'center'
  x.fillText(L.west, ox - 130, 20 + s / 2 + 10)
  x.fillText(L.east, ox + s + 150, 20 + s / 2 + 10)
  x.fillText(L.north, ox + s / 2, 4)
  x.fillText(L.south, ox + s / 2, 20 + s + 44)
  x.textAlign = 'left'
}
