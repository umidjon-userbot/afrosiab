import {media} from '../media'
import { motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { T, useI18n } from '../i18n'
import { useStore } from '../store'
import { CloseButton } from './ui'

type Which = 'today' | 'restored'
const SRC: Record<Which, string> = { today: media('./pano/today.jpg'), restored: media('./pano/restored.jpg') }

/** Full-screen 360° view of the hall (equirectangular panoramas in public/pano). Drag, pinch, or turn the phone. */
export default function PanoViewer() {
  const { setPanel } = useStore()
  const { t } = useI18n()
  const host = useRef<HTMLDivElement>(null)
  const [which, setWhich] = useState<Which>('today')
  const [gyro, setGyro] = useState(false)
  const [gyroMsg, setGyroMsg] = useState('')
  const [loading, setLoading] = useState(true)
  const api = useRef<{ setTex: (w: Which) => void; setGyro: (on: boolean) => void } | null>(null)

  useEffect(() => {
    const el = host.current!
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    el.appendChild(renderer.domElement)
    renderer.domElement.style.touchAction = 'none'
    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(75, 1, 0.1, 100)
    const geo = new THREE.SphereGeometry(50, 64, 40); geo.scale(-1, 1, 1)
    const mat = new THREE.MeshBasicMaterial({ color: '#1c140e' })
    scene.add(new THREE.Mesh(geo, mat))
    const loader = new THREE.TextureLoader()
    const texCache = new Map<Which, THREE.Texture>()
    const setTex = (w: Which) => {
      const apply = (tx: THREE.Texture) => { mat.map = tx; mat.color.set('#ffffff'); mat.needsUpdate = true; setLoading(false) }
      const c = texCache.get(w)
      if (c) return apply(c)
      setLoading(true)
      loader.load(SRC[w], tx => {
        tx.colorSpace = THREE.SRGBColorSpace
        tx.anisotropy = renderer.capabilities.getMaxAnisotropy()
        texCache.set(w, tx); apply(tx)
      })
    }

    // view state: lon/lat in degrees (lon 0 = west wall, the hall's main wall)
    let lon = 0, lat = 0, fov = 75
    const size = () => { const w = el.clientWidth, h = el.clientHeight; renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix() }
    size()
    const ro = new ResizeObserver(size); ro.observe(el)

    // pointer drag + pinch
    const pts = new Map<number, { x: number; y: number }>()
    let pinch0 = 0, fov0 = fov
    const dom = renderer.domElement
    const down = (e: PointerEvent) => { dom.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); fov0 = fov } }
    const move = (e: PointerEvent) => {
      const p = pts.get(e.pointerId); if (!p) return
      if (pts.size === 2) {
        p.x = e.clientX; p.y = e.clientY
        const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y)
        fov = THREE.MathUtils.clamp(fov0 * pinch0 / Math.max(d, 1), 30, 95); return
      }
      const k = fov / el.clientHeight
      if (!gyroOn) { lon -= (e.clientX - p.x) * k; lat = THREE.MathUtils.clamp(lat + (e.clientY - p.y) * k, -85, 85) }
      else lonOffset -= (e.clientX - p.x) * k
      p.x = e.clientX; p.y = e.clientY
    }
    const up = (e: PointerEvent) => { pts.delete(e.pointerId) }
    const wheel = (e: WheelEvent) => { e.preventDefault(); fov = THREE.MathUtils.clamp(fov + e.deltaY * 0.03, 30, 95) }
    dom.addEventListener('pointerdown', down); dom.addEventListener('pointermove', move)
    dom.addEventListener('pointerup', up); dom.addEventListener('pointercancel', up); dom.addEventListener('wheel', wheel, { passive: false })

    // device orientation (gyro)
    let gyroOn = false, lonOffset = 0, a0: number | null = null, ori: { a: number; b: number; g: number } | null = null
    const onOri = (e: DeviceOrientationEvent) => { if (e.alpha == null) return; ori = { a: e.alpha, b: e.beta ?? 0, g: e.gamma ?? 0 } }
    const q = new THREE.Quaternion(), q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)), zee = new THREE.Vector3(0, 0, 1)
    const euler = new THREE.Euler(), q0 = new THREE.Quaternion(), yaw = new THREE.Quaternion(), yAxis = new THREE.Vector3(0, 1, 0)
    const setGyroOn = (on: boolean) => {
      gyroOn = on
      if (on) { window.addEventListener('deviceorientation', onOri); lonOffset = lon; a0 = null }
      else { window.removeEventListener('deviceorientation', onOri); ori = null }
    }

    let raf = 0
    const target = new THREE.Vector3()
    const loop = () => {
      raf = requestAnimationFrame(loop)
      camera.fov = fov; camera.updateProjectionMatrix()
      if (gyroOn && ori) {
        const d = THREE.MathUtils.DEG2RAD
        const orient = (screen.orientation?.angle ?? (window as unknown as { orientation?: number }).orientation ?? 0) * d
        euler.set(ori.b * d, ori.a * d, -ori.g * d, 'YXZ')
        q.setFromEuler(euler).multiply(q1).multiply(q0.setFromAxisAngle(zee, -orient))
        // keep the view where it was when the gyro was switched on; dragging still turns it
        if (a0 === null) a0 = ori.a
        yaw.setFromAxisAngle(yAxis, (90 - lonOffset - a0) * d)
        camera.quaternion.copy(yaw).multiply(q)
      } else {
        const phi = THREE.MathUtils.degToRad(90 - lat), th = THREE.MathUtils.degToRad(lon)
        // lon 0 looks along -x; positive lon turns right (towards -z)
        target.set(-Math.sin(phi) * Math.cos(th), Math.cos(phi), -Math.sin(phi) * Math.sin(th))
        camera.lookAt(target)
      }
      renderer.render(scene, camera)
    }
    loop()
    setTex('today')
    api.current = { setTex, setGyro: setGyroOn }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setPanel(null) }
    window.addEventListener('keydown', key)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); setGyroOn(false); window.removeEventListener('keydown', key)
      texCache.forEach(tx => tx.dispose()); geo.dispose(); mat.dispose(); renderer.dispose(); dom.remove()
    }
  }, [setPanel])

  useEffect(() => { api.current?.setTex(which) }, [which])

  const toggleGyro = async () => {
    if (gyro) { api.current?.setGyro(false); setGyro(false); return }
    const DOE = window.DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> } | undefined
    if (!DOE) { setGyroMsg(t('panoNoGyro')); return }
    try {
      if (typeof DOE.requestPermission === 'function' && (await DOE.requestPermission()) !== 'granted') { setGyroMsg(t('panoNoGyro')); return }
    } catch { setGyroMsg(t('panoNoGyro')); return }
    api.current?.setGyro(true); setGyro(true); setGyroMsg('')
  }

  return (
    <motion.div className="fixed inset-0 z-40 bg-clay-950" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal="true" aria-label={t('panoTitle')}>
      <div ref={host} className="absolute inset-0" />
      {loading && <div className="pointer-events-none absolute inset-0 grid place-items-center text-sand-300"><T k="preparing" inline />…</div>}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start gap-2 p-3">
        <div className="panel pointer-events-auto px-3 py-2">
          <div className="font-caps text-[12px] text-bronze-400"><T k="panoKicker" inline /></div>
          <div className="font-display text-xl text-sand-200"><T k="panoTitle" inline /></div>
        </div>
        <div className="ml-auto pointer-events-auto"><CloseButton onClick={() => setPanel(null)} /></div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 p-3">
        <div className="panel pointer-events-auto flex flex-wrap justify-center gap-1 p-1">
          <button className="btn px-3 text-sm" aria-pressed={which === 'today'} onClick={() => setWhich('today')}><T k="cmpToday" inline /></button>
          <button className="btn px-3 text-sm" aria-pressed={which === 'restored'} onClick={() => setWhich('restored')}><T k="cmpRestored" inline /></button>
          <button className="btn px-3 text-sm" aria-pressed={gyro} onClick={toggleGyro}>📱 <T k="panoGyro" inline /></button>
        </div>
        {gyroMsg && <p className="panel px-3 py-1 text-[13px] text-sand-300">{gyroMsg}</p>}
        <p className="max-w-[720px] rounded-sm bg-clay-950/75 px-3 py-1.5 text-center text-[12px] leading-snug text-sand-400"><T k="panoNote" /></p>
      </div>
    </motion.div>
  )
}
