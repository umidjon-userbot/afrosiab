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

function wrap(x: CanvasRenderingContext2D, text: string, cx: number, y: number, maxW: number, lh: number) {
  const words = text.split(' ')
  let line = ''
  for (const w of words) {
    const t = line ? line + ' ' + w : w
    if (x.measureText(t).width > maxW && line) { x.fillText(line, cx, y); y += lh; line = w } else line = t
  }
  if (line) x.fillText(line, cx, y)
  return y + lh
}

/** Museum wall panel with a title and body text */
export const panelTex = (key: string, kicker: string, title: string, body: string[], draw?: (x: CanvasRenderingContext2D) => void) => once(`panel-${key}`, () => {
  const [c, x] = canvas(1024, 1280)
  const g = x.createLinearGradient(0, 0, 0, 1280)
  g.addColorStop(0, '#2b2018'); g.addColorStop(1, '#1b140f')
  x.fillStyle = g; x.fillRect(0, 0, 1024, 1280)
  x.strokeStyle = 'rgba(192,138,74,.6)'; x.lineWidth = 3; x.strokeRect(28, 28, 968, 1224)
  x.fillStyle = '#c08a4a'; x.font = '500 34px Marcellus, Georgia, serif'; x.fillText(kicker, 80, 120)
  x.fillStyle = '#efe2c6'; x.font = '600 84px "Cormorant Garamond", Georgia, serif'
  let y = wrap(x, title, 80, 220, 860, 86)
  if (draw) { x.save(); x.translate(80, y - 20); draw(x); x.restore(); y += 380 }
  x.font = '400 38px "Alegreya Sans", system-ui, sans-serif'; x.fillStyle = '#d9c7a4'
  for (const para of body) y = wrap(x, para, 80, y + 18, 860, 52) + 10
  return tex(c)
})

/** Plan of Room 1 used on the discovery panel */
export function drawPlan(x: CanvasRenderingContext2D) {
  const s = 300, ox = 260
  x.strokeStyle = '#e3cfa8'; x.lineWidth = 10
  x.strokeRect(ox, 20, s, s)
  x.fillStyle = '#1b140f'; x.fillRect(ox + s - 6, 20 + s / 2 - 30, 14, 60)
  x.fillStyle = '#c08a4a'; x.fillRect(ox + 4, 20 + s / 2 - 50, 26, 100)
  x.font = '600 30px Marcellus, Georgia, serif'; x.fillStyle = '#efe2c6'; x.textAlign = 'center'
  x.fillText('WEST · embassies', ox - 130, 20 + s / 2 + 10)
  x.fillText('EAST · India · door', ox + s + 150, 20 + s / 2 + 10)
  x.fillText('NORTH · China', ox + s / 2, 4)
  x.fillText('SOUTH · Samarkand', ox + s / 2, 20 + s + 44)
  x.textAlign = 'left'
}
