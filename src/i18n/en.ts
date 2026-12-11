import { HOTSPOTS, ROOMS, TIMELINE, WALLS, EVIDENCE_LABEL } from '../data/content'
import type { Evidence, RenderMode, RoomId, WallId } from '../data/types'

export type Lang = 'en' | 'uz' | 'ru' | 'zh' | 'zhuz'
export type PanelId = 'p1' | 'p2' | 'p3' | 'p4' | 'end'

export const UI = {
  tagline: 'Samarkand · Sogdiana · mid-7th century CE',
  title: 'Afrasiab',
  subtitle: 'A memory museum of the Hall of the Ambassadors',
  ready: 'The hall is ready',
  preparing: 'Preparing the walls',
  enter: 'Enter the museum',
  disclaimer: 'The schematic paintings in this virtual hall are artistic renderings based on published archaeological descriptions. Real photographs, where shown, come from Wikimedia Commons with their credits. The originals are preserved in the Afrasiab Museum, Samarkand.',
  brandSub: 'Memory Museum',
  timeline: 'Timeline',
  fullscreen: 'Fullscreen exhibition mode',
  exitFullscreen: 'Exit fullscreen',
  room: 'Room',
  stepIn: 'Step into the hall →',
  openTimeline: 'Open the timeline',
  originalPhotos: 'Original photographs',
  studyWest: 'Study the west wall',
  inscription: 'The Sogdian inscription',
  studySouth: 'Study the south wall',
  studyNorth: 'Study the north wall',
  turnNorth: 'Turn to the Chinese court ↺',
  turnSouth: 'Turn to the procession ↺',
  browseDetails: 'Browse the details',
  geese: 'Four geese, one stencil',
  openStudio: 'Open the restoration studio',
  eastClose: 'The east wall up close',
  recentre: 'Recentre',
  recentreTitle: "Return the camera to this room's viewpoint",
  collapse: 'Collapse',
  expand: 'Expand',
  wallsShow: 'Walls show',
  photoWalls: 'Photo on walls',
  photographs: 'Photographs',
  noteSchematic: 'Schematic renderings from published descriptions — not photographs.',
  notePhoto: 'Real photographs of the paintings. Click a marked area to study it.',
  hint: 'Drag to look · WASD or arrows to walk · click a glowing ring or any part of a wall',
  forward: 'Walk forward', back: 'Walk back', left: 'Step left', right: 'Step right',
  hallOf: 'Hall of the Ambassadors',
  returnHall: 'Return to the hall',
  detailOf: 'Detail {n} of {m}',
  prev: 'Previous detail', next: 'Next detail',
  whatYouSee: 'What you see',
  context: 'Historical context',
  sources: 'Sources',
  returnFull: '← Return to the complete mural',
  preservation: 'Preservation',
  controlsHint: 'Drag to pan · scroll or pinch to zoom · ← → to step through details · Esc to close',
  zoomIn: 'Zoom in', zoomOut: 'Zoom out',
  fullMural: 'Full mural',
  hotspots: 'Hotspots',
  photograph: 'Photograph',
  schematicNote: 'Schematic rendering from published descriptions — not a photograph.',
  photoModeNote: 'Photograph: {author} · {license}. The marked areas were placed by hand on this photograph.',
  photoSpotNote: 'Marked by hand on the photograph of the wall. The historical context below applies to this part of the painting.',
  magnified: 'Magnified detail',
  photoStripNote: 'Real photographs of the murals in the Afrasiab Museum. Click to enlarge and see the credit.',
  ofThisWall: 'Original photographs of this wall',
  originalPhotograph: 'Original photograph',
  shownOnMural: 'Shown on the mural',
  matchNote: 'The link between a photo and a detail is matched from the photo’s Commons title and description; check the caption if in doubt.',
  fit: 'Fit',
  source: 'Source',
  photoBy: 'Photo',
  galleryTitle: 'The paintings as they are',
  noPhotos1: 'No photographs are loaded in this copy of the museum.',
  noPhotos2: 'The GitHub Pages version downloads freely licensed photographs from Wikimedia Commons when it is built. When running locally, use npm run photos. This preview cannot load outside images.',
  galleryIntro: '{n} photographs from Wikimedia Commons, each with its photographer and licence. Titles and descriptions are shown as written on Commons.',
  tlTitle: 'Two and a half thousand years on one mound',
  earlier: '← Earlier', later: 'Later →',
  cert_established: 'Established date', cert_approximate: 'Approximate', cert_debated: 'Debated',
  era_ancient: 'Ancient Marakanda', era_sogdian: 'Sogdian Samarkand', era_medieval: 'Islamic & Mongol eras', era_discovery: 'Discovery & study', era_museum: 'Museum & conservation',
  dailyTitle: 'Clothing, music and animals',
  dailyKicker: 'Room 04 · Daily life',
  f_clothing: 'Clothing', f_music: 'Music', f_animals: 'Animals', f_objects: 'Objects & gifts', f_ritual: 'Ritual',
  cat_people: 'people', cat_animals: 'animals', cat_clothing: 'clothing', cat_objects: 'objects', cat_architecture: 'architecture', cat_music: 'music', cat_inscription: 'inscription', cat_ritual: 'ritual',
  restTitle: 'What survives, what was recorded, what is imagined',
  restKicker: 'Room 05 · The restoration',
  leftSide: 'Left', rightSide: 'Right', layer: 'Layer',
  layer1: 'What a visitor sees today after detachment and conservation: faded pigments, cracks, abrasion, and large areas of bare plaster where the paint is gone. The upper walls were already destroyed around the 10th–11th centuries.',
  layer2: 'What archaeologists record: full-scale tracings — like the 1978 tracing of the west wall — reduce the paint to outlines and mark gaps (lacunae) so that nothing lost is mistaken for evidence.',
  layer3: 'What scholars propose: restitution drawings, such as those prepared after the 1998 mission of F. Grenet and A. Barbet, complete figures where the evidence allows and leave unknowable areas blank.',
  studyWall: 'Study this wall in detail →',
  restNote: 'All three layers here are this museum’s own schematic renderings built from the published descriptions; they are not photographs of the paintings or copies of any published restitution.',
  divider: 'Comparison divider',
  close: 'Close',
  language: 'Language',
  pinyin: 'Pinyin',
  listen: 'Listen', pauseAudio: 'Pause', stopAudio: 'Stop',
  audioGuide: 'Audio guide',
  audioTts: 'Read aloud by your browser’s voice',
  audioAi: 'AI-voiced narration',
  tourStart: 'Start the tour', tourStop: 'End tour', tourNext: 'Next stop', tourPause: 'Pause tour', tourResume: 'Resume',
  tourStep: 'Stop {n} of {m}',
  sound: 'Ambient sound', soundOn: 'Sound on', soundOff: 'Sound off',
}
export type UiKey = keyof typeof UI

