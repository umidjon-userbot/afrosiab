import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { getMural, MH, MW, renderRelief } from '../art/murals'
import { photoCanvas, usePhotos, wallPhoto, type Photo } from '../data/photos'
import { PHOTO_SPOTS, photoRectToMural } from '../data/photoSpots'
import { primaryPack, secondaryPack } from '../i18n/packs'
import type { Lang } from '../i18n/en'
import { pinyin } from 'pinyin-pro'
import { HOTSPOTS } from '../data/content'
import type { RenderMode, RoomId, WallId } from '../data/types'
import { useStore, type RoyalSide } from '../store'
import { drawPlan, dustSprite, floorTex, panelTex, plasterTex } from './textures'

// ── Hall geometry (metres). Room 1 is roughly square with walls ≈ 11.5 m long. ──
const HALF = 5.76
const HALL_H = 6
const MUR_W = 10.8
const MUR_H = MUR_W * (MH / MW)
const MUR_Y0 = 0.35
const MUR_CY = MUR_Y0 + MUR_H / 2
const CORR_X1 = 14
const CORR_HW = 1.6
const CORR_H = 4.2
const DOOR_HW = 0.885
const DOOR_H = MUR_Y0 + MUR_H * (1 - 202 / MH)
const EYE = 1.65

const WALL_FRAME: Record<WallId, { pos: [number, number, number]; rot: number }> = {
  west: { pos: [-HALF + 0.02, MUR_CY, 0], rot: Math.PI / 2 },
  east: { pos: [HALF - 0.02, MUR_CY, 0], rot: -Math.PI / 2 },
  north: { pos: [0, MUR_CY, -HALF + 0.02], rot: 0 },
  south: { pos: [0, MUR_CY, HALF - 0.02], rot: Math.PI },
}

export function hotspotWorld(h: { wall: WallId; x: number; y: number; w: number; h: number }, out = 0.04) {
  const f = WALL_FRAME[h.wall]
  const lx = (h.x + h.w / 2 - 0.5) * MUR_W
  const ly = (0.5 - (h.y + h.h / 2)) * MUR_H
  const v = new THREE.Vector3(lx, ly, out).applyAxisAngle(new THREE.Vector3(0, 1, 0), f.rot)
  return v.add(new THREE.Vector3(...f.pos))
}

type Station = { pos: [number, number, number]; look: [number, number, number] }
function stationFor(room: RoomId, side: RoyalSide): Station {
  switch (room) {
    case 'discovery': return { pos: [12.8, EYE, 0], look: [5, 1.9, 0] }
    case 'ambassadors': return { pos: [-0.4, EYE, 0], look: [-HALF, 1.85, 0] }
    case 'royal': return side === 'south' ? { pos: [0, EYE, -0.6], look: [0, 1.85, HALF] } : { pos: [0, EYE, 0.6], look: [0, 1.85, -HALF] }
    case 'daily': return { pos: [3.4, EYE, 3.4], look: [-2, 1.5, -2] }
    case 'restoration': return { pos: [0.3, EYE, 0], look: [HALF, 2.0, 0] }
  }
}

interface Mark { id: string; wall: WallId; x: number; y: number; w: number; h: number; link?: string; lost: boolean }
function photoMarks(wall: WallId, p: Photo): Mark[] {
  return PHOTO_SPOTS[wall].map(s => ({ id: s.id, wall, link: s.link, lost: s.evidence === 'lost', ...photoRectToMural(s, p.width, p.height, MW, MH) }))
}
/** where the camera should stand to look at a point on a wall */
function focusStation(wall: WallId, r: { x: number; y: number; w: number; h: number }): Station {
  const p = hotspotWorld({ wall, ...r }, 0)
  const n = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), WALL_FRAME[wall].rot)
  const dist = THREE.MathUtils.clamp(Math.max(r.w * MUR_W, r.h * MUR_H * 1.6) * 1.9, 2.6, 4.4)
  const pos = p.clone().addScaledVector(n, dist)
  pos.y = THREE.MathUtils.clamp(p.y, 1.3, 2.3)
  return { pos: [pos.x, pos.y, pos.z], look: [p.x, p.y, p.z] }
}

/** set while the pointer is dragging so clicks at the end of a drag are ignored */
export const dragState = { dragged: false }

function clampPos(p: THREE.Vector3) {
  const inner = HALF - 0.55
  if (p.x <= inner) {
    p.x = Math.max(-inner, p.x)
    p.z = THREE.MathUtils.clamp(p.z, -inner, inner)
    return
  }
  // between hall and corridor: only through the doorway
  if (p.x < HALF + 0.4) {
    if (Math.abs(p.z) > DOOR_HW - 0.3) {
      if (p.x < HALF) p.x = Math.min(p.x, inner)
      p.z = THREE.MathUtils.clamp(p.z, -(DOOR_HW - 0.3), DOOR_HW - 0.3)
    }
    return
  }
  p.x = Math.min(p.x, CORR_X1 - 0.6)
  p.z = THREE.MathUtils.clamp(p.z, -(CORR_HW - 0.45), CORR_HW - 0.45)
}

