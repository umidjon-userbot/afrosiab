import { createContext, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import type { RenderMode, RoomId, WallId } from './data/types'
import type { Photo } from './data/photos'

export type RoyalSide = 'south' | 'north'
export interface ViewerState { wall: WallId; hotspot?: string }
export type Panel = null | 'timeline' | 'daily' | 'restoration' | 'photos' | 'help'

interface Store {
  room: RoomId; setRoom: (r: RoomId) => void
  royalSide: RoyalSide; setRoyalSide: (s: RoyalSide) => void
  mode: RenderMode; setMode: (m: RenderMode) => void
  viewer: ViewerState | null; openViewer: (v: ViewerState | null) => void
  panel: Panel; setPanel: (p: Panel) => void
  entered: boolean; setEntered: (b: boolean) => void
  /** show the original photograph on walls that have one */
  wallPhotos: boolean; setWallPhotos: (b: boolean) => void
  lightbox: Photo | null; openLightbox: (p: Photo | null) => void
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
  const [wallPhotos, setWallPhotos] = useState(false)
  const [lightbox, openLightbox] = useState<Photo | null>(null)
  const [stationTick, setTick] = useState(0)
  const pad = useRef({ f: 0, r: 0 })
  const value = useMemo<Store>(() => ({
    room,
    setRoom: r => { setRoomRaw(r); setPanel(null); setTick(t => t + 1) },
    royalSide, setRoyalSide: s => { setRoyalSide(s); setTick(t => t + 1) },
    mode, setMode, viewer, openViewer, panel, setPanel, entered, setEntered, pad,
    wallPhotos, setWallPhotos, lightbox, openLightbox,
    stationTick, resetStation: () => setTick(t => t + 1),
  }), [room, royalSide, mode, viewer, panel, entered, stationTick, wallPhotos, lightbox])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useStore = () => {
  const s = useContext(Ctx)
  if (!s) throw new Error('StoreProvider missing')
  return s
}
