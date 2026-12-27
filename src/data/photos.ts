import {media} from '../media'
import { useEffect, useState } from 'react'
import { MH, MW } from '../art/murals'
import type { WallId } from './types'
import { WALL_PHOTO_ID } from './photoSpots'

/** A freely licensed photograph fetched at build time by scripts/fetch-photos.mjs */
export interface Photo {
  id: string
  src: string
  /** small version (≤640 px) for lists, grids and the corridor frames */
  thumb?: string
  width: number
  height: number
  title: string
  description: string
  author: string
  credit: string
  license: string
  licenseUrl: string | null
  page: string
  hotspots: string[]
  wall: WallId | null
}

let pending: Promise<Photo[]> | null = null
let loaded: Photo[] | null = null

export function loadPhotos(): Promise<Photo[]> {
  if (!pending) {
    pending = fetch(media('./photos/manifest.json'), { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : { photos: [] }))
      .then(d => (Array.isArray(d?.photos) ? (d.photos as Photo[]).map(p=>({...p,src:media(p.src),thumb:p.thumb?media(p.thumb):undefined})) : []))
      .catch(() => [])
      .then(p => (loaded = p))
  }
  return pending
}

export function usePhotos() {
  const [photos, setPhotos] = useState<Photo[] | null>(loaded)
  useEffect(() => { let alive = true; loadPhotos().then(p => alive && setPhotos(p)); return () => { alive = false } }, [])
  return photos ?? []
}

export const photosForHotspot = (all: Photo[], id: string) => all.filter(p => p.hotspots.includes(id))
export const wallPhoto = (all: Photo[], wall: WallId) => all.find(p => p.id === WALL_PHOTO_ID[wall]) ?? null

const imgCache = new Map<string, Promise<HTMLImageElement>>()
export function loadImage(src: string) {
  if (!imgCache.has(src)) {
    imgCache.set(src, new Promise((res, rej) => {
      const i = new Image()
      i.decoding = 'async'
      i.onload = () => res(i)
      i.onerror = rej
      i.src = src
    }))
  }
  return imgCache.get(src)!
}

/** Photograph fitted into a mural-shaped canvas, on dark plaster, so it can replace a wall texture */
export async function photoCanvas(p: Photo, scale = 1): Promise<HTMLCanvasElement> {
  const img = await loadImage(p.src)
  const cv = document.createElement('canvas')
  cv.width = Math.round(MW * scale); cv.height = Math.round(MH * scale)
  const c = cv.getContext('2d')!
  c.fillStyle = '#4a3a2c'; c.fillRect(0, 0, cv.width, cv.height)
  const k = Math.min(cv.width / img.width, cv.height / img.height)
  const w = img.width * k, h = img.height * k
  c.drawImage(img, (cv.width - w) / 2, (cv.height - h) / 2, w, h)
  return cv
}