function CameraRig() {
  const { camera, gl, size } = useThree()
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = size.width / size.height < 1 ? 78 : 58
    cam.updateProjectionMatrix()
  }, [camera, size])
  const { room, royalSide, stationTick, pad, viewer, panel, focus, wallPhotos } = useStore()
  const photos = usePhotos()
  const st = useRef({ pos: new THREE.Vector3(16, EYE, 0), yaw: Math.PI / 2, pitch: 0, keys: new Set<string>() })
  const tween = useRef<null | { p0: THREE.Vector3; p1: THREE.Vector3; y0: number; y1: number; q0: number; q1: number; t: number; dur: number }>(null)
  const reduced = useMemo(() => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, [])

  useEffect(() => {
    let s = stationFor(room, royalSide)
    if (focus) {
      const h = HOTSPOTS.find(x => x.id === focus)
      if (h) {
        const wp = wallPhotos ? wallPhoto(photos, h.wall) : null
        const pm = wp ? photoMarks(h.wall, wp).find(m => m.link === focus) : null
        s = focusStation(h.wall, pm ?? h)
      }
    }
    const p1 = new THREE.Vector3(...s.pos)
    const dir = new THREE.Vector3(...s.look).sub(p1).normalize()
    const y1 = Math.atan2(-dir.x, -dir.z)
    const q1 = Math.asin(dir.y)
    const y0 = st.current.yaw
    let dy = y1 - y0
    dy = Math.atan2(Math.sin(dy), Math.cos(dy))
    const dist = st.current.pos.distanceTo(p1)
    tween.current = { p0: st.current.pos.clone(), p1, y0, y1: y0 + dy, q0: st.current.pitch, q1, t: 0, dur: reduced ? 0.01 : THREE.MathUtils.clamp(1.2 + dist * 0.12, 1.4, 3.2) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room, royalSide, stationTick, reduced, focus])

  useEffect(() => {
    const el = gl.domElement
    let down = false, sx = 0, sy = 0, lx = 0, ly = 0
    const onDown = (e: PointerEvent) => { down = true; sx = lx = e.clientX; sy = ly = e.clientY; dragState.dragged = false }
    const onMove = (e: PointerEvent) => {
      if (!down) return
      const dx = e.clientX - lx, dy = e.clientY - ly
      lx = e.clientX; ly = e.clientY
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 6) dragState.dragged = true
      if (!dragState.dragged) return
      tween.current = null
      const k = e.pointerType === 'touch' ? 0.006 : 0.0035
      st.current.yaw += dx * k
      st.current.pitch = THREE.MathUtils.clamp(st.current.pitch + dy * k, -0.7, 0.7)
    }
    const onUp = () => { down = false; setTimeout(() => (dragState.dragged = false), 0) }
    const onWheel = (e: WheelEvent) => {
      tween.current = null
      const f = new THREE.Vector3(-Math.sin(st.current.yaw), 0, -Math.cos(st.current.yaw))
      st.current.pos.addScaledVector(f, -e.deltaY * 0.004)
      clampPos(st.current.pos)
    }
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    el.addEventListener('wheel', onWheel, { passive: true })
    return () => {
      el.removeEventListener('pointerdown', onDown); window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp); el.removeEventListener('wheel', onWheel)
    }
  }, [gl])

  useEffect(() => {
    const keys = st.current.keys
    const kd = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.('input,textarea')) return
      keys.add(e.key.toLowerCase())
    }
    const ku = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase())
    const blur = () => keys.clear()
    window.addEventListener('keydown', kd); window.addEventListener('keyup', ku); window.addEventListener('blur', blur)
    return () => { window.removeEventListener('keydown', kd); window.removeEventListener('keyup', ku); window.removeEventListener('blur', blur) }
  }, [])

  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const s = st.current
    const tw = tween.current
    if (tw) {
      tw.t = Math.min(1, tw.t + dt / tw.dur)
      const e = tw.t < .5 ? 4 * tw.t ** 3 : 1 - (-2 * tw.t + 2) ** 3 / 2
      s.pos.lerpVectors(tw.p0, tw.p1, e)
      s.pos.y = EYE + Math.sin(e * Math.PI) * 0.15
      s.yaw = THREE.MathUtils.lerp(tw.y0, tw.y1, e)
      s.pitch = THREE.MathUtils.lerp(tw.q0, tw.q1, e)
      if (tw.t >= 1) tween.current = null
    } else if (!viewer && panel !== 'timeline') {
      const k = s.keys
      let f = (k.has('w') || k.has('arrowup') ? 1 : 0) - (k.has('s') || k.has('arrowdown') ? 1 : 0) + pad.current.f
      let r = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0) + pad.current.r
      const turn = (k.has('arrowleft') ? 1 : 0) - (k.has('arrowright') ? 1 : 0)
      s.yaw += turn * dt * 1.6
      if (f || r) {
        const fw = new THREE.Vector3(-Math.sin(s.yaw), 0, -Math.cos(s.yaw))
        const rt = new THREE.Vector3(Math.cos(s.yaw), 0, -Math.sin(s.yaw))
        const v = fw.multiplyScalar(f).add(rt.multiplyScalar(r))
        if (v.length() > 1) v.normalize()
        s.pos.addScaledVector(v, dt * 2.8)
        clampPos(s.pos)
      }
      s.pos.y = THREE.MathUtils.lerp(s.pos.y, EYE, 0.1)
    }
    camera.position.copy(s.pos)
    const dir = new THREE.Vector3(-Math.sin(s.yaw) * Math.cos(s.pitch), Math.sin(s.pitch), -Math.cos(s.yaw) * Math.cos(s.pitch))
    camera.lookAt(s.pos.clone().add(dir))
  })
  return null
}

