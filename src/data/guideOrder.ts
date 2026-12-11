import { HOTSPOTS } from './content'

/** Stop numbers of the printed audio-guide map: the five room introductions, then every detail wall by wall. */
export const GUIDE_ORDER: string[] = [
  'room-discovery', 'room-ambassadors', 'room-royal', 'room-daily', 'room-restoration',
  ...HOTSPOTS.map(h => h.id),
]
