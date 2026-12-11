import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import type { RenderMode, RoomId, WallId } from './data/types'
import type { Photo } from './data/photos'
import type { Lang } from './i18n/en'

export type RoyalSide = 'south' | 'north'
export interface ViewerState { wall: WallId; hotspot?: string }
export type Panel = null | 'timeline' | 'daily' | 'restoration' | 'photos' | 'help' | 'compare' | 'sogdian' | 'pano' | 'frame' | 'inscription'

interface Store {
  room: RoomId; setRoom: (r: RoomId) => void
  royalSide: RoyalSide; setRoyalSide: (s: RoyalSide) => void
  mode: RenderMode; setMode: (m: RenderMode) => void
  viewer: ViewerState | null; openViewer: (v: ViewerState | null) => void
  panel: Panel; setPanel: (p: Panel) => void
  /** wall shown in the today ↔ restored comparison */
  /** 7th-century oil-lamp lighting in the 3D hall */
  lampMode: boolean; setLampMode: (b: boolean) => void
  compareWall: WallId; setCompareWall: (w: WallId) => void
  openCompare: (w: WallId) => void
  entered: boolean; setEntered: (b: boolean) => void
  /** show the original photograph on walls that have one */
  wallPhotos: boolean; setWallPhotos: (b: boolean) => void
  lightbox: Photo | null; openLightbox: (p: Photo | null) => void
  lang: Lang; setLang: (l: Lang) => void
  pinyinOn: boolean; setPinyinOn: (b: boolean) => void
  soundOn: boolean; setSoundOn: (b: boolean) => void
  /** guided tour: index of current stop, or null when not touring */
  tour: number | null; setTour: (i: number | null) => void
  tourPaused: boolean; setTourPaused: (b: boolean) => void
  /** camera focus on a hotspot (used by the tour); null = room station */
  focus: string | null; setFocus: (id: string | null) => void
  /** walking input from the on-screen pad (mutable, read every frame) */
  pad: React.MutableRefObject<{ f: number; r: number }>
  /** bumps when the camera should return to the current room's station */
  stationTick: number; resetStation: () => void
}

const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [room, setRoomRaw] = useState<RoomId>('discovery')
  const [royalSide, setRoyalSide] = useState<RoyalSide>('south')
  const [mode, setMode] = useState<RenderMode>('surviving')
  const [viewer, openViewer] = useState<ViewerState | null>(null)
  const [panel, setPanel] = useState<Panel>(null)
  const [entered, setEntered] = useState(false)
  const [compareWall, setCompareWall] = useState<WallId>('west')
  const [lampMode, setLampMode] = useState(false)
  const [wallPhotos, setWallPhotosRaw] = useState<boolean>(() => { try { return localStorage.getItem('afr-photos') !== '0' } catch { return true } })
  const setWallPhotos = (b: boolean) => { setWallPhotosRaw(b); try { localStorage.setItem('afr-photos', b ? '1' : '0') } catch { /* ignore */ } }
  const [lightbox, openLightbox] = useState<Photo | null>(null)
  const [lang, setLangRaw] = useState<Lang>(() => {
    try {
      const v = localStorage.getItem('afr-lang') as Lang | null
      if (v && ['en', 'uz', 'ru', 'zh', 'zhuz'].includes(v)) return v
    } catch { /* storage unavailable */ }
    const n = (navigator.language || 'en').toLowerCase()
    return n.startsWith('uz') ? 'uz' : n.startsWith('ru') ? 'ru' : n.startsWith('zh') ? 'zh' : 'en'
  })
  const setLang = (l: Lang) => { setLangRaw(l); try { localStorage.setItem('afr-lang', l) } catch { /* ignore */ } }
  const [pinyinOn, setPinyinOnRaw] = useState<boolean>(() => { try { return localStorage.getItem('afr-pinyin') !== '0' } catch { return true } })
  const setPinyinOn = (b: boolean) => { setPinyinOnRaw(b); try { localStorage.setItem('afr-pinyin', b ? '1' : '0') } catch { /* ignore */ } }
  const [soundOn, setSoundOn] = useState(false)
  const [tour, setTour] = useState<number | null>(null)
  const [tourPaused, setTourPaused] = useState(false)
  const [focus, setFocusRaw] = useState<string | null>(null)
  const [stationTick, setTick] = useState(0)
  const pad = useRef({ f: 0, r: 0 })
  const value = useMemo<Store>(() => ({
    room,
    setRoom: r => { setRoomRaw(r); setPanel(null); setFocusRaw(null); setTick(t => t + 1) },
    royalSide, setRoyalSide: s => { setRoyalSide(s); setFocusRaw(null); setTick(t => t + 1) },
    mode, setMode, viewer, openViewer, panel, setPanel, entered, setEntered, pad,
    lampMode, setLampMode, compareWall, setCompareWall, openCompare: w => { setCompareWall(w); openViewer(null); setPanel('compare') },
    wallPhotos, setWallPhotos, lightbox, openLightbox,
    lang, setLang, pinyinOn, setPinyinOn, soundOn, setSoundOn, tour, setTour, tourPaused, setTourPaused,
    focus, setFocus: (id: string | null) => { setFocusRaw(id); if (!id) setTick(t => t + 1) },
    stationTick, resetStation: () => setTick(t => t + 1),
  }), [room, royalSide, mode, viewer, panel, entered, compareWall, lampMode, stationTick, wallPhotos, lightbox, lang, pinyinOn, soundOn, tour, tourPaused, focus])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider missing')
  return s
}
