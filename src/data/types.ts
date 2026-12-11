export type WallId = 'west' | 'south' | 'north' | 'east'

/** How the rendering of a mural is produced. None of these are photographs. */
export type RenderMode = 'surviving' | 'documentation' | 'reconstruction'

/**
 * Evidence level of a detail.
 * - surviving: the element survives on the plaster and its reading is broadly agreed
 * - debated:   the element survives but its identification is disputed among scholars
 * - fragmentary: only part survives; what is shown here completes it hypothetically
 * - lost:      the area is lost; nothing about its content is known with certainty
 */
export type Evidence = 'surviving' | 'debated' | 'fragmentary' | 'lost'

export type Category =
  | 'people' | 'animals' | 'clothing' | 'objects' | 'architecture' | 'music' | 'inscription' | 'ritual'

export interface Hotspot {
  id: string
  wall: WallId
  /** normalized rectangle on the mural, origin top-left */
  x: number; y: number; w: number; h: number
  title: string
  categories: Category[]
  evidence: Evidence
  /** What is visible in this schematic rendering */
  visible: string
  /** Historical context, with interpretations attributed */
  context: string
  sources: string[]
}

export interface WallInfo {
  id: WallId
  name: string
  theme: string
  summary: string
  preservation: string
  sources: string[]
}

export interface TimelineEntry {
  id: string
  date: string
  sortYear: number
  certainty: 'established' | 'approximate' | 'debated'
  era: 'ancient' | 'sogdian' | 'medieval' | 'discovery' | 'museum'
  title: string
  text: string
  source: string
}

export type RoomId = 'discovery' | 'ambassadors' | 'royal' | 'daily' | 'restoration'

export interface RoomInfo {
  id: RoomId
  num: string
  title: string
  kicker: string
  intro: string
}