function canvasTex(cv: HTMLCanvasElement, srgb = true) {
  const t = new THREE.CanvasTexture(cv)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function useMuralTexture(wall: WallId, mode: RenderMode, photo: Photo | null, lang: Lang) {
  const [tex, setTex] = useState<THREE.CanvasTexture | null>(null)
  useEffect(() => {
    let alive = true
    let t: THREE.CanvasTexture | null = null
    if (photo) {
      photoCanvas(photo, 1).then(cv => { if (!alive) return; t = canvasTex(cv); setTex(t) })
        .catch(() => { if (!alive) return; t = canvasTex(getMural(wall, mode, { transparentDoor: wall === 'east', lang })); setTex(t) })
    } else {
      t = canvasTex(getMural(wall, mode, { transparentDoor: wall === 'east', lang }))
      setTex(t)
    }
    return () => { alive = false; t?.dispose() }
  }, [wall, mode, photo, lang])
  return tex
}

function Mural({ wall }: { wall: WallId }) {
  const { mode, openViewer, wallPhotos, lang } = useStore()
  const photos = usePhotos()
  const photo = wallPhotos ? wallPhoto(photos, wall) : null
  const tex = useMuralTexture(wall, mode, photo, lang)
  // the relief bump map is only needed for the schematic; skip the work when the photo is shown
  const relief = useMemo(() => (photo ? null : canvasTex(renderRelief(wall), false)), [wall, photo])
  const f = WALL_FRAME[wall]
  const onClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (dragState.dragged || !e.uv) return
    const u = e.uv.x, v = 1 - e.uv.y
    if (photo) {
      const m = photoMarks(wall, photo).filter(h => u >= h.x && u <= h.x + h.w && v >= h.y && v <= h.y + h.h).sort((a, b) => a.w * a.h - b.w * b.h)[0]
      openViewer({ wall, hotspot: m?.id }); return
    }
    const hit = HOTSPOTS.filter(h => h.wall === wall && u >= h.x && u <= h.x + h.w && v >= h.y && v <= h.y + h.h)
      .sort((a, b) => a.w * a.h - b.w * b.h)[0]
    openViewer({ wall, hotspot: hit?.id })
  }
  if (!tex) return null
  return (
    <mesh position={f.pos} rotation={[0, f.rot, 0]} onClick={onClick}
      onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
      <planeGeometry args={[MUR_W, MUR_H]} />
      <meshStandardMaterial key={photo ? 'p' : 's'} map={tex} bumpMap={photo ? tex : relief ?? undefined} bumpScale={photo ? 0.35 : mode === 'documentation' ? 0.15 : 1.4}
        roughness={0.92} metalness={0} transparent={wall === 'east' && !photo} alphaTest={wall === 'east' && !photo ? 0.5 : 0} />
    </mesh>
  )
}

const DAILY = (cats: string[]) => cats.some(c => c === 'clothing' || c === 'music' || c === 'animals')
function wallsFor(room: RoomId, side: RoyalSide): WallId[] {
  switch (room) {
    case 'discovery': return []
    case 'ambassadors': return ['west']
    case 'royal': return [side]
    case 'daily': return ['west', 'south', 'north', 'east']
    case 'restoration': return ['east']
  }
}

