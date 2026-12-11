import type { RenderMode, WallId } from '../data/types'
import type { Lang } from '../i18n/en'
import { primaryPack, secondaryPack } from '../i18n/packs'
import { PAL, Painter, blob, jagged, rng, type Mode } from './painter'
import { armillary, boat, camel, fish, goose, horse, leopard, monster, person, rider, temple, tree, turtle } from './figures'

/** Base canvas units. 2440 × 720 ≈ the 11.52 m × 3.4 m proportions given for the west wall. */
export const MW = 2440
export const MH = 720
const GY = 680
/** Doorway in the east wall (base units). */
export const DOOR = { x0: 1025, x1: 1415, y0: 202 }

// ───────────────────────────────── compositions ─────────────────────────────────

function westWall(p: Painter) {
  const s = 1.25
  // left half – moving right towards the centre
  person(p, 150, GY, s, { d: 1, hat: 'braids', robe: PAL.white, trim: PAL.ochre, long: true, bracelet: true })
  person(p, 280, GY, s, { d: 1, hat: 'braids', robe: PAL.ochre, trim: PAL.red, long: true, bracelet: true })
  person(p, 420, GY, s, { d: 1, hat: 'chinese', robe: PAL.cream, trim: PAL.black, hold: 'silk', long: true })
  person(p, 510, GY, s, { d: 1, hat: 'chinese', robe: PAL.white, trim: PAL.black, hold: 'cocoons', long: true })
  person(p, 645, GY, s, { d: 1, hat: 'cap', robe: '#f1ead9', trim: PAL.red, inscription: true })
  person(p, 760, GY, s, { d: 1, hat: 'cap', robe: PAL.red, trim: PAL.gold, roundels: true, hold: 'necklace' })
  person(p, 860, GY, s, { d: 1, hat: 'cap', robe: PAL.green, trim: PAL.red, hold: 'necklace' })
  // right half – moving left towards the centre
  person(p, 1580, GY, s, { d: -1, hat: 'feathers', robe: PAL.ochre, trim: PAL.red })
  person(p, 1675, GY, s, { d: -1, hat: 'feathers', robe: PAL.white, trim: PAL.red })
  person(p, 1790, GY, s, { d: -1, hat: 'cap', leopardSkin: true, hold: 'yak' })
  person(p, 1900, GY, s, { d: -1, hat: 'cap', leopardSkin: true, hold: 'yak' })
  person(p, 2070, GY, s, { d: -1, hat: 'braids', seated: true, robe: PAL.white, trim: PAL.ochre, bracelet: true })
  person(p, 2200, GY, s, { d: -1, hat: 'braids', seated: true, robe: PAL.red, trim: PAL.gold, bracelet: true })
  person(p, 2330, GY, s, { d: -1, hat: 'braids', seated: true, robe: PAL.green, trim: PAL.white, bracelet: true })
  // sufa bench under the lost centre
  p.shape('#cdb58d', c => { c.rect(976, 590, 488, 130) }, { lw: 2 })
  p.detail(c => { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(976, 590, 488, 10) })
}

function southWall(p: Painter) {
  temple(p, 70, 330, GY, 300)
  for (const x of [140, 200, 262]) person(p, x, GY, 0.9, { d: -1, hat: 'padam', robe: PAL.white, long: true })
  person(p, 372, GY, 1.05, { d: -1, hat: 'helmet', robe: '#8b8780', armour: true, hold: 'spear' })
  // mounted ladies
  horse(p, 870, GY, 1.0, { d: -1, color: PAL.white, cloth: PAL.red, rider: { hat: 'lady', robe: PAL.red, trim: PAL.gold } })
  horse(p, 700, GY, 1.0, { d: -1, color: PAL.ochre, cloth: PAL.green, rider: { hat: 'lady', robe: PAL.white, trim: PAL.red } })
  horse(p, 530, GY, 1.0, { d: -1, color: PAL.white, cloth: PAL.ochre, rider: { hat: 'lady', robe: PAL.green, trim: PAL.red } })
  camel(p, 1125, GY, 1.0, -1, [{ hat: 'cap', robe: PAL.white, hold: 'mace' }, { hat: 'cap', robe: PAL.ochre, hold: 'mace' }])
  person(p, 1580, GY, 1.1, { d: -1, hat: 'padam', robe: PAL.white, long: true })
  horse(p, 1440, GY, 1.05, { d: -1, color: PAL.white, cloth: PAL.red, rider: null })
  person(p, 1300, GY, 1.1, { d: -1, hat: 'padam', robe: PAL.white, long: true, hold: 'stick' })
  for (const [i, x] of [1660, 1725, 1790, 1855].entries()) goose(p, x + (i % 2) * 4, GY, 1.0, -1)
  horse(p, 2170, GY, 1.45, { d: -1, color: PAL.white, cloth: PAL.red, rider: { hat: 'crown', robe: PAL.red, trim: PAL.gold } })
}

