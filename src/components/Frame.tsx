import { useEffect, useRef, useState } from 'react'
import { drawMotif, MOTIFS, motifById, type MotifId } from '../data/motifs'
import { toSogdian } from '../data/sogdian'
import { T, Tx, useI18n } from '../i18n'
import { useStore } from '../store'
import { Sheet } from './Overlays'

const W = 1080, H = 1350
const CX = 540, CY = 540, R_IN = 330, R_OUT = 396

/** silk colourings: ground, small-roundel fill, ring, motif, details */
const PALETTES = {
  red: { ground: '#7a2318', fill: '#efe0bf', ring: '#c08a4a', motif: '#1f3357', detail: '#efe0bf', light: '#c08a4a', band: '#1f3357' },
  blue: { ground: '#1d3053', fill: '#ead6aa', ring: '#c08a4a', motif: '#7a2318', detail: '#ead6aa', light: '#fff4dc', band: '#7a2318' },
  green: { ground: '#2c4636', fill: '#efe0bf', ring: '#c08a4a', motif: '#7a2318', detail: '#efe0bf', light: '#fff4dc', band: '#7a2318' },
} as const
type PaletteId = keyof typeof PALETTES

/** small pearl roundel with an animal, as on Sogdian silks */
function smallRoundel(g: CanvasRenderingContext2D, x: number, y: number, r: number, motif: MotifId, pal: (typeof PALETTES)[PaletteId], flip: boolean) {
  g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = pal.ring; g.fill()
  g.beginPath(); g.arc(x, y, r * 0.8, 0, Math.PI * 2); g.fillStyle = pal.fill; g.fill()
  const n = Math.max(14, Math.round(r / 4.2))
  g.fillStyle = '#fff8e6'
  for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, r * 0.075, 0, Math.PI * 2); g.fill() }
  drawMotif(g, motifById(motif), x, y, r * 1.45, { main: pal.motif, detail: pal.detail, light: pal.light }, flip)
}
/** four-petal rosette that links the roundels */
function rosette(g: CanvasRenderingContext2D, x: number, y: number, s: number, pal: (typeof PALETTES)[PaletteId]) {
  g.fillStyle = pal.fill
  for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + Math.PI / 4; g.beginPath(); g.ellipse(x + Math.cos(a) * s, y + Math.sin(a) * s, s, s * 0.45, a, 0, Math.PI * 2); g.fill() }
  g.fillStyle = pal.ring; g.beginPath(); g.arc(x, y, s * 0.45, 0, Math.PI * 2); g.fill()
}