function Markers() {
  const { room, royalSide, openViewer, wallPhotos, focus } = useStore()
  const photos = usePhotos()
  const marks: Mark[] = useMemo(() => {
    const out: Mark[] = []
    for (const w of wallsFor(room, royalSide)) {
      const wp = wallPhotos ? wallPhoto(photos, w) : null
      const list = wp ? photoMarks(w, wp) : HOTSPOTS.filter(h => h.wall === w).map(h => ({ id: h.id, wall: w, x: h.x, y: h.y, w: h.w, h: h.h, link: h.id, lost: h.evidence === 'lost' }))
      out.push(...(room === 'daily' ? list.filter(m => { const h = HOTSPOTS.find(x => x.id === m.link); return h && DAILY(h.categories) }) : list))
    }
    if (focus && !out.some(m => m.link === focus)) {
      const h = HOTSPOTS.find(x => x.id === focus)
      if (h) out.push({ id: h.id, wall: h.wall, x: h.x, y: h.y, w: h.w, h: h.h, link: h.id, lost: false })
    }
    return out
  }, [room, royalSide, wallPhotos, photos, focus])
  const group = useRef<THREE.Group>(null)
  const [hover, setHover] = useState<string | null>(null)
  useFrame(({ clock }) => {
    group.current?.children.forEach((m, i) => {
      const k = 1 + Math.sin(clock.elapsedTime * 2.2 + i) * 0.12
      // while a detail is being described, the spotlight shows it and the rings step back
      m.visible = !focus
      m.scale.setScalar(m.userData.id === hover ? 1.5 : k)
    })
  })
  const focused: Mark | null = useMemo(() => {
    if (!focus) return null
    const m = marks.find(k => k.link === focus || k.id === focus)
    if (m) return m
    const h = HOTSPOTS.find(k => k.id === focus) // not yet marked on the photo: use the schematic position
    return h ? { id: h.id, wall: h.wall, x: h.x, y: h.y, w: h.w, h: h.h, link: h.id, lost: false } : null
  }, [focus, marks])
  return (
    <>
    {focused && <Spotlight key={focused.id} mark={focused} />}
    <group ref={group}>
      {marks.map(h => (
        <mesh key={h.id} userData={{ id: h.id, link: h.link }} position={hotspotWorld(h, 0.06)} rotation={[0, WALL_FRAME[h.wall].rot, 0]}
          onClick={e => { e.stopPropagation(); if (!dragState.dragged) openViewer({ wall: h.wall, hotspot: h.id }) }}
          onPointerOver={e => { e.stopPropagation(); setHover(h.id); document.body.style.cursor = 'pointer' }}
          onPointerOut={() => { setHover(null); document.body.style.cursor = '' }}>
          <ringGeometry args={[0.07, 0.11, 40]} />
          <meshBasicMaterial color={h.lost ? '#bfb2a2' : '#ffd08a'} transparent opacity={0.95} toneMapped={false} />
        </mesh>
      ))}
    </group>
    </>
  )
}

/** Dims the rest of the wall and lights the part being described, with a soft warm edge. */
function Spotlight({ mark }: { mark: Mark }) {
  const f = WALL_FRAME[mark.wall]
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const light = useRef<THREE.PointLight>(null)
  const tex = useMemo(() => {
    const W = 1024, H = Math.round(1024 * MUR_H / MUR_W)
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H
    const g = cv.getContext('2d')!
    g.fillStyle = 'rgba(8,5,3,0.68)'; g.fillRect(0, 0, W, H)
    const cx = (mark.x + mark.w / 2) * W, cy = (mark.y + mark.h / 2) * H
    const rx = Math.max(mark.w * W * 0.72, 46), ry = Math.max(mark.h * H * 0.72, 46)
    // soft hole
    g.save(); g.translate(cx, cy); g.scale(rx, ry)
    g.globalCompositeOperation = 'destination-out'
    const hole = g.createRadialGradient(0, 0, 0.55, 0, 0, 1.15)
    hole.addColorStop(0, 'rgba(0,0,0,1)'); hole.addColorStop(1, 'rgba(0,0,0,0)')
    g.fillStyle = hole; g.beginPath(); g.arc(0, 0, 1.15, 0, Math.PI * 2); g.fill()
    g.restore()
    // warm glow around the edge
    g.save(); g.translate(cx, cy); g.scale(rx, ry)
    g.globalCompositeOperation = 'source-over'
    const glow = g.createRadialGradient(0, 0, 0.85, 0, 0, 1.12)
    glow.addColorStop(0, 'rgba(255,200,120,0)'); glow.addColorStop(0.55, 'rgba(255,200,120,0.28)'); glow.addColorStop(1, 'rgba(255,200,120,0)')
    g.fillStyle = glow; g.beginPath(); g.arc(0, 0, 1.12, 0, Math.PI * 2); g.fill()
    g.restore()
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [mark])
  useEffect(() => () => tex.dispose(), [tex])
  const pos = useMemo(() => new THREE.Vector3(0, 0, 0.025).applyAxisAngle(new THREE.Vector3(0, 1, 0), f.rot).add(new THREE.Vector3(...f.pos)), [f])
  const lp = useMemo(() => hotspotWorld(mark, 0.9), [mark])
  useFrame((_, dt) => {
    if (mat.current) mat.current.opacity = Math.min(1, mat.current.opacity + dt * 1.6)
    if (light.current) light.current.intensity = Math.min(5, light.current.intensity + dt * 8)
  })
  return (
    <>
      <mesh position={pos} rotation={[0, f.rot, 0]} renderOrder={2}>
        <planeGeometry args={[MUR_W, MUR_H]} />
        <meshBasicMaterial ref={mat} map={tex} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={lp} color="#ffd9a0" intensity={0} distance={3.2} decay={1.5} />
    </>
  )
}

function Dust() {
  const ref = useRef<THREE.Points>(null)
  const { geo, speeds } = useMemo(() => {
    const n = matchMedia('(pointer: coarse)').matches ? 450 : 1100
    const pos = new Float32Array(n * 3), sp = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const inCorr = i % 5 === 0
      pos[i * 3] = inCorr ? HALF + Math.random() * (CORR_X1 - HALF) : (Math.random() - 0.5) * HALF * 2
      pos[i * 3 + 1] = Math.random() * (inCorr ? CORR_H : HALL_H)
      pos[i * 3 + 2] = inCorr ? (Math.random() - 0.5) * CORR_HW * 2 : (Math.random() - 0.5) * HALF * 2
      sp[i] = 0.02 + Math.random() * 0.06
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
    return { geo: g, speeds: sp }
  }, [])
  useFrame(({ clock }, dt) => {
    const a = geo.attributes.position as THREE.BufferAttribute
    const t = clock.elapsedTime
    for (let i = 0; i < speeds.length; i++) {
      let y = a.getY(i) - speeds[i] * dt * 0.6
      if (y < 0) y = HALL_H - 0.2
      a.setY(i, y)
      a.setX(i, a.getX(i) + Math.sin(t * 0.3 + i) * 0.0008)
    }
    a.needsUpdate = true
  })
  return (
    <points ref={ref} geometry={geo}>
      <pointsMaterial map={dustSprite()} size={0.035} sizeAttenuation transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} color="#ffe2b0" />
    </points>
  )
}

