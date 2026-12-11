import { useEffect, useRef, useState } from 'react'
import { toSogdian } from '../data/sogdian'
import { T, useI18n } from '../i18n'
import { useStore } from '../store'
import { Sheet } from './Overlays'

const W = 1080, H = 1350
const CX = 540, CY = 560, R_IN = 352, R_OUT = 424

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
    // plaster background
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#efe2c6'); bg.addColorStop(1, '#dcc59c')
    g.fillStyle = bg; g.fillRect(0, 0, W, H)
    g.globalAlpha = 0.06
    for (let i = 0; i < 1400; i++) { g.fillStyle = i % 2 ? '#7a5532' : '#ffffff'; g.fillRect((i * 7919) % W, (i * 104729) % H, 2 + (i % 3), 2 + (i % 2)) }
    g.globalAlpha = 1
    // border
    g.strokeStyle = '#8e2b1f'; g.lineWidth = 10; g.strokeRect(28, 28, W - 56, H - 56)
    g.strokeStyle = '#c08a4a'; g.lineWidth = 3; g.strokeRect(44, 44, W - 88, H - 88)
    // photo (or empty lapis disc)
    g.save(); g.beginPath(); g.arc(CX, CY, R_IN, 0, Math.PI * 2); g.clip()
    g.fillStyle = '#1f3357'; g.fillRect(CX - R_IN, CY - R_IN, R_IN * 2, R_IN * 2)
    if (img) {
      const s = (R_IN * 2 / Math.min(img.width, img.height)) * zoom
      const w = img.width * s, h = img.height * s
      g.drawImage(img, CX - w / 2 + off.x, CY - h / 2 + off.y, w, h)
    } else {
      g.fillStyle = '#c9ad7f'; g.font = '400 34px "Alegreya Sans", sans-serif'; g.textAlign = 'center'
      g.fillText(t('frPlace'), CX, CY + 12)
    }
    g.restore()
    // pearl roundel band
    g.beginPath(); g.arc(CX, CY, R_OUT, 0, Math.PI * 2); g.arc(CX, CY, R_IN, 0, Math.PI * 2, true)
    g.fillStyle = '#8e2b1f'; g.fill()
    g.lineWidth = 5; g.strokeStyle = '#c08a4a'
    g.beginPath(); g.arc(CX, CY, R_IN, 0, Math.PI * 2); g.stroke()
    g.beginPath(); g.arc(CX, CY, R_OUT, 0, Math.PI * 2); g.stroke()
    const N = 44, rp = (R_IN + R_OUT) / 2
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2, x = CX + Math.cos(a) * rp, y = CY + Math.sin(a) * rp
      const gr = g.createRadialGradient(x - 5, y - 6, 2, x, y, 17)
      gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.6, '#efe6d6'); gr.addColorStop(1, '#b9a98e')
      g.fillStyle = gr; g.beginPath(); g.arc(x, y, 16, 0, Math.PI * 2); g.fill()
    }
    // four small rosettes between roundel and border
    const ros = (x: number, y: number) => {
      g.fillStyle = '#1f3357'
      for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; g.beginPath(); g.ellipse(x + Math.cos(a) * 16, y + Math.sin(a) * 16, 15, 8, a, 0, Math.PI * 2); g.fill() }
      g.fillStyle = '#c08a4a'; g.beginPath(); g.arc(x, y, 8, 0, Math.PI * 2); g.fill()
    }
    ros(120, 120); ros(W - 120, 120); ros(120, CY + R_OUT - 40); ros(W - 120, CY + R_OUT - 40)
    // name: Sogdian script, transliteration, Latin
    g.textAlign = 'center'; g.fillStyle = '#3a2414'
    if (sogd) {
      g.save(); g.direction = 'rtl'
      g.font = '92px "Noto Sans Sogdian", sans-serif'
      let fs = 92; while (g.measureText(sogd).width > W - 160 && fs > 40) { fs -= 4; g.font = `${fs}px "Noto Sans Sogdian", sans-serif` }
      g.fillText(sogd, CX, 1102); g.restore()
      g.font = '400 30px "Alegreya Sans", sans-serif'; g.fillStyle = '#7a5532'; g.fillText(translit, CX, 1148)
    }
    g.font = '600 58px "Cormorant Garamond", serif'; g.fillStyle = '#3a2414'
    g.fillText(name.trim() || ' ', CX, sogd ? 1212 : 1130)
    g.font = '400 26px "Alegreya Sans", sans-serif'; g.fillStyle = '#7a5532'
    g.fillText(t('frCaption'), CX, 1262)
    g.font = '400 22px "Alegreya Sans", sans-serif'; g.fillText('umidjon-userbot.github.io/afrosiab', CX, 1296)
  }, [img, zoom, off, name, sogd, translit, fontsReady, t])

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