function northWall(p: Painter) {
  // pond
  p.shape(PAL.water, c => { c.moveTo(40, 500); c.bezierCurveTo(400, 470, 900, 520, 1270, 490); c.lineTo(1270, 720); c.lineTo(40, 720); c.closePath() }, { stroke: false })
  p.detail(c => {
    c.strokeStyle = 'rgba(236,226,204,.35)'; c.lineWidth = 2
    for (let i = 0; i < 9; i++) { c.beginPath(); const y = 530 + i * 20; for (let x = 60; x < 1250; x += 40) c.quadraticCurveTo(x + 10, y - 6, x + 20, y); c.stroke() }
  })
  for (const [x, y, d] of [[120, 600, 1], [460, 640, -1], [980, 600, 1], [1140, 660, -1], [700, 690, 1], [260, 690, -1]] as const) fish(p, x, y, 1, d as 1 | -1, PAL.ochre)
  monster(p, 610, 610, 1.1, 1)
  person(p, 200, 640, 0.75, { d: 1, bare: true, hat: 'none', hold: 'stick' })
  boat(p, 340, 920, 470, 1)
  for (const [i, x] of [560, 640, 720].entries()) person(p, x, 452, 0.55, { d: 1, seated: true, hat: 'lady', robe: [PAL.red, PAL.white, PAL.green][i], hold: (['lute', 'flute', 'drum'] as const)[i] })
  person(p, 860, 452, 0.85, { d: -1, hat: 'lady', robe: PAL.white, trim: PAL.red, long: true })
  // groom leading horses to water
  horse(p, 1200, 680, 0.75, { d: -1, color: PAL.ochre, drink: false })
  horse(p, 1100, 690, 0.75, { d: -1, color: PAL.white, drink: true })
  person(p, 1000, 690, 0.8, { d: -1, hat: 'chinese', robe: PAL.cream, trim: PAL.black })
  tree(p, 1330, GY, 1.1)
  tree(p, 1460, GY, 0.9)
  // hunt
  leopard(p, 1580, GY - 20, 1.1, 1, true)
  horse(p, 1790, GY, 1.3, { d: -1, color: PAL.white, cloth: PAL.red, gallop: true, rider: { hat: 'chinese', robe: PAL.ochre, trim: PAL.black, hold: 'spear' } })
  horse(p, 2150, GY, 1.0, { d: -1, color: PAL.ochre, cloth: PAL.green, gallop: true, rider: { hat: 'chinese', robe: PAL.white, trim: PAL.black } })
  horse(p, 2330, GY, 0.95, { d: -1, color: PAL.white, cloth: PAL.red, gallop: true, rider: { hat: 'chinese', robe: PAL.red, trim: PAL.black } })
  leopard(p, 1990, GY, 0.8, -1)
}