function LightShaft({ pos, h, r0, r1, opacity = 0.05 }: { pos: [number, number, number]; h: number; r0: number; r1: number; opacity?: number }) {
  return (
    <mesh position={pos}>
      <cylinderGeometry args={[r0, r1, h, 48, 1, true]} />
      <meshBasicMaterial color="#ffd49a" transparent opacity={opacity} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  )
}

function Box({ p, s, mat }: { p: [number, number, number]; s: [number, number, number]; mat: THREE.Material }) {
  return <mesh position={p} material={mat}><boxGeometry args={s} /></mesh>
}

function Architecture() {
  const { lampMode } = useStore()
  const wallMat = useMemo(() => new THREE.MeshStandardMaterial({ map: plasterTex(3, 2), bumpMap: plasterTex(3, 2), bumpScale: 0.6, roughness: 1, color: '#b49b7f' }), [])
  const corrMat = useMemo(() => new THREE.MeshStandardMaterial({ map: plasterTex(2, 1), roughness: 1, color: '#8f7963' }), [])
  const floorMat = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex(6, 6), roughness: 0.85, color: '#8d7a66' }), [])
  const corrFloor = useMemo(() => new THREE.MeshStandardMaterial({ map: floorTex(4, 1.4), roughness: 0.85, color: '#8d7a66' }), [])
  const woodMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#3a2618', roughness: 0.8 }), [])
  const sufaMat = useMemo(() => new THREE.MeshStandardMaterial({ map: plasterTex(2, 0.4), color: '#cdb58d', roughness: 1 }), [])
  const ceilMat = useMemo(() => new THREE.MeshStandardMaterial({ color: '#1c130d', roughness: 1 }), [])
  const T = 0.3
  const sideLen = HALF - DOOR_HW
  return (
    <group>
      {/* hall floor & ceiling */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floorMat}><planeGeometry args={[HALF * 2, HALF * 2]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HALL_H, 0]} material={ceilMat}><planeGeometry args={[HALF * 2, HALF * 2]} /></mesh>
      {/* oculus */}
      {!lampMode && <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, HALL_H - 0.01, 0]}><circleGeometry args={[0.9, 48]} /><meshBasicMaterial color="#ffe4b8" toneMapped={false} /></mesh>}
      {!lampMode && <LightShaft pos={[0, HALL_H / 2, 0]} h={HALL_H} r0={0.9} r1={2.4} opacity={0.022} />}
      {/* beams */}
      {[-4.2, -2.2, 2.2, 4.2].map(z => <Box key={z} p={[0, HALL_H - 0.25, z]} s={[HALF * 2, 0.35, 0.3]} mat={woodMat} />)}
      {/* walls */}
      <Box p={[-HALF - T / 2, HALL_H / 2, 0]} s={[T, HALL_H, HALF * 2 + T * 2]} mat={wallMat} />
      <Box p={[0, HALL_H / 2, -HALF - T / 2]} s={[HALF * 2, HALL_H, T]} mat={wallMat} />
      <Box p={[0, HALL_H / 2, HALF + T / 2]} s={[HALF * 2, HALL_H, T]} mat={wallMat} />
      <Box p={[HALF + T / 2, HALL_H / 2, -(DOOR_HW + sideLen / 2)]} s={[T, HALL_H, sideLen]} mat={wallMat} />
      <Box p={[HALF + T / 2, HALL_H / 2, DOOR_HW + sideLen / 2]} s={[T, HALL_H, sideLen]} mat={wallMat} />
      <Box p={[HALF + T / 2, (DOOR_H + HALL_H) / 2, 0]} s={[T, HALL_H - DOOR_H, DOOR_HW * 2]} mat={wallMat} />
      {/* sufa bench at the centre of the west wall */}
      <Box p={[-HALF + 0.35, 0.22, 0]} s={[0.7, 0.44, MUR_W * 0.2]} mat={sufaMat} />
      {/* low benches along the other walls */}
      <Box p={[0, 0.16, -HALF + 0.3]} s={[HALF * 2 - 0.2, 0.32, 0.6]} mat={sufaMat} />
      <Box p={[0, 0.16, HALF - 0.3]} s={[HALF * 2 - 0.2, 0.32, 0.6]} mat={sufaMat} />
      {/* corridor (Room 01) */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[(HALF + CORR_X1) / 2, 0.001, 0]} material={corrFloor}><planeGeometry args={[CORR_X1 - HALF, CORR_HW * 2]} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[(HALF + CORR_X1) / 2, CORR_H, 0]} material={ceilMat}><planeGeometry args={[CORR_X1 - HALF, CORR_HW * 2]} /></mesh>
      <Box p={[(HALF + CORR_X1) / 2, CORR_H / 2, -CORR_HW - 0.1]} s={[CORR_X1 - HALF, CORR_H, 0.2]} mat={corrMat} />
      <Box p={[(HALF + CORR_X1) / 2, CORR_H / 2, CORR_HW + 0.1]} s={[CORR_X1 - HALF, CORR_H, 0.2]} mat={corrMat} />
      <Box p={[CORR_X1 + 0.1, CORR_H / 2, 0]} s={[0.2, CORR_H, CORR_HW * 2 + 0.4]} mat={corrMat} />
      {[8, 11].map(x => <LightShaft key={x} pos={[x, CORR_H / 2, 0]} h={CORR_H} r0={0.25} r1={0.9} opacity={0.022} />)}
    </group>
  )
}