/** "Be a Sogdian envoy": your photo in a pearl-roundel frame with your name in Sogdian script. Everything stays on the device. */
export function FrameSheet() {
  const { setPanel } = useStore()
  const { t } = useI18n()
  const cv = useRef<HTMLCanvasElement>(null)
  const [img, setImg] = useState<HTMLImageElement | null>(null)
  const [name, setName] = useState('')
  const [zoom, setZoom] = useState(1)
  const [off, setOff] = useState({ x: 0, y: 0 })
  const [fontsReady, setFontsReady] = useState(false)
  const [msg, setMsg] = useState('')
  const [motif, setMotif] = useState<MotifId>('senmurv')
  const [palId, setPalId] = useState<PaletteId>('red')
  const drag = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    Promise.all([
      document.fonts.load('92px "Noto Sans Sogdian"', '\u{10F30}\u{10F31}'),
      document.fonts.load('600 64px "Cormorant Garamond"'),
      document.fonts.load('400 30px "Alegreya Sans"'),
    ]).catch(() => null).then(() => setFontsReady(true))
  }, [])

  const pick = (f?: File) => {
    if (!f) return
    const url = URL.createObjectURL(f)
    const im = new Image()
    im.onload = () => { setImg(im); setZoom(1); setOff({ x: 0, y: 0 }) }
    im.src = url
  }

  const tokens = toSogdian(name.trim())
  const sogd = tokens.map(x => x.glyph).join('')
  const translit = tokens.map(x => x.tr).join('')

  useEffect(() => {
    const c = cv.current; if (!c) return
    const g = c.getContext('2d')!
    const pal = PALETTES[palId]
    // silk ground with a lattice of small pearl roundels; neighbours face each other as on real silks
    g.fillStyle = pal.ground; g.fillRect(0, 0, W, H)
    const step = 216, r = 84
    for (let row = -1; row * step < H + step; row++) for (let col = -1; col * step < W + step; col++) {
      const x = col * step + (row % 2 ? step / 2 : 0) + 24, y = row * step * 0.87 + 40
      smallRoundel(g, x, y, r, motif, pal, (col + row) % 2 === 0)
    }
    for (let row = -1; row * step < H + step; row++) for (let col = -1; col * step < W + step; col++) {
      const x = col * step + (row % 2 ? 0 : step / 2) + 24, y = row * step * 0.87 + 40
      rosette(g, x, y + step * 0.29, 14, pal)
    }
    // border
    g.strokeStyle = pal.ring; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14)
    // portrait (or an empty disc with a hint)
    g.save(); g.beginPath(); g.arc(CX, CY, R_IN, 0, Math.PI * 2); g.clip()
    g.fillStyle = pal.fill; g.fillRect(CX - R_IN, CY - R_IN, R_IN * 2, R_IN * 2)
    if (img) {
      const s = (R_IN * 2 / Math.min(img.width, img.height)) * zoom
      const w = img.width * s, h = img.height * s
      g.drawImage(img, CX - w / 2 + off.x, CY - h / 2 + off.y, w, h)
    } else {
      drawMotif(g, motifById(motif), CX, CY - 30, 380, { main: pal.motif, detail: pal.fill, light: pal.light })
      g.fillStyle = pal.motif; g.font = '400 34px "Alegreya Sans", sans-serif'; g.textAlign = 'center'
      g.fillText(t('frPlace'), CX, CY + 230)
    }
    g.restore()
    // the big pearl band around the portrait
    g.beginPath(); g.arc(CX, CY, R_OUT + 10, 0, Math.PI * 2); g.arc(CX, CY, R_OUT, 0, Math.PI * 2, true); g.fillStyle = pal.ring; g.fill()
    g.beginPath(); g.arc(CX, CY, R_OUT, 0, Math.PI * 2); g.arc(CX, CY, R_IN, 0, Math.PI * 2, true)
    g.fillStyle = pal.band; g.fill()
    g.lineWidth = 5; g.strokeStyle = pal.ring
    g.beginPath(); g.arc(CX, CY, R_IN, 0, Math.PI * 2); g.stroke()
    const N = 42, rp = (R_IN + R_OUT) / 2
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, x = CX + Math.cos(a) * rp, y = CY + Math.sin(a) * rp
      const gr = g.createRadialGradient(x - 5, y - 6, 2, x, y, 17)
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#efe6d6'); gr.addColorStop(1, '#b9a98e')
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 15, 0, Math.PI * 2); g.fill()
    }
    // name plate
    const py = 1000, ph = 290
    g.fillStyle = '#efe2c6'; g.strokeStyle = pal.ring; g.lineWidth = 6
    g.beginPath(); g.roundRect(90, py, W - 180, ph, 18); g.fill(); g.stroke()
    g.textAlign = 'center'; g.fillStyle = '#3a2414'
    if (sogd) {
      g.save(); g.direction = 'rtl'
      g.font = '84px "Noto Sans Sogdian", sans-serif'
      let fs = 84; while (g.measureText(sogd).width > W - 260 && fs > 40) { fs -= 4; g.font = `${fs}px "Noto Sans Sogdian", sans-serif` }
      g.fillText(sogd, CX, py + 92); g.restore()
      g.font = '400 28px "Alegreya Sans", sans-serif'; g.fillStyle = '#7a5532'; g.fillText(translit, CX, py + 134)
    }
    g.font = '600 54px "Cormorant Garamond", serif'; g.fillStyle = '#3a2414'
    g.fillText(name.trim() || ' ', CX, sogd ? py + 192 : py + 120)
    g.font = '400 24px "Alegreya Sans", sans-serif'; g.fillStyle = '#7a5532'
    g.fillText(t('frCaption'), CX, py + 236)
    g.font = '400 21px "Alegreya Sans", sans-serif'; g.fillText('umidjon-userbot.github.io/afrosiab', CX, py + 268)
  }, [img, zoom, off, name, sogd, translit, fontsReady, t, motif, palId])

  const toBlob = () => new Promise<Blob | null>(res => cv.current!.toBlob(res, 'image/jpeg', 0.92))
  const fileName = `afrosiyob-${(name.trim() || 'elchi').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`
  // inside a Claude artifact, files go through its downloads capability; on the website a normal download link works
  const dl = useRef<Promise<{ save: (r: { filename: string; data: Blob }) => Promise<unknown> } | null> | null>(null)
  useEffect(() => {
    const c = (window as unknown as { claude?: { use?: (n: string) => Promise<unknown> } }).claude
    if (c?.use) dl.current = c.use('downloads').catch(() => null) as typeof dl.current
  }, [])
  const save = async () => {
    const b = await toBlob(); if (!b) return
    const ns = dl.current ? await dl.current : null
    if (ns) { try { await ns.save({ filename: fileName, data: b }) } catch { /* declined or unavailable */ } return }
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fileName; a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 4000)
  }
  const share = async () => {
    const b = await toBlob(); if (!b) return
    const f = new File([b], fileName, { type: 'image/jpeg' })
    const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
    if (nav.share && nav.canShare?.({ files: [f] })) { try { await nav.share({ files: [f], title: t('frTitle') }) } catch { /* cancelled */ } }
    else { setMsg(t('frNoShare')); save() }
  }

  // drag the photo inside the roundel
  const toCanvas = (dx: number, dy: number) => { const r = cv.current!.getBoundingClientRect(); return { x: dx * W / r.width, y: dy * H / r.height } }

  return (
    <Sheet title={<T k="frTitle" />} kicker={<T k="frKicker" inline />} onClose={() => setPanel(null)} wide>
      <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,420px)_1fr]">
        <canvas ref={cv} width={W} height={H} className="w-full touch-none rounded-sm border border-bronze-400/30"
          aria-label={t('frTitle')}
          onPointerDown={e => { (e.target as Element).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY } }}
          onPointerMove={e => { if (!drag.current || !img) return; const d = toCanvas(e.clientX - drag.current.x, e.clientY - drag.current.y); drag.current = { x: e.clientX, y: e.clientY }; setOff(o => ({ x: o.x + d.x, y: o.y + d.y })) }}
          onPointerUp={() => { drag.current = null }} />
        <div className="space-y-4">
          <label className="btn flex w-full cursor-pointer justify-center px-4 py-3 text-[16px]">
            📷 <T k="frPick" inline />
            <input type="file" accept="image/*" className="hidden" onChange={e => pick(e.target.files?.[0])} />
          </label>
          <label className="block">
            <span className="font-caps text-[13px] text-bronze-400"><T k="frName" inline /></span>
            <input value={name} onChange={e => setName(e.target.value)} maxLength={28} placeholder={t('sgPlaceholder')}
              className="mt-1 w-full rounded-sm border border-bronze-400/40 bg-clay-950/70 px-4 py-3 text-[18px] text-sand-200 outline-none focus:border-bronze-400" />
          </label>
          <div>
            <span className="font-caps text-[13px] text-bronze-400"><T k="frMotif" inline /></span>
            <div className="mt-1 grid grid-cols-2 gap-1 sm:grid-cols-3">
              {MOTIFS.map(m => (
                <button key={m.id} className="btn px-2 py-2 text-[14px]" aria-pressed={m.id === motif} onClick={() => setMotif(m.id)}>
                  <MotifIcon id={m.id} /> <Tx get={p => p.motifs[m.id]} inline />
                </button>
              ))}
            </div>
          </div>
          <div>
            <span className="font-caps text-[13px] text-bronze-400"><T k="frColour" inline /></span>
            <div className="mt-1 flex gap-1">
              {(Object.keys(PALETTES) as PaletteId[]).map(k => (
                <button key={k} className="btn flex-1 items-center justify-center gap-2 px-2 text-[14px]" aria-pressed={k === palId} onClick={() => setPalId(k)}>
                  <span className="inline-block h-4 w-4 rounded-full border border-sand-300/60" style={{ background: PALETTES[k].ground }} /> <Tx get={p => p.palettes[k]} inline />
                </button>
              ))}
            </div>
          </div>
          {img && (
            <label className="flex items-center gap-3 text-[14px] text-sand-400"><T k="frZoom" inline />
              <input type="range" min={100} max={300} value={Math.round(zoom * 100)} onChange={e => setZoom(+e.target.value / 100)} className="w-full accent-[#c08a4a]" />
            </label>
          )}
          {img && <p className="text-[13px] text-sand-400"><T k="frDrag" /></p>}
          <div className="flex flex-wrap gap-2">
            <button className="btn flex-1 px-4 py-2" onClick={save}>⬇ <T k="frSave" inline /></button>
            <button className="btn flex-1 px-4 py-2" onClick={share}>↗ <T k="frShare" inline /></button>
          </div>
          {msg && <p className="text-[13px] text-sand-300">{msg}</p>}
          <p className="text-[13px] text-sand-400"><T k="frPrivacy" /></p>
          <p className="text-[13px] text-sand-400"><T k="frAbout" /></p>
        </div>
      </div>
    </Sheet>
  )
}

/** small preview of a motif for the picker buttons */
function MotifIcon({ id }: { id: MotifId }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const g = ref.current?.getContext('2d'); if (!g) return
    g.clearRect(0, 0, 56, 56)
    drawMotif(g, motifById(id), 28, 28, 56, { main: '#e8c48a', detail: '#2a1d14', light: '#fff8e6' })
  }, [id])
  return <canvas ref={ref} width={56} height={56} className="inline-block h-7 w-7 align-middle" aria-hidden />
}