function eastWall(p: Painter) {
  horse(p, 260, GY, 0.9, { d: 1, color: PAL.white, cloth: PAL.red, rider: { hat: 'indian', robe: PAL.ochre, skin: PAL.skin2 } })
  person(p, 545, GY, 1.0, { d: 1, hat: 'indian', robe: PAL.white, skin: PAL.skin2, hold: 'pointer' })
  armillary(p, 690, GY, 1.0)
  person(p, 830, GY, 1.0, { d: -1, hat: 'indian', robe: PAL.ochre, skin: PAL.skin2 })
  // above the door: legs only survive — so only legs are drawn
  p.line(PAL.skin2, c => { c.moveTo(1140, 30); c.lineTo(1132, 170); c.moveTo(1172, 30); c.lineTo(1186, 170) }, 14)
  p.line(PAL.white, c => { c.moveTo(1265, 60); c.lineTo(1258, 170); c.moveTo(1300, 60); c.lineTo(1306, 170); c.moveTo(1240, 70); c.lineTo(1236, 170) }, 10)
  // water scene
  p.shape(PAL.water, c => { c.rect(1580, 560, 760, 160) }, { stroke: false })
  person(p, 1720, 620, 1.0, { d: 1, kneel: true, robe: PAL.white, skin: PAL.skin2 })
  turtle(p, 1855, 628, 1.4, -1)
  person(p, 2120, GY, 1.0, { d: -1, hat: 'indian', robe: PAL.ochre, skin: PAL.skin2, hold: 'oxtail', bare: true })
}

const COMPOSE: Record<WallId, (p: Painter) => void> = { west: westWall, south: southWall, north: northWall, east: eastWall }

// ───────────────────────────────── losses ─────────────────────────────────

interface Losses { lost: Path2D; unknown: Path2D; unknownLabel: [number, number][]; rule: CanvasFillRule }

function topBand(seed: number, base: number, amp: number): number[][] {
  const r = rng(seed)
  const pts: number[][] = [[-20, -20], [MW + 20, -20]]
  for (let x = MW + 20; x >= -20; x -= 120) pts.push([x, base + (r() - 0.5) * amp])
  return pts
}

function lossesFor(wall: WallId): Losses {
  const lost = new Path2D()
  const unknown = new Path2D()
  const add = (to: Path2D, path: Path2D) => to.addPath(path)
  const labels: [number, number][] = []
  if (wall === 'west') {
    add(lost, jagged(topBand(11, 200, 90), 10, 12))
    const centre = [[880, -20], [1515, -20], [1530, 300], [1470, 560], [990, 560], [900, 330]]
    add(lost, jagged(centre, 14, 13)); add(unknown, jagged(centre, 14, 13))
    add(unknown, jagged(topBand(14, 110, 50), 8, 15)); labels.push([1197, 300])
    for (const [x, y, r, sd] of [[330, 360, 40, 1], [1960, 330, 34, 2], [600, 640, 26, 3], [2250, 640, 30, 4], [80, 520, 30, 5]]) add(lost, jagged(blob(x, y, r, sd), 4, sd + 40))
  } else if (wall === 'south') {
    add(lost, jagged(topBand(21, 300, 110), 10, 22))
    const king = [[2010, -20], [2420, -20], [2420, 360], [2300, 420], [2120, 470], [2030, 380]]
    add(lost, jagged(king, 14, 23))
    add(unknown, jagged(topBand(24, 130, 60), 8, 25)); labels.push([1220, 70])
    for (const [x, y, r, sd] of [[460, 520, 40, 6], [1010, 600, 34, 7], [1500, 450, 30, 8], [760, 380, 46, 9]]) add(lost, jagged(blob(x, y, r, sd), 4, sd + 40))
  } else if (wall === 'north') {
    add(lost, jagged(topBand(31, 250, 120), 10, 32))
    add(lost, jagged([[2040, -20], [2420, -20], [2420, 420], [2050, 380]], 14, 33))
    add(unknown, jagged(topBand(34, 140, 60), 8, 35)); labels.push([700, 80])
    for (const [x, y, r, sd] of [[1250, 560, 40, 10], [1650, 430, 30, 11], [300, 420, 26, 12]]) add(lost, jagged(blob(x, y, r, sd), 4, sd + 40))
  } else {
    // east: everything is lost apart from three islands
    const islands = [
      jagged([[70, 300], [470, 250], [930, 300], [950, 700], [80, 700]], 22, 41),
      jagged([[1060, 14], [1380, 20], [1390, 190], [1050, 190]], 10, 42),
      jagged([[1590, 380], [2000, 330], [2330, 390], [2340, 705], [1590, 705]], 22, 43),
    ]
    const all = new Path2D(); all.rect(-20, -20, MW + 40, MH + 40)
    for (const i of islands) all.addPath(i)
    add(lost, all); add(unknown, all)
    labels.push([500, 120], [1950, 170])
  }
  return { lost, unknown, unknownLabel: labels, rule: wall === 'east' ? 'evenodd' : 'nonzero' }
}