function Panels() {
  const { setRoom, setPanel, lang, pinyinOn } = useStore()
  const P = primaryPack(lang), S = secondaryPack(lang)
  const py = (lang === 'zh' || lang === 'zhuz') && pinyinOn ? (t: string) => pinyin(t, { toneType: 'symbol' }) : undefined
  const k = `${lang}-${py ? 'py' : ''}`
  const panels = useMemo(() => ([
    { key: 'p1', x: 7.6, side: -1 },
    { key: 'p2', x: 7.6, side: 1 },
    { key: 'p3', x: 10.6, side: -1 },
    { key: 'p4', x: 10.6, side: 1 },
  ] as const).map(p => ({
    ...p,
    t: panelTex(`${p.key}-${k}`, P.panels[p.key], S ? S.panels[p.key] : null, py, p.key === 'p3' ? (x: CanvasRenderingContext2D) => drawPlan(x, S ? { west: `${P.canvas.west}`, east: P.canvas.east, north: P.canvas.north, south: P.canvas.south } : P.canvas) : undefined),
  })), [k]) // eslint-disable-line react-hooks/exhaustive-deps
  const end = useMemo(() => panelTex(`end-${k}`, P.panels.end, S ? S.panels.end : null, py), [k]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      {panels.map(p => (
        <mesh key={p.key} position={[p.x, 1.85, p.side * (CORR_HW - 0.02)]} rotation={[0, p.side < 0 ? 0 : Math.PI, 0]}
          onClick={e => { e.stopPropagation(); if (!dragState.dragged && p.key === 'p3') setPanel('timeline') }}>
          <planeGeometry args={[1.6, 2.0]} />
          <meshStandardMaterial map={p.t} roughness={0.9} />
        </mesh>
      ))}
      <mesh position={[CORR_X1 - 0.02, 2.0, 0]} rotation={[0, -Math.PI / 2, 0]}
        onClick={e => { e.stopPropagation(); if (!dragState.dragged) setRoom('ambassadors') }}>
        <planeGeometry args={[2.6, 3.2]} />
        <meshStandardMaterial map={end} roughness={0.9} />
      </mesh>
    </group>
  )
}

