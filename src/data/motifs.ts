/**
 * Animal motifs of Sogdian (and Sasanian-style) silks, drawn as simple silhouettes in a 100×100 box,
 * facing right. On silks they sit inside pearl roundels; envoys on the west wall of the Hall of the
 * Ambassadors wear robes patterned this way (boar heads and senmurvs are among the motifs seen there).
 *  main   — the animal, in the motif colour
 *  detail — lines and cut-outs, in the ground colour
 *  light  — pearls, tusks, highlights
 */
export type MotifId = 'senmurv' | 'boar' | 'horse' | 'duck' | 'stag'
export interface Motif { id: MotifId; main: string[]; detail?: string[]; light?: string[]; stroke?: string[] }

export const MOTIFS: Motif[] = [
  {
    id: 'senmurv', // winged creature with a dog's head and a peacock's tail
    main: [
      // tail fan
      'M58 64 C46 70 30 68 21 57 C12 46 13 29 23 21 C22 31 25 39 32 45 C31 35 34 27 42 22 C40 33 44 43 52 50 C49 42 51 34 57 29 C57 40 60 50 66 57 Z',
      // body, neck and head
      'M54 62 C54 52 60 44 68 40 C70 34 75 30 82 31 L90 34 L96 40 L89 41 L93 46 L85 46 C82 51 78 57 76 63 C72 71 63 74 56 71 Z',
      // wing
      'M60 50 C52 38 53 22 64 11 C63 21 66 28 73 34 C72 26 75 19 81 14 C80 25 78 33 72 42 Z',
      // legs
      'M64 69 L67 86 L71 86 L70 68 Z', 'M58 68 L57 86 L61 86 L62 68 Z',
    ],
    detail: [
      'M27 50 C33 52 40 52 46 49', 'M30 40 C36 44 41 45 47 44', 'M37 30 C40 36 44 39 49 39',
      'M65 32 C67 36 69 39 72 40', 'M71 21 C72 28 72 33 71 37',
    ],
    light: ['M84 35 A1.8 1.8 0 1 0 84.01 35 Z'],
  },
  {
    id: 'boar', // boar's head
    main: [
      'M16 62 C15 45 24 31 38 26 L36 15 L46 24 C56 24 67 30 76 39 L88 45 C93 47 94 53 91 57 L85 60 C80 65 71 68 62 68 C54 74 42 78 31 76 C22 74 16 70 16 62 Z',
    ],
    stroke: [
      // bristles along the back
      'M20 46 L16 41 M24 38 L21 32 M29 32 L27 25 M33 28 L33 21',
    ],
    detail: ['M58 37 A3 3 0 1 0 58.01 37 Z', 'M84 47 L88 49', 'M66 55 C72 58 78 58 84 56'],
    light: [
      // tusk
      'M74 60 C76 52 81 48 85 46 C84 52 81 58 76 62 Z',
      // pearl collar
      'M21 63 A2.4 2.4 0 1 0 21.01 63 Z', 'M24 69 A2.4 2.4 0 1 0 24.01 69 Z', 'M29 74 A2.4 2.4 0 1 0 29.01 74 Z', 'M19 57 A2.4 2.4 0 1 0 19.01 57 Z',
    ],
  },
  {
    id: 'horse', // winged horse
    main: [
      // tail
      'M26 52 C17 51 12 59 14 71 C18 63 21 59 28 57 Z',
      // body, neck and head
      'M22 57 C22 46 32 39 46 39 L57 39 C61 32 65 25 69 20 C72 15 79 14 83 18 L91 26 C93 29 91 33 87 32 L82 31 C80 37 78 44 77 50 C77 58 72 64 64 64 L36 64 C28 64 22 62 22 57 Z',
      // legs
      'M64 60 L69 84 L73 84 L69 59 Z', 'M60 61 L58 84 L62 84 L64 61 Z', 'M36 61 L32 84 L36 84 L41 62 Z', 'M30 59 L26 82 L30 83 L35 60 Z',
      // wing
      'M50 45 C43 32 34 24 22 18 C32 19 39 22 45 27 C42 20 39 14 34 8 C45 12 52 21 56 33 C58 37 57 42 55 45 Z',
    ],
    detail: ['M38 18 C42 22 45 27 47 33', 'M28 20 C35 24 40 28 44 34', 'M80 22 A1.6 1.6 0 1 0 80.01 22 Z'],
    stroke: ['M70 22 C66 26 63 32 62 38'],
  },
  {
    id: 'duck', // water bird holding a pearl necklace in its beak
    main: [
      'M10 58 L22 57 C28 51 38 49 48 50 C56 51 62 54 65 58 L66 42 C64 32 70 24 78 24 C86 24 90 30 88 35 L97 37 L88 41 C84 41 80 43 78 47 L77 62 C75 72 63 78 47 78 C33 78 22 74 18 66 Z',
      // pedestal
      'M30 80 L64 80 L60 86 L34 86 Z',
    ],
    detail: ['M28 62 C38 58 50 58 60 63', 'M32 69 C42 65 52 66 60 70', 'M81 31 A1.8 1.8 0 1 0 81.01 31 Z'],
    stroke: ['M95 38 C97 48 95 58 88 64 C84 67 80 66 79 63'],
    light: ['M96 44 A2 2 0 1 0 96.01 44 Z', 'M95 51 A2 2 0 1 0 95.01 51 Z', 'M92 58 A2 2 0 1 0 92.01 58 Z', 'M87 63 A2 2 0 1 0 87.01 63 Z', 'M81 64 A2 2 0 1 0 81.01 64 Z'],
  },
  {
    id: 'stag', // stag
    main: [
      'M22 56 C22 46 31 41 44 41 L60 41 C63 36 66 32 69 28 C71 25 76 25 79 28 L87 34 C89 36 88 40 85 40 L80 39 C78 44 77 49 76 53 C75 59 71 63 64 63 L36 63 C28 63 22 61 22 56 Z',
      'M22 52 L16 48 L18 55 Z',
      'M63 60 L67 84 L71 84 L68 59 Z', 'M59 61 L57 84 L61 84 L63 61 Z', 'M36 61 L33 84 L37 84 L40 62 Z', 'M30 59 L27 82 L31 83 L35 60 Z',
    ],
    stroke: [
      'M72 28 C70 20 66 14 60 10 M68 19 L62 18 M65 14 L64 7',
      'M76 27 C78 19 82 13 88 9 M80 18 L86 18 M84 13 L86 6',
    ],
    detail: ['M80 32 A1.5 1.5 0 1 0 80.01 32 Z', 'M40 50 C46 47 54 47 60 50'],
  },
]

export const motifById = (id: MotifId) => MOTIFS.find(m => m.id === id)!

/** draw a motif centred at (cx, cy) with the given size; `flip` mirrors it (pairs face each other) */
export function drawMotif(g: CanvasRenderingContext2D, m: Motif, cx: number, cy: number, size: number, col: { main: string; detail: string; light: string }, flip = false) {
  g.save()
  g.translate(cx, cy)
  g.scale((flip ? -1 : 1) * size / 100, size / 100)
  g.translate(-50, -50)
  g.lineCap = 'round'; g.lineJoin = 'round'
  g.fillStyle = col.main
  for (const d of m.main) g.fill(new Path2D(d))
  g.strokeStyle = col.main; g.lineWidth = 2.6
  for (const d of m.stroke ?? []) g.stroke(new Path2D(d))
  g.strokeStyle = col.detail; g.fillStyle = col.detail; g.lineWidth = 1.8
  for (const d of m.detail ?? []) { const p = new Path2D(d); if (/Z\s*$/.test(d)) g.fill(p); else g.stroke(p) }
  g.fillStyle = col.light
  for (const d of m.light ?? []) g.fill(new Path2D(d))
  g.restore()
}