// ───────────────────────────────── textures ─────────────────────────────────

let plasterPattern: CanvasPattern | null = null
function plaster(ctx: CanvasRenderingContext2D) {
  if (plasterPattern) return plasterPattern
  const t = document.createElement('canvas'); t.width = t.height = 256
  const c = t.getContext('2d')!
  c.fillStyle = '#9c8466'; c.fillRect(0, 0, 256, 256)
  const r = rng(77)
  for (let i = 0; i < 5200; i++) {
    const v = r()
    c.fillStyle = v < .5 ? `rgba(60,42,28,${r() * .25})` : `rgba(230,214,182,${r() * .22})`
    c.fillRect(r() * 256, r() * 256, 1 + r() * 2.4, 1 + r() * 2.4)
  }
  for (let i = 0; i < 18; i++) { c.fillStyle = `rgba(70,50,32,${.08 + r() * .1})`; c.beginPath(); c.arc(r() * 256, r() * 256, 6 + r() * 20, 0, 7); c.fill() }
  plasterPattern = ctx.createPattern(t, 'repeat')
  return plasterPattern!
}

function grain(ctx: CanvasRenderingContext2D, alpha: number, seed: number) {
  const r = rng(seed)
  ctx.save()
  for (let i = 0; i < 26000; i++) {
    ctx.fillStyle = r() < .5 ? `rgba(30,20,12,${alpha * r()})` : `rgba(240,228,206,${alpha * r()})`
    ctx.fillRect(r() * MW, r() * MH, 1.5, 1.5)
  }
  ctx.restore()
}

function cracks(ctx: CanvasRenderingContext2D, seed: number, n: number) {
  const r = rng(seed)
  ctx.save(); ctx.strokeStyle = 'rgba(32,20,12,.55)'; ctx.lineWidth = 1.4
  for (let i = 0; i < n; i++) {
    let x = r() * MW, y = r() * MH
    ctx.beginPath(); ctx.moveTo(x, y)
    const a0 = r() * 6.28
    for (let k = 0; k < 14; k++) { x += Math.cos(a0 + (r() - .5) * 1.6) * 18; y += Math.sin(a0 + (r() - .5) * 1.6) * 18; ctx.lineTo(x, y) }
    ctx.stroke()
  }
  ctx.restore()
}

function background(ctx: CanvasRenderingContext2D, wall: WallId) {
  const g = ctx.createLinearGradient(0, 0, 0, MH)
  g.addColorStop(0, PAL.lapisDeep); g.addColorStop(.55, PAL.lapis); g.addColorStop(1, '#1a3466')
  ctx.fillStyle = g; ctx.fillRect(0, 0, MW, MH)
  ctx.fillStyle = PAL.redDeep; ctx.fillRect(0, GY + 4, MW, MH - GY)
  if (wall === 'north') { ctx.fillStyle = 'rgba(120,150,90,.25)'; ctx.fillRect(1270, 560, 1170, 124) }
}

const WALL_SEED: Record<WallId, number> = { west: 101, south: 202, north: 303, east: 404 }

export interface RenderOpts { boundary?: boolean; transparentDoor?: boolean; scale?: number; lang?: Lang }

const FONT = '"Cormorant Garamond", "Noto Serif SC", Georgia, serif'