function labelTex(p: Photo) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160
  const x = c.getContext('2d')!
  x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, 512, 160)
  x.fillStyle = '#2a1d13'; x.font = '600 30px "Cormorant Garamond", Georgia, serif'
  const words = p.title.split(' '); let line = '', y = 44, n = 0
  for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > 470 && line) { x.fillText(line, 20, y); y += 34; line = w; if (++n === 2) { line += ' …'; break } } else line = t }
  x.fillText(line, 20, y)
  x.font = '400 20px "Alegreya Sans", system-ui, sans-serif'; x.fillStyle = '#5a4634'
  x.fillText(`Photo: ${p.author}`.slice(0, 52), 20, 128); x.fillText(p.license, 20, 150)
  return canvasTex(c)
}

function PhotoFrame({ p, pos, rot, maxW, maxH }: { p: Photo; pos: [number, number, number]; rot: number; maxW: number; maxH: number }) {
  const { openLightbox } = useStore()
  const [tex, setTex] = useState<THREE.Texture | null>(null)
  useEffect(() => {
    let alive = true, t: THREE.Texture | null = null
    new THREE.TextureLoader().loadAsync(p.thumb ?? p.src).then(x => { if (!alive) return x.dispose(); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 8; t = x; setTex(x) }).catch(() => {})
    return () => { alive = false; t?.dispose() }
  }, [p.src, p.thumb])
  const label = useMemo(() => labelTex(p), [p])
  const ar = p.width / p.height
  const w = Math.min(maxW, maxH * ar), h = w / ar
  if (!tex) return null
  return (
    <group position={pos} rotation={[0, rot, 0]}>
      <mesh position={[0, 0, 0.02]} onClick={e => { e.stopPropagation(); if (!dragState.dragged) openLightbox(p) }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')} onPointerOut={() => (document.body.style.cursor = '')}>
        <boxGeometry args={[w + 0.12, h + 0.12, 0.05]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.6} />
      </mesh>
      <mesh position={[0, 0, 0.051]} onClick={e => { e.stopPropagation(); if (!dragState.dragged) openLightbox(p) }}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial map={tex} roughness={0.85} />
      </mesh>
      <mesh position={[0, -h / 2 - 0.22, 0.02]}>
        <planeGeometry args={[0.64, 0.2]} />
        <meshStandardMaterial map={label} roughness={0.9} />
      </mesh>
    </group>
  )
}

function PhotoFrames() {
  const photos = usePhotos()
  const list = photos.filter(p => !p.wall).slice(0, 4)
  const slots: { pos: [number, number, number]; rot: number; maxW: number }[] = [
    { pos: [9.1, 1.95, -(CORR_HW - 0.02)], rot: 0, maxW: 0.95 },
    { pos: [9.1, 1.95, CORR_HW - 0.02], rot: Math.PI, maxW: 0.95 },
    { pos: [12.45, 1.95, -(CORR_HW - 0.02)], rot: 0, maxW: 1.5 },
    { pos: [12.45, 1.95, CORR_HW - 0.02], rot: Math.PI, maxW: 1.5 },
  ]
  return <group>{list.map((p, i) => <PhotoFrame key={p.id} p={p} {...slots[i]} maxH={1.5} />)}</group>
}

/** an oil lamp: clay body, flame and a flickering warm light */
const LAMPS: { p: [number, number, number]; light: boolean }[] = [
  { p: [-HALF + 1.0, 0.04, -1.4], light: true }, { p: [-HALF + 1.0, 0.04, 1.4], light: false },
  { p: [-HALF + 0.4, 0.47, 0], light: true }, // on the sufa
  { p: [-2.6, 0.35, -HALF + 0.35], light: true }, { p: [2.6, 0.35, -HALF + 0.35], light: false },
  { p: [2.6, 0.35, HALF - 0.35], light: true }, { p: [-2.6, 0.35, HALF - 0.35], light: false },
  { p: [HALF - 0.6, 0.02, -2.2], light: true }, { p: [HALF - 0.6, 0.02, 2.2], light: false },
]
function OilLamps() {
  const lights = useRef<(THREE.PointLight | null)[]>([])
  const flames = useRef<(THREE.Mesh | null)[]>([])
  const clay = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8a5530', roughness: 0.9 }), [])
  const flameMat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#ffb347', toneMapped: false }), [])
  const glowMat = useMemo(() => new THREE.SpriteMaterial({ color: '#ff9a3c', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, map: glowTex() }), [])
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    lights.current.forEach((l, i) => { if (l) l.intensity = 13 + 2.4 * Math.sin(t * 9.1 + i * 2.3) + 1.1 * Math.sin(t * 17.3 + i) + 0.8 * Math.sin(t * 3.7 + i * 5) })
    flames.current.forEach((f, i) => { if (f) { const k = 1 + 0.12 * Math.sin(t * 13 + i * 1.7) + 0.08 * Math.sin(t * 23 + i); f.scale.set(1 / Math.sqrt(k), k, 1 / Math.sqrt(k)) } })
  })
  let li = 0
  return (
    <group>
      {LAMPS.map((l, i) => (
        <group key={i} position={l.p}>
          <mesh material={clay} scale={[1, 0.45, 0.75]}><sphereGeometry args={[0.09, 16, 12]} /></mesh>
          <mesh ref={el => { flames.current[i] = el }} position={[0.07, 0.07, 0]} material={flameMat}><coneGeometry args={[0.018, 0.075, 10]} /></mesh>
          <sprite position={[0.07, 0.08, 0]} scale={[0.45, 0.45, 0.45]} material={glowMat} />
          {l.light && <pointLight ref={el => { lights.current[li++] = el }} position={[0.07, 0.25, 0]} color="#ff9a48" intensity={13} distance={10} decay={1.4} />}
        </group>
      ))}
    </group>
  )
}
let _glow: THREE.Texture | null = null
function glowTex() {
  if (_glow) return _glow
  const c = document.createElement('canvas'); c.width = c.height = 64
  const g = c.getContext('2d')!, r = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,200,120,.6)'); r.addColorStop(1, 'rgba(255,140,40,0)')
  g.fillStyle = r; g.fillRect(0, 0, 64, 64)
  _glow = new THREE.CanvasTexture(c); return _glow
}

