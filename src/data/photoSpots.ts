import type { Evidence, WallId } from './types'

/**
 * Areas marked by hand on specific wall photographs from Wikimedia Commons.
 * Coordinates are normalised to the photograph (0–1, origin top-left).
 * `link` re-uses a hotspot's historical text; otherwise `ps` names a photo-only note.
 * Only things that are actually visible in the photograph are marked.
 */
export interface PhotoSpot {
  id: string
  x: number; y: number; w: number; h: number
  link?: string
  ps?: string
  evidence: Evidence
}

export const WALL_PHOTO_ID: Record<WallId, string> = {
  west: 'afrasiab-west-wall-of-the-hall-of-the-ambassadors-mid-7th-ce',
  south: 'afrasiab-south-wall-of-the-hall-of-the-ambassadors-7th-centu',
  north: 'afrasiab-north-wall-of-the-hall-of-the-ambassadors-7th-centu',
  east: 'afrasiab-east-wall',
}

export const PHOTO_SPOTS: Record<WallId, PhotoSpot[]> = {
  west: [
    { id: 'pw-inscription', x: 0.064, y: 0.23, w: 0.030, h: 0.18, link: 'w-inscription', evidence: 'surviving' },
    { id: 'pw-roundels', x: 0.168, y: 0.55, w: 0.038, h: 0.24, link: 'w-roundels', evidence: 'surviving' },
    { id: 'pw-envoys', x: 0.100, y: 0.39, w: 0.106, h: 0.45, link: 'w-iranian', evidence: 'debated' },
    { id: 'pw-border', x: 0.088, y: 0.84, w: 0.100, h: 0.15, ps: 'border', evidence: 'surviving' },
    { id: 'pw-standard', x: 0.262, y: 0.14, w: 0.075, h: 0.78, ps: 'west-standard', evidence: 'debated' },
    { id: 'pw-upper', x: 0.620, y: 0.15, w: 0.270, h: 0.23, ps: 'west-upper', evidence: 'fragmentary' },
    { id: 'pw-figures', x: 0.630, y: 0.40, w: 0.240, h: 0.43, ps: 'west-figures', evidence: 'debated' },
    { id: 'pw-poles', x: 0.885, y: 0.17, w: 0.110, h: 0.62, ps: 'west-poles', evidence: 'debated' },
  ],
  south: [
    { id: 'ps-geese', x: 0.420, y: 0.22, w: 0.100, h: 0.19, link: 's-geese', evidence: 'surviving' },
    { id: 'ps-camel', x: 0.345, y: 0.22, w: 0.070, h: 0.55, link: 's-camel', evidence: 'surviving' },
    { id: 'ps-padam', x: 0.418, y: 0.39, w: 0.050, h: 0.43, link: 's-padam', evidence: 'surviving' },
    { id: 'ps-elephant', x: 0.120, y: 0.51, w: 0.120, h: 0.32, ps: 'south-elephant', evidence: 'debated' },
    { id: 'ps-king', x: 0.800, y: 0.22, w: 0.150, h: 0.50, link: 's-king', evidence: 'fragmentary' },
    { id: 'ps-fabric', x: 0.635, y: 0.08, w: 0.085, h: 0.25, ps: 'south-fabric', evidence: 'fragmentary' },
    { id: 'ps-border', x: 0.000, y: 0.82, w: 0.600, h: 0.17, ps: 'border', evidence: 'surviving' },
  ],
  north: [
    { id: 'pn-musicians', x: 0.095, y: 0.19, w: 0.100, h: 0.18, link: 'n-musicians', evidence: 'surviving' },
    { id: 'pn-boat', x: 0.020, y: 0.17, w: 0.180, h: 0.35, link: 'n-boat', evidence: 'surviving' },
    { id: 'pn-boat2', x: 0.245, y: 0.27, w: 0.060, h: 0.28, ps: 'north-boat2', evidence: 'fragmentary' },
    { id: 'pn-monster', x: 0.190, y: 0.62, w: 0.080, h: 0.22, link: 'n-monster', evidence: 'debated' },
    { id: 'pn-hunt', x: 0.400, y: 0.25, w: 0.220, h: 0.58, link: 'n-hunt', evidence: 'debated' },
    { id: 'pn-riders', x: 0.680, y: 0.30, w: 0.310, h: 0.62, link: 'n-riders', evidence: 'fragmentary' },
  ],
  east: [
    { id: 'pe-caravan', x: 0.000, y: 0.38, w: 0.340, h: 0.60, link: 'e-caravan', evidence: 'fragmentary' },
    { id: 'pe-water', x: 0.700, y: 0.50, w: 0.290, h: 0.33, link: 'e-turtle', evidence: 'debated' },
    { id: 'pe-border', x: 0.780, y: 0.83, w: 0.210, h: 0.13, ps: 'border', evidence: 'surviving' },
    { id: 'pe-lost', x: 0.360, y: 0.05, w: 0.240, h: 0.88, ps: 'lost', evidence: 'lost' },
  ],
}

/** Convert a photo-normalised rect to mural-normalised coordinates, given how photoCanvas fits the photo. */
export function photoRectToMural(r: { x: number; y: number; w: number; h: number }, pw: number, ph: number, MW: number, MH: number) {
  const k = Math.min(MW / pw, MH / ph)
  const w = pw * k, h = ph * k
  const ox = (MW - w) / 2, oy = (MH - h) / 2
  return { x: (ox + r.x * w) / MW, y: (oy + r.y * h) / MH, w: (r.w * w) / MW, h: (r.h * h) / MH }
}