export function renderMural(wall: WallId, mode: RenderMode, o: RenderOpts = {}): HTMLCanvasElement {
  const scale = o.scale ?? 1
  const LP = primaryPack(o.lang ?? 'en'), LS = secondaryPack(o.lang ?? 'en')
  const lbl = (k: 'lost' | 'recon' | 'entrance' | 'docline') => (LS ? `${LP.canvas[k]} · ${LS.canvas[k]}` : LP.canvas[k])
  const cv = document.createElement('canvas')
  cv.width = Math.round(MW * scale); cv.height = Math.round(MH * scale)
  const ctx = cv.getContext('2d')!
  ctx.scale(scale, scale)
  const L = lossesFor(wall)
  const seed = WALL_SEED[wall]
  const pm: Mode = mode === 'documentation' ? 'line' : 'color'
  const p = new Painter(ctx, pm)

  if (pm === 'line') {
    ctx.fillStyle = '#efe7d4'; ctx.fillRect(0, 0, MW, MH)
    ctx.strokeStyle = 'rgba(90,70,50,.12)'; ctx.lineWidth = 1
    for (let x = 0; x < MW; x += 106) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, MH); ctx.stroke() }
    for (let y = 0; y < MH; y += 106) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(MW, y); ctx.stroke() }
    ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, GY + 4); ctx.lineTo(MW, GY + 4); ctx.stroke()
  } else background(ctx, wall)

  COMPOSE[wall](p)

  if (mode === 'surviving') {
    ctx.save()
    ctx.globalCompositeOperation = 'saturation'; ctx.fillStyle = 'rgba(128,128,128,.42)'; ctx.fillRect(0, 0, MW, MH)
    ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = 'rgba(214,190,150,.55)'; ctx.fillRect(0, 0, MW, MH)
    ctx.globalCompositeOperation = 'source-over'
    ctx.restore()
    grain(ctx, .22, seed)
    cracks(ctx, seed + 1, 40)
    // abrasion speckle
    const r = rng(seed + 2)
    for (let i = 0; i < 700; i++) { ctx.fillStyle = `rgba(160,136,104,${.2 + r() * .4})`; ctx.beginPath(); ctx.arc(r() * MW, r() * MH, 1 + r() * 4, 0, 7); ctx.fill() }
    ctx.save()
    ctx.fillStyle = plaster(ctx); ctx.fill(L.lost, L.rule)
    ctx.strokeStyle = 'rgba(40,26,16,.7)'; ctx.lineWidth = 4; ctx.stroke(L.lost)
    ctx.strokeStyle = 'rgba(235,220,190,.25)'; ctx.lineWidth = 1.5; ctx.translate(2, 2); ctx.stroke(L.lost)
    ctx.restore()
  } else if (mode === 'documentation') {
    ctx.save()
    ctx.clip(L.lost, L.rule)
    ctx.fillStyle = '#e6dcc5'; ctx.fillRect(0, 0, MW, MH)
    ctx.strokeStyle = 'rgba(42,32,24,.45)'; ctx.lineWidth = 1.2
    for (let k = -MH; k < MW; k += 14) { ctx.beginPath(); ctx.moveTo(k, MH); ctx.lineTo(k + MH, 0); ctx.stroke() }
    ctx.restore()
    ctx.save(); ctx.strokeStyle = '#2a2018'; ctx.lineWidth = 2.2; ctx.setLineDash([12, 6]); ctx.stroke(L.lost); ctx.restore()
    // scale bar: 1 m = MW / 11.52
    const m = MW / 11.52
    ctx.fillStyle = '#2a2018'; ctx.fillRect(40, MH - 24, m, 6); ctx.fillStyle = '#efe7d4'; ctx.fillRect(40 + m / 2, MH - 23, m / 2 - 1, 4)
    ctx.font = `600 15px ${FONT}`; ctx.fillStyle = '#2a2018'
    ctx.fillText('0', 36, MH - 30); ctx.fillText('1 m', 30 + m, MH - 30)
    ctx.textAlign = 'right'
    ctx.fillText(`AFRASIAB · 23 · 1 · ${LP.walls[wall].name.toUpperCase()} — ${lbl('docline')}`, MW - 30, MH - 14)
  } else {
    // reconstruction
    if (o.boundary !== false) {
      ctx.save(); ctx.clip(L.lost, L.rule); ctx.fillStyle = 'rgba(239,226,198,.10)'; ctx.fillRect(0, 0, MW, MH); ctx.restore()
      ctx.save(); ctx.strokeStyle = 'rgba(239,226,198,.7)'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.stroke(L.lost); ctx.restore()
    }
    ctx.save(); ctx.fillStyle = plaster(ctx); ctx.globalAlpha = .92; ctx.fill(L.unknown, L.rule); ctx.restore()
    ctx.save(); ctx.strokeStyle = 'rgba(30,18,10,.6)'; ctx.lineWidth = 3; ctx.stroke(L.unknown); ctx.restore()
    ctx.font = `600 22px ${FONT}`; ctx.fillStyle = 'rgba(40,26,16,.75)'; ctx.textAlign = 'center'
    for (const [x, y] of L.unknownLabel) ctx.fillText(lbl('lost'), x, y)
    ctx.textAlign = 'right'; ctx.font = `600 16px ${FONT}`; ctx.fillStyle = 'rgba(239,226,198,.85)'
    ctx.fillText(lbl('recon'), MW - 24, MH - 12)
  }

  if (wall === 'east') {
    const { x0, x1, y0 } = DOOR
    if (o.transparentDoor) ctx.clearRect(x0, y0, x1 - x0, MH - y0)
    else {
      const g = ctx.createLinearGradient(0, y0, 0, MH); g.addColorStop(0, '#120c08'); g.addColorStop(1, '#2a1d13')
      ctx.fillStyle = pm === 'line' ? '#d8ccb2' : g; ctx.fillRect(x0, y0, x1 - x0, MH - y0)
      ctx.strokeStyle = pm === 'line' ? '#2a2018' : 'rgba(0,0,0,.6)'; ctx.lineWidth = 3; ctx.strokeRect(x0, y0, x1 - x0, MH - y0)
      ctx.fillStyle = pm === 'line' ? '#2a2018' : 'rgba(227,207,168,.55)'; ctx.font = `600 18px ${FONT}`; ctx.textAlign = 'center'
      ctx.fillText(lbl('entrance'), (x0 + x1) / 2, y0 + 60)
    }
  }
  return cv
}