/** Lowers the render resolution when the device can't keep up (phones, old laptops). */
function AdaptiveDpr() {
  const setDpr = useThree(s => s.setDpr)
  const acc = useRef({ t: 0, n: 0, level: 0 })
  const levels = useMemo(() => {
    const dev = Math.min(window.devicePixelRatio || 1, 2)
    return [Math.min(dev, matchMedia('(pointer: coarse)').matches ? 1.5 : 1.75), Math.min(dev, 1.25), 1, 0.8]
  }, [])
  useEffect(() => { setDpr(levels[0]) }, [levels, setDpr])
  useFrame((_, dt) => {
    const a = acc.current
    a.t += Math.min(dt, 0.25); a.n++
    if (a.t < 2) return
    const fps = a.n / a.t; a.t = 0; a.n = 0
    if (fps < 38 && a.level < levels.length - 1) { a.level++; setDpr(levels[a.level]) }
    else if (fps > 57 && a.level > 0) { a.level--; setDpr(levels[a.level]) }
  })
  return null
}

function Lights() {
  const { lampMode } = useStore()
  const spots = useMemo(() => ([
    { pos: [1.6, 5.6, 0], target: [-HALF, MUR_CY, 0] },
    { pos: [-1.6, 5.6, 0], target: [HALF, MUR_CY, 0] },
    { pos: [0, 5.6, 1.6], target: [0, MUR_CY, -HALF] },
    { pos: [0, 5.6, -1.6], target: [0, MUR_CY, HALF] },
  ] as const).map(s => {
    const l = new THREE.SpotLight('#ffcf98', 150, 18, 0.72, 0.65, 1.6)
    l.position.set(s.pos[0], s.pos[1], s.pos[2]); l.target.position.set(s.target[0], s.target[1], s.target[2])
    return l
  }), [])
  const { scene } = useThree()
  useEffect(() => {
    const fog = scene.fog as THREE.Fog | null
    if (fog) { fog.near = lampMode ? 5 : 9; fog.far = lampMode ? 17 : 26 }
  }, [lampMode, scene])
  if (lampMode) return (
    <>
      <ambientLight intensity={0.08} color="#ffb070" />
      <hemisphereLight args={['#5a3a20', '#120a05', 0.1]} />
      <OilLamps />
      {/* the corridor keeps a dim warm light so the way in can be found */}
      <pointLight position={[8, 3.2, 0]} intensity={3} distance={6} color="#ffb070" />
      <pointLight position={[11.5, 3.2, 0]} intensity={3} distance={6} color="#ffb070" />
    </>
  )
  return (
    <>
      <ambientLight intensity={0.22} color="#ffdcb5" />
      <hemisphereLight args={['#ffe2bc', '#2a1a10', 0.35]} />
      {spots.map((l, i) => <group key={i}><primitive object={l} /><primitive object={l.target} /></group>)}
      <pointLight position={[0, 5.2, 0]} intensity={18} distance={12} color="#ffd9a6" />
      <pointLight position={[8, 3.6, 0]} intensity={10} distance={6} color="#ffcf98" />
      <pointLight position={[11.5, 3.6, 0]} intensity={10} distance={6} color="#ffcf98" />
      <pointLight position={[6.6, 3, 0]} intensity={4} distance={5} color="#ffcf98" />
    </>
  )
}

export default function Museum() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ fov: 58, near: 0.05, far: 60, position: [16, EYE, 0] }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      onCreated={({ scene }) => { scene.background = new THREE.Color('#0b0705'); scene.fog = new THREE.Fog('#0b0705', 9, 26) }}>
      <AdaptiveDpr />
      <Lights />
      <Architecture />
      {(['west', 'south', 'north', 'east'] as WallId[]).map(w => <Mural key={w} wall={w} />)}
      <Panels />
      <PhotoFrames />
      <Markers />
      <Dust />
      <CameraRig />
    </Canvas>
  )
}