export interface Pack {
  ui: Record<UiKey, string>
  rooms: Record<RoomId, { title: string; kicker: string; intro: string }>
  walls: Record<WallId, { name: string; theme: string; summary: string; preservation: string }>
  hs: Record<string, { title: string; visible: string; context: string }>
  ev: Record<Evidence, { label: string; note: string }>
  modes: Record<RenderMode, { short: string; long: string }>
  tl: Record<string, { date: string; title: string; text: string }>
  ps: Record<string, { title: string; text: string }>
  panels: Record<PanelId, { kicker: string; title: string; body: string[] }>
  canvas: { lost: string; recon: string; entrance: string; docline: string; west: string; east: string; north: string; south: string }
}

const obj = <T, V>(arr: T[], key: (t: T) => string, val: (t: T) => V) => Object.fromEntries(arr.map(a => [key(a), val(a)]))

export const en: Pack = {
  ui: UI,
  rooms: obj(ROOMS, r => r.id, r => ({ title: r.title, kicker: r.kicker, intro: r.intro })) as Pack['rooms'],
  walls: obj(Object.values(WALLS), w => w.id, w => ({ name: w.name, theme: w.theme, summary: w.summary, preservation: w.preservation })) as Pack['walls'],
  hs: obj(HOTSPOTS, h => h.id, h => ({ title: h.title, visible: h.visible, context: h.context })),
  ev: obj(Object.keys(EVIDENCE_LABEL), k => k, k => ({ label: EVIDENCE_LABEL[k].label, note: EVIDENCE_LABEL[k].note })) as Pack['ev'],
  modes: {
    surviving: { short: 'Surviving state', long: 'Surviving state — schematic rendering of what remains, with losses shown as bare plaster' },
    documentation: { short: 'Documentation', long: 'Line documentation — archaeological-style tracing; hatched areas are lacunae' },
    reconstruction: { short: 'Reconstruction', long: 'Artistic reconstruction — lost parts completed hypothetically; dashed outline marks what is lost' },
  },
  tl: obj(TIMELINE, t => t.id, t => ({ date: t.date, title: t.title, text: t.text })),
  ps: {
    'west-upper': { title: 'Remains of an upper register', text: 'Above the main procession, traces of smaller seated figures survive. The upper parts of the walls are almost entirely lost.' },
    'west-figures': { title: 'Procession of standing figures', text: 'The figures here survive mostly as dark silhouettes. Which delegation each group belongs to is read differently in different reconstructions.' },
    'west-standard': { title: 'Figure under a striped object', text: 'A standing figure beneath a striped object, perhaps a banner or a bundle of gifts. Its meaning is uncertain.' },
    'west-poles': { title: 'Striped lattice', text: 'A lattice of diagonal stripes at the end of the wall. What it represents is not clear.' },
    border: { title: 'Ornamental border', text: 'A band of scrolling plant ornament runs along the foot of the wall, under the figures.' },
    'south-elephant': { title: 'The white elephant', text: 'A white elephant leads the whole procession. Only part of it survives. What it carried is debated: older readings saw a princess under a canopy; M. Mode argues for musicians.' },
    'south-fabric': { title: 'Red patterned fragment', text: 'A fragment with white motifs on a red ground, high on the wall. Its context is lost.' },
    'north-boat2': { title: 'A second boat', text: 'Part of another boat survives to the right of the first, matching descriptions of more than one boat on this wall.' },
    lost: { title: 'Lost plaster', text: 'Here the painted surface is gone. Nothing can be said about what was shown.' },
  },
  panels: {
    p1: { kicker: 'ROOM 01 · THE DISCOVERY', title: 'Afrasiab, the mound of old Samarkand', body: ['Afrasiab is the vast archaeological mound north of modern Samarkand — the site of the city until the Mongol conquest of 1220.', 'In the 7th century it was the leading city of Sogdiana, a land of merchants linking China, Iran, India and the Turkic steppe.'] },
    p2: { kicker: '1965 · THE ROAD CUT', title: 'Paintings under the bulldozer', body: ['Road building through the middle of the mound exposed painted walls; some parts were destroyed before work stopped.', 'L. I. Al’baum excavated the site, Sector 23. He and V. A. Shishkin named its Room 1 the “Hall of the Ambassadors”.'] },
    p3: { kicker: 'SECTOR 23 · ROOM 1', title: 'Four walls, four worlds', body: ['Each wall shows a different part of the known world. A Chinese chronicle describes a Sogdian pavilion painted with foreign peoples on its walls — a striking parallel.'] },
    p4: { kicker: 'HOW TO READ THIS MUSEUM', title: 'Evidence first', body: ['The painted walls in this hall are schematic renderings drawn from published descriptions. Real photographs can be switched on where available.', 'Every detail is labelled by how certain it is.'] },
    end: { kicker: 'MEMORY MUSEUM', title: 'The Hall of the Ambassadors', body: ['Samarkand, mid-7th century CE.', 'Turn around and walk through the doorway — the visitor’s first view is the west wall with the embassies.'] },
  },
  canvas: { lost: 'LOST — CONTENT UNKNOWN', recon: 'ARTISTIC RECONSTRUCTION — not a facsimile', entrance: 'ENTRANCE', docline: 'schematic line record, hatched = lacuna', west: 'WEST · embassies', east: 'EAST · India · door', north: 'NORTH · China', south: 'SOUTH · Samarkand' },
}