/**
 * Height map for the relief effect: painted figures are slightly raised from the plaster,
 * lost areas sit lower. Used as a bump map in the 3D hall.
 */
export function renderRelief(wall: WallId): HTMLCanvasElement {
  const key = `${wall}|relief`
  const hit = cache.get(key); if (hit) return hit
  const S = 0.5
  const raw = document.createElement('canvas'); raw.width = MW * S; raw.height = MH * S
  const c = raw.getContext('2d')!
  c.scale(S, S)
  c.fillStyle = '#5a5a5a'; c.fillRect(0, 0, MW, MH)
  COMPOSE[wall](new Painter(c, 'mask'))
  const L = lossesFor(wall)
  c.fillStyle = '#2a2a2a'; c.fill(L.lost, L.rule)
  // plaster grain
  const r = rng(WALL_SEED[wall] + 9)
  for (let i = 0; i < 9000; i++) { c.fillStyle = `rgba(${r() < .5 ? '0,0,0' : '255,255,255'},${r() * .18})`; c.fillRect(r() * MW, r() * MH, 3, 3) }
  const out = document.createElement('canvas'); out.width = raw.width; out.height = raw.height
  const o = out.getContext('2d')!
  o.filter = 'blur(2px)'
  o.drawImage(raw, 0, 0)
  o.filter = 'none'
  o.globalAlpha = 0.6; o.drawImage(raw, 0, 0)
  if (wall === 'east') { o.fillStyle = '#000'; o.fillRect(DOOR.x0 * S, DOOR.y0 * S, (DOOR.x1 - DOOR.x0) * S, (MH - DOOR.y0) * S) }
  cache.set(key, out)
  return out
}

// small LRU so the viewer and textures don't regenerate constantly
const cache = new Map<string, HTMLCanvasElement>()
export function getMural(wall: WallId, mode: RenderMode, o: RenderOpts = {}) {
  const key = `${wall}|${mode}|${o.boundary !== false}|${!!o.transparentDoor}|${o.scale ?? 1}`
  const hit = cache.get(key)
  if (hit) { cache.delete(key); cache.set(key, hit); return hit }
  const cv = renderMural(wall, mode, o)
  cache.set(key, cv)
  while (cache.size > 16) cache.delete(cache.keys().next().value!)
  return cv
}

export { rider }
