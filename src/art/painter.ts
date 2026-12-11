// Low-level drawing kit for the schematic mural renderings.
// Every shape goes through Painter.shape so the same figure data can be drawn
// as a coloured painting or as an archaeologist's line documentation.

export type Mode = 'color' | 'line' | 'mask'

export const PAL = {
  lapis: '#22407a', lapisDeep: '#142a55', ochre: '#c27a36', red: '#9a2f22', redDeep: '#6e2018',
  white: '#ece2cc', cream: '#e2cfa6', green: '#4d7a5a', black: '#1c1512', gold: '#d6a446',
  skin: '#e7c4a0', skin2: '#c99a73', pink: '#d59a84', brown: '#7b4a2b', grey: '#8d8677',
  water: '#2f6a78', waterDeep: '#1d4c5a', leopard: '#d7a24c', sand: '#c9ad7f', yellow: '#e0b24f',
}

export function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5
    return ((s >>> 0) % 100000) / 100000
  }
}

export class Painter {
  constructor(public ctx: CanvasRenderingContext2D, public mode: Mode) {}
  outline = '#3a170e'
  shape(color: string, build: (c: CanvasRenderingContext2D) => void, o: { stroke?: boolean; lw?: number; alpha?: number } = {}) {
    const c = this.ctx
    c.save()
    c.beginPath()
    build(c)
    if (this.mode === 'mask') {
      c.fillStyle = '#fff'
      c.fill()
    } else if (this.mode === 'line') {
      c.fillStyle = '#efe7d4'
      c.fill()
      c.strokeStyle = '#2a2018'
      c.lineWidth = (o.lw ?? 2.4) * 0.9
      c.lineJoin = 'round'
      c.stroke()
    } else {
      c.globalAlpha = o.alpha ?? 1
      c.fillStyle = color
      c.fill()
      if (o.stroke !== false) {
        c.globalAlpha = 0.85
        c.strokeStyle = this.outline
        c.lineWidth = o.lw ?? 2.4
        c.lineJoin = 'round'
        c.stroke()
      }
    }
    c.restore()
  }
  line(color: string, build: (c: CanvasRenderingContext2D) => void, lw = 3) {
    const c = this.ctx
    c.save()
    c.beginPath()
    build(c)
    c.strokeStyle = this.mode === 'line' ? '#2a2018' : this.mode === 'mask' ? '#fff' : color
    c.lineWidth = this.mode === 'line' ? Math.max(1.6, lw * 0.6) : lw
    c.lineCap = 'round'
    c.lineJoin = 'round'
    c.stroke()
    c.restore()
  }
  /** decorative detail – drawn only in colour mode (line drawings stay clean) */
  detail(fn: (c: CanvasRenderingContext2D) => void) {
    if (this.mode !== 'color') return
    const c = this.ctx
    c.save(); fn(c); c.restore()
  }
}

export const ell = (x: number, y: number, rx: number, ry: number, rot = 0) => (c: CanvasRenderingContext2D) =>
  c.ellipse(x, y, Math.abs(rx), Math.abs(ry), rot, 0, Math.PI * 2)

export const poly = (pts: number[][]) => (c: CanvasRenderingContext2D) => {
  c.moveTo(pts[0][0], pts[0][1])
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1])
  c.closePath()
}

/** irregular closed outline through the given points, with noise along edges */
export function jagged(pts: number[][], amp: number, seed: number, step = 18): Path2D {
  const r = rng(seed)
  const p = new Path2D()
  let first = true
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i]
    const [x1, y1] = pts[(i + 1) % pts.length]
    const len = Math.hypot(x1 - x0, y1 - y0)
    const n = Math.max(1, Math.round(len / step))
    for (let k = 0; k < n; k++) {
      const t = k / n
      const nx = -(y1 - y0) / (len || 1), ny = (x1 - x0) / (len || 1)
      const d = (r() - 0.5) * 2 * amp
      const x = x0 + (x1 - x0) * t + nx * d
      const y = y0 + (y1 - y0) * t + ny * d
      if (first) { p.moveTo(x, y); first = false } else p.lineTo(x, y)
    }
  }
  p.closePath()
  return p
}

export function blob(cx: number, cy: number, r: number, seed: number): number[][] {
  const rr = rng(seed)
  const pts: number[][] = []
  const n = 9
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const k = r * (0.6 + rr() * 0.6)
    pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k * 0.8])
  }
  return pts
}
