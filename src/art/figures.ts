import { PAL, Painter, ell, poly } from './painter'

export type Hat = 'none' | 'cap' | 'feathers' | 'braids' | 'chinese' | 'padam' | 'lady' | 'helmet' | 'indian' | 'crown'
export type Hold = 'none' | 'silk' | 'cocoons' | 'necklace' | 'yak' | 'mace' | 'spear' | 'stick' | 'lute' | 'flute' | 'drum' | 'oxtail' | 'pointer'

export interface PersonOpts {
  d?: 1 | -1
  robe?: string
  trim?: string
  skin?: string
  hat?: Hat
  hold?: Hold
  roundels?: boolean
  inscription?: boolean
  seated?: boolean
  kneel?: boolean
  leopardSkin?: boolean
  bare?: boolean
  armour?: boolean
  bracelet?: boolean
  long?: boolean // ankle-length robe
}

/** Standing person, feet on gy, height ≈ 300·s */
export function person(p: Painter, x: number, gy: number, s: number, o: PersonOpts = {}) {
  const d = o.d ?? 1
  const X = (dx: number) => x + d * dx * s
  const Y = (dy: number) => gy - dy * s
  const robe = o.robe ?? PAL.white
  const skin = o.skin ?? PAL.skin
  const trim = o.trim ?? PAL.red

  if (o.seated) return seatedPerson(p, x, gy, s, o)
  if (o.kneel) return kneelingPerson(p, x, gy, s, o)

  // braids behind the body
  if (o.hat === 'braids') {
    p.shape(PAL.black, poly([[X(-10), Y(272)], [X(-24), Y(250)], [X(-30), Y(150)], [X(-22), Y(140)], [X(-14), Y(240)]]), { lw: 1.5 })
  }
  // trousers + boots
  p.shape('#3b2c26', poly([[X(-20), Y(70)], [X(18), Y(70)], [X(16), Y(12)], [X(-14), Y(12)]]))
  p.shape(PAL.black, ell(X(-8), Y(8), 16 * s, 8 * s))
  p.shape(PAL.black, ell(X(14), Y(8), 16 * s, 8 * s))

  const hem = o.long ? 22 : 62
  if (o.bare) {
    p.shape(skin, poly([[X(-26), Y(232)], [X(26), Y(232)], [X(22), Y(140)], [X(-22), Y(140)]]))
    p.shape(PAL.white, poly([[X(-24), Y(140)], [X(24), Y(140)], [X(28), Y(90)], [X(-28), Y(90)]]))
  } else {
    // kaftan
    p.shape(robe, poly([[X(-34), Y(236)], [X(32), Y(236)], [X(30), Y(150)], [X(46), Y(hem)], [X(-48), Y(hem)], [X(-30), Y(150)]]))
    // front lapel (Sogdian double lapels)
    p.shape(trim, poly([[X(6), Y(236)], [X(32), Y(236)], [X(14), Y(196)]]), { lw: 1.6 })
    p.line(trim, c => { c.moveTo(X(30), Y(150)); c.lineTo(X(46), Y(hem)) }, 6 * s)
    // belt with hanging straps
    p.shape(PAL.black, poly([[X(-31), Y(156)], [X(31), Y(156)], [X(31), Y(146)], [X(-31), Y(146)]]), { lw: 1 })
    p.detail(c => {
      c.fillStyle = PAL.gold
      for (let i = -2; i <= 2; i++) c.fillRect(X(i * 11) - 2 * s, Y(154), 4 * s, 6 * s)
    })
    p.line(PAL.black, c => { c.moveTo(X(-18), Y(146)); c.lineTo(X(-22), Y(110)) }, 3 * s)
    if (o.leopardSkin) {
      p.detail(c => {
        c.fillStyle = PAL.leopard
        c.beginPath(); poly([[X(-34), Y(236)], [X(32), Y(236)], [X(30), Y(150)], [X(46), Y(hem)], [X(-48), Y(hem)], [X(-30), Y(150)]])(c); c.globalAlpha = .9; c.fill()
        c.fillStyle = '#4a2a14'
        for (let i = 0; i < 26; i++) {
          const px = X(-36 + ((i * 37) % 76)), py = Y(hem + 10 + ((i * 53) % (230 - hem)))
          c.beginPath(); c.arc(px, py, 3.6 * s, 0, 7); c.fill()
        }
      })
    }
    if (o.roundels) {
      p.detail(c => {
        for (let i = 0; i < 6; i++) {
          const cx = X(-18 + (i % 2) * 30), cy = Y(210 - Math.floor(i / 2) * 50)
          c.strokeStyle = PAL.white; c.lineWidth = 2 * s
          c.beginPath(); c.arc(cx, cy, 12 * s, 0, 7); c.stroke()
          c.fillStyle = PAL.white
          for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; c.beginPath(); c.arc(cx + Math.cos(a) * 12 * s, cy + Math.sin(a) * 12 * s, 1.8 * s, 0, 7); c.fill() }
          c.fillStyle = PAL.gold; c.beginPath(); c.arc(cx, cy, 5 * s, 0, 7); c.fill()
        }
      })
    }
    if (o.inscription) {
      // abstract, deliberately illegible strokes standing for the painted inscription
      p.line('#3a2418', c => {
        for (let col = 0; col < 5; col++) {
          const cx = X(-24 + col * 11)
          for (let k = 0; k < 9; k++) {
            const yy = Y(225 - k * 17)
            if (yy > Y(hem + 8)) continue
            c.moveTo(cx, yy); c.quadraticCurveTo(cx + 3 * s, yy + 5 * s, cx - 1 * s, yy + 10 * s)
          }
        }
      }, 1.6 * s)
    }
    if (o.armour) {
      p.detail(c => {
        c.strokeStyle = '#3d3b3a'; c.lineWidth = 1.4 * s
        for (let r = 0; r < 7; r++) for (let k = 0; k < 6; k++) {
          c.beginPath(); c.arc(X(-26 + k * 10), Y(228 - r * 12), 5 * s, 0, Math.PI); c.stroke()
        }
      })
    }
  }

  // back arm (subtle)
  p.shape(o.bare ? skin : robe, poly([[X(-30), Y(230)], [X(-38), Y(170)], [X(-28), Y(160)], [X(-20), Y(220)]]), { lw: 1.6 })
  // front arm reaching forward
  const hx = X(44), hy = Y(176)
  p.shape(o.bare ? skin : robe, poly([[X(14), Y(232)], [X(46), Y(190)], [X(42), Y(170)], [X(6), Y(206)]]), { lw: 1.8 })
  p.shape(skin, ell(hx, hy, 7 * s, 6 * s), { lw: 1.4 })
  if (o.bracelet) p.detail(c => { c.fillStyle = PAL.gold; c.fillRect(hx - 12 * s * d, hy - 6 * s, 5 * s, 10 * s) })

  holdItem(p, o.hold ?? 'none', hx, hy, s, d)

  // neck & head
  p.shape(skin, poly([[X(-8), Y(234)], [X(10), Y(234)], [X(8), Y(250)], [X(-6), Y(250)]]), { lw: 1.2 })
  head(p, X(2), Y(270), s, d, o.hat ?? 'cap', skin)
}

function head(p: Painter, cx: number, cy: number, s: number, d: 1 | -1, hat: Hat, skin: string) {
  const X = (dx: number) => cx + d * dx * s
  const Y = (dy: number) => cy - dy * s
  // hair mass behind
  if (hat !== 'chinese' && hat !== 'helmet') p.shape(PAL.black, ell(X(-8), Y(4), 20 * s, 22 * s), { lw: 1.2 })
  // face with nose
  p.shape(skin, c => {
    c.moveTo(X(-14), Y(18)); c.quadraticCurveTo(X(14), Y(30), X(18), Y(4)); c.lineTo(X(24), Y(-4)); c.lineTo(X(17), Y(-8))
    c.quadraticCurveTo(X(14), Y(-24), X(0), Y(-24)); c.quadraticCurveTo(X(-16), Y(-18), X(-14), Y(18)); c.closePath()
  }, { lw: 1.6 })
  p.detail(c => {
    c.fillStyle = PAL.black
    c.beginPath(); c.ellipse(X(10), Y(4), 3.4 * s, 1.6 * s, 0, 0, 7); c.fill()
    c.strokeStyle = PAL.black; c.lineWidth = 1.6 * s
    c.beginPath(); c.moveTo(X(4), Y(10)); c.lineTo(X(16), Y(11)); c.stroke()
  })
  switch (hat) {
    case 'cap': p.shape(PAL.white, c => { c.ellipse(X(-2), Y(18), 22 * s, 12 * s, 0, Math.PI, 0) }); break
    case 'crown': p.shape(PAL.gold, poly([[X(-18), Y(16)], [X(18), Y(16)], [X(20), Y(36)], [X(8), Y(28)], [X(0), Y(42)], [X(-8), Y(28)], [X(-20), Y(36)]])); break
    case 'feathers':
      p.shape(PAL.white, c => { c.ellipse(X(-2), Y(18), 20 * s, 12 * s, 0, Math.PI, 0) })
      p.shape(PAL.cream, ell(X(-8), Y(48), 4 * s, 26 * s, -0.12 * d), { lw: 1.4 })
      p.shape(PAL.cream, ell(X(6), Y(48), 4 * s, 26 * s, 0.12 * d), { lw: 1.4 })
      break
    case 'braids': p.shape(PAL.black, c => { c.ellipse(X(-2), Y(16), 21 * s, 12 * s, 0, Math.PI, 0) }); break
    case 'chinese':
      p.shape(PAL.black, c => { c.ellipse(X(-2), Y(18), 20 * s, 18 * s, 0, Math.PI, 0) })
      p.line(PAL.black, c => { c.moveTo(X(-16), Y(14)); c.quadraticCurveTo(X(-32), Y(6), X(-28), Y(-18)) }, 3 * s)
      break
    case 'padam':
      p.shape(PAL.white, c => { c.ellipse(X(-2), Y(18), 22 * s, 12 * s, 0, Math.PI, 0) })
      p.shape(PAL.white, poly([[X(6), Y(-1)], [X(26), Y(-2)], [X(24), Y(-30)], [X(4), Y(-34)]]), { lw: 1.6 })
      break
    case 'lady':
      p.shape(PAL.black, ell(X(-4), Y(30), 12 * s, 10 * s), { lw: 1.2 })
      p.detail(c => { c.fillStyle = PAL.gold; c.beginPath(); c.arc(X(4), Y(34), 3 * s, 0, 7); c.fill() })
      break
    case 'helmet': p.shape('#6d6a66', poly([[X(-18), Y(10)], [X(18), Y(10)], [X(12), Y(30)], [X(0), Y(46)], [X(-12), Y(30)]])); break
    case 'indian': p.shape(PAL.black, ell(X(-10), Y(28), 10 * s, 9 * s), { lw: 1.2 }); break
    default: break
  }
}

function holdItem(p: Painter, hold: Hold, hx: number, hy: number, s: number, d: number) {
  const X = (dx: number) => hx + d * dx * s
  const Y = (dy: number) => hy - dy * s
  switch (hold) {
    case 'silk':
      for (let i = 0; i < 3; i++) p.shape(i % 2 ? PAL.white : PAL.cream, poly([[X(-4), Y(-4 - i * 12)], [X(30), Y(-4 - i * 12)], [X(30), Y(6 - i * 12)], [X(-4), Y(6 - i * 12)]]), { lw: 1.3 })
      break
    case 'cocoons':
      p.line(PAL.brown, c => { c.moveTo(X(2), Y(0)); c.lineTo(X(6), Y(-70)) }, 1.4 * s)
      for (let i = 0; i < 6; i++) p.shape(PAL.white, ell(X(4 + i * 0.6), Y(-10 - i * 11), 5 * s, 4 * s), { lw: 1 })
      break
    case 'necklace':
      p.line(PAL.gold, c => { c.moveTo(X(-2), Y(0)); c.quadraticCurveTo(X(12), Y(-50), X(26), Y(0)) }, 3 * s)
      p.detail(c => { c.fillStyle = '#3f6fb0'; c.beginPath(); c.arc(X(12), Y(-26), 5 * s, 0, 7); c.fill() })
      break
    case 'yak':
      p.line(PAL.brown, c => { c.moveTo(X(0), Y(-40)); c.lineTo(X(0), Y(80)) }, 3 * s)
      p.shape(PAL.white, ell(X(0), Y(96), 10 * s, 22 * s), { lw: 1.4 })
      break
    case 'mace':
      p.line(PAL.brown, c => { c.moveTo(X(0), Y(-30)); c.lineTo(X(6), Y(70)) }, 3.4 * s)
      p.shape(PAL.gold, ell(X(6), Y(78), 9 * s, 9 * s), { lw: 1.4 })
      break
    case 'spear':
      p.line(PAL.brown, c => { c.moveTo(X(-60), Y(30)); c.lineTo(X(150), Y(-70)) }, 3 * s)
      p.shape('#bdb8b0', poly([[X(150), Y(-70)], [X(174), Y(-84)], [X(146), Y(-62)]]), { lw: 1 })
      break
    case 'stick': p.line(PAL.brown, c => { c.moveTo(X(0), Y(30)); c.lineTo(X(18), Y(-120)) }, 3 * s); break
    case 'lute':
      p.shape(PAL.ochre, ell(X(6), Y(-8), 14 * s, 9 * s, 0.5 * d), { lw: 1.4 })
      p.line(PAL.brown, c => { c.moveTo(X(14), Y(0)); c.lineTo(X(40), Y(22)) }, 3 * s)
      break
    case 'flute': p.line(PAL.brown, c => { c.moveTo(X(-6), Y(36)); c.lineTo(X(32), Y(56)) }, 3 * s); break
    case 'drum': p.shape(PAL.red, ell(X(10), Y(-10), 12 * s, 7 * s), { lw: 1.4 }); break
    case 'oxtail':
      p.line(PAL.brown, c => { c.moveTo(X(0), Y(0)); c.quadraticCurveTo(X(20), Y(-30), X(10), Y(-80)) }, 4 * s)
      p.shape(PAL.black, ell(X(10), Y(-86), 6 * s, 12 * s), { lw: 1 })
      break
    case 'pointer': p.line(PAL.brown, c => { c.moveTo(X(0), Y(0)); c.lineTo(X(40), Y(10)) }, 2.4 * s); break
    default: break
  }
}

function seatedPerson(p: Painter, x: number, gy: number, s: number, o: PersonOpts) {
  const d = o.d ?? 1
  const X = (dx: number) => x + d * dx * s
  const Y = (dy: number) => gy - dy * s
  const robe = o.robe ?? PAL.white
  if (o.hat === 'braids') p.shape(PAL.black, poly([[X(-10), Y(200)], [X(-26), Y(180)], [X(-30), Y(80)], [X(-20), Y(74)], [X(-14), Y(170)]]), { lw: 1.4 })
  // folded legs
  p.shape(robe, ell(X(6), Y(22), 58 * s, 22 * s))
  p.shape(PAL.black, ell(X(46), Y(10), 14 * s, 7 * s))
  // torso
  p.shape(robe, poly([[X(-30), Y(166)], [X(28), Y(166)], [X(34), Y(30)], [X(-40), Y(30)]]))
  p.shape(o.trim ?? PAL.red, poly([[X(4), Y(166)], [X(28), Y(166)], [X(12), Y(130)]]), { lw: 1.4 })
  p.shape(PAL.black, poly([[X(-34), Y(92)], [X(32), Y(92)], [X(32), Y(82)], [X(-34), Y(82)]]), { lw: 1 })
  const hx = X(40), hy = Y(108)
  p.shape(robe, poly([[X(10), Y(160)], [X(42), Y(118)], [X(38), Y(100)], [X(2), Y(134)]]), { lw: 1.6 })
  p.shape(o.skin ?? PAL.skin, ell(hx, hy, 7 * s, 6 * s), { lw: 1.4 })
  if (o.bracelet) p.detail(c => { c.fillStyle = PAL.gold; c.fillRect(hx - 12 * s * d, hy - 6 * s, 5 * s, 10 * s) })
  holdItem(p, o.hold ?? 'none', hx, hy, s, d)
  p.shape(o.skin ?? PAL.skin, poly([[X(-8), Y(164)], [X(10), Y(164)], [X(8), Y(180)], [X(-6), Y(180)]]), { lw: 1.2 })
  head(p, X(2), Y(200), s, d, o.hat ?? 'cap', o.skin ?? PAL.skin)
}

function kneelingPerson(p: Painter, x: number, gy: number, s: number, o: PersonOpts) {
  const d = o.d ?? 1
  const X = (dx: number) => x + d * dx * s
  const Y = (dy: number) => gy - dy * s
  const robe = o.robe ?? PAL.white
  p.shape(robe, poly([[X(-40), Y(10)], [X(30), Y(10)], [X(28), Y(50)], [X(-36), Y(60)]]))
  p.shape(robe, poly([[X(-28), Y(150)], [X(14), Y(140)], [X(30), Y(60)], [X(-36), Y(56)]]))
  p.shape(robe, poly([[X(4), Y(140)], [X(46), Y(80)], [X(40), Y(66)], [X(-4), Y(112)]]), { lw: 1.6 })
  p.shape(o.skin ?? PAL.skin, ell(X(46), Y(70), 7 * s, 6 * s), { lw: 1.4 })
  head(p, X(16), Y(168), s, d, o.hat ?? 'indian', o.skin ?? PAL.skin)
}

export interface HorseOpts { d?: 1 | -1; color?: string; cloth?: string; rider?: PersonOpts | null; drink?: boolean; gallop?: boolean }

/** Horse standing on gy, length ≈ 240·s */
export function horse(p: Painter, x: number, gy: number, s: number, o: HorseOpts = {}) {
  const d = o.d ?? 1
  const X = (dx: number) => x + d * dx * s
  const Y = (dy: number) => gy - dy * s
  const col = o.color ?? PAL.white
  const legs = o.gallop
    ? [[-70, -100], [-50, -40], [50, 110], [70, 120]]
    : [[-70, -72], [-48, -46], [54, 58], [74, 76]]
  // far legs
  for (const [top, bot] of [legs[1], legs[3]]) p.shape(col, poly([[X(top - 7), Y(120)], [X(top + 7), Y(120)], [X(bot + 5), Y(8)], [X(bot - 5), Y(8)]]), { lw: 1.6 })
  // tail
  p.shape(col, c => { c.moveTo(X(-96), Y(150)); c.quadraticCurveTo(X(-130), Y(120), X(-116), Y(54)); c.lineTo(X(-104), Y(60)); c.quadraticCurveTo(X(-108), Y(120), X(-90), Y(140)); c.closePath() }, { lw: 1.6 })
  // body
  p.shape(col, ell(X(0), Y(140), 100 * s, 42 * s))
  // neck & head
  const headDrop = o.drink ? 110 : 0
  p.shape(col, poly([[X(60), Y(170)], [X(92), Y(234 - headDrop)], [X(118), Y(236 - headDrop)], [X(100), Y(150 - headDrop * 0.4)], [X(80), Y(110)]]))
  p.shape(col, c => {
    c.moveTo(X(96), Y(244 - headDrop)); c.lineTo(X(150), Y(206 - headDrop)); c.lineTo(X(148), Y(190 - headDrop)); c.lineTo(X(104), Y(206 - headDrop)); c.closePath()
  })
  p.shape(col, poly([[X(100), Y(244 - headDrop)], [X(96), Y(262 - headDrop)], [X(108), Y(246 - headDrop)]]), { lw: 1.2 })
  p.detail(c => {
    c.fillStyle = PAL.black; c.beginPath(); c.arc(X(118), Y(222 - headDrop), 3 * s, 0, 7); c.fill()
    c.strokeStyle = PAL.red; c.lineWidth = 2 * s
    c.beginPath(); c.moveTo(X(106), Y(226 - headDrop)); c.lineTo(X(144), Y(200 - headDrop)); c.stroke()
  })
  // near legs
  for (const [top, bot] of [legs[0], legs[2]]) p.shape(col, poly([[X(top - 8), Y(122)], [X(top + 8), Y(122)], [X(bot + 6), Y(8)], [X(bot - 6), Y(8)]]), { lw: 1.6 })
  for (const [, bot] of legs) p.shape(PAL.black, ell(X(bot), Y(6), 8 * s, 6 * s), { lw: 1 })
  if (o.cloth) {
    p.shape(o.cloth, poly([[X(-44), Y(178)], [X(40), Y(178)], [X(36), Y(112)], [X(-40), Y(112)]]), { lw: 1.6 })
    p.detail(c => { c.fillStyle = PAL.gold; for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(X(-34 + i * 17), Y(116), 3 * s, 0, 7); c.fill() } })
  }
  if (o.rider) rider(p, X(-6), Y(176), s, { ...o.rider, d })
}

/** upper body of a rider seated at (x, seatY) */
export function rider(p: Painter, x: number, seatY: number, s: number, o: PersonOpts) {
  const d = o.d ?? 1
  const X = (dx: number) => x + d * dx * s
  const Y = (dy: number) => seatY - dy * s
  const robe = o.robe ?? PAL.white
  if (o.hat === 'braids') p.shape(PAL.black, poly([[X(-10), Y(160)], [X(-24), Y(140)], [X(-26), Y(40)], [X(-16), Y(36)], [X(-12), Y(130)]]), { lw: 1.4 })
  // leg along the flank
  p.shape(robe, poly([[X(-20), Y(20)], [X(24), Y(20)], [X(30), Y(-60)], [X(14), Y(-64)]]), { lw: 1.6 })
  p.shape(PAL.black, ell(X(28), Y(-70), 14 * s, 7 * s))
  // torso
  p.shape(robe, poly([[X(-26), Y(128)], [X(24), Y(128)], [X(28), Y(8)], [X(-30), Y(8)]]))
  p.shape(o.trim ?? PAL.red, poly([[X(2), Y(128)], [X(24), Y(128)], [X(10), Y(96)]]), { lw: 1.4 })
  p.shape(PAL.black, poly([[X(-28), Y(54)], [X(26), Y(54)], [X(26), Y(46)], [X(-28), Y(46)]]), { lw: 1 })
  const hx = X(40), hy = Y(76)
  p.shape(robe, poly([[X(6), Y(122)], [X(42), Y(86)], [X(36), Y(70)], [X(-2), Y(98)]]), { lw: 1.6 })
  p.shape(o.skin ?? PAL.skin, ell(hx, hy, 7 * s, 6 * s), { lw: 1.4 })
  holdItem(p, o.hold ?? 'none', hx, hy, s, d)
  p.shape(o.skin ?? PAL.skin, poly([[X(-8), Y(126)], [X(10), Y(126)], [X(8), Y(140)], [X(-6), Y(140)]]), { lw: 1.2 })
  head(p, X(2), Y(160), s, d, o.hat ?? 'cap', o.skin ?? PAL.skin)
}

export function camel(p: Painter, x: number, gy: number, s: number, d: 1 | -1, riders: PersonOpts[]) {
  const X = (dx: number) => x + d * dx * s
  const Y = (dy: number) => gy - dy * s
  const col = PAL.ochre
  for (const [t, b] of [[-56, -50], [60, 56]]) p.shape(col, poly([[X(t - 7), Y(150)], [X(t + 7), Y(150)], [X(b + 5), Y(8)], [X(b - 5), Y(8)]]), { lw: 1.6 })
  p.shape(col, ell(X(0), Y(168), 92 * s, 40 * s))
  p.shape(col, ell(X(-34), Y(208), 30 * s, 26 * s))
  p.shape(col, ell(X(30), Y(208), 30 * s, 26 * s))
  p.shape(col, c => { c.moveTo(X(70), Y(190)); c.quadraticCurveTo(X(120), Y(170), X(126), Y(250)); c.lineTo(X(160), Y(250)); c.lineTo(X(158), Y(236)); c.lineTo(X(134), Y(232)); c.quadraticCurveTo(X(130), Y(150), X(80), Y(150)); c.closePath() })
  for (const [t, b] of [[-70, -70], [48, 46]]) p.shape(col, poly([[X(t - 8), Y(150)], [X(t + 8), Y(150)], [X(b + 6), Y(8)], [X(b - 6), Y(8)]]), { lw: 1.6 })
  p.shape(PAL.red, poly([[X(-60), Y(214)], [X(56), Y(214)], [X(50), Y(176)], [X(-56), Y(176)]]), { lw: 1.6 })
  riders.forEach((r, i) => rider(p, X(-34 + i * 62), Y(218), s * 0.78, { ...r, d }))
}

export function goose(p: Painter, x: number, gy: number, s: number, d: 1 | -1) {
  const X = (dx: number) => x + d * dx * s
  const Y = (dy: number) => gy - dy * s
  p.line(PAL.ochre, c => { c.moveTo(X(-6), Y(30)); c.lineTo(X(-10), Y(0)); c.moveTo(X(8), Y(30)); c.lineTo(X(10), Y(0)) }, 3 * s)
  p.shape(PAL.white, c => { c.moveTo(X(-40), Y(60)); c.quadraticCurveTo(X(-10), Y(20), X(30), Y(40)); c.lineTo(X(36), Y(66)); c.quadraticCurveTo(X(36), Y(118), X(46), Y(116)); c.lineTo(X(54), Y(114)); c.lineTo(X(48), Y(104)); c.quadraticCurveTo(X(40), Y(90), X(24), Y(72)); c.quadraticCurveTo(X(-10), Y(76), X(-40), Y(60)); c.closePath() })
  p.shape(PAL.ochre, poly([[X(52), Y(112)], [X(68), Y(106)], [X(50), Y(102)]]), { lw: 1 })
  p.detail(c => { c.strokeStyle = PAL.grey; c.lineWidth = 2 * s; c.beginPath(); c.moveTo(X(-28), Y(56)); c.quadraticCurveTo(X(0), Y(44), X(22), Y(54)); c.stroke() })
}

export function leopard(p: Painter, x: number, gy: number, s: number, d: 1 | -1, leap = false) {
  const X = (dx: number) => x + d * dx * s
  const Y = (dy: number) => gy - dy * s
  const lift = leap ? 60 : 0
  p.shape(PAL.leopard, c => { c.moveTo(X(-60), Y(60 + lift)); c.quadraticCurveTo(X(-110), Y(70 + lift), X(-120), Y(30 + lift)) ; c.lineTo(X(-112), Y(26 + lift)); c.quadraticCurveTo(X(-100), Y(56 + lift), X(-58), Y(50 + lift)); c.closePath() }, { lw: 1.4 })
  p.shape(PAL.leopard, poly([[X(-56), Y(60 + lift)], [X(-80), Y(leap ? 10 : 6)], [X(-66), Y(leap ? 6 : 6)], [X(-40), Y(50 + lift)]]), { lw: 1.4 })
  p.shape(PAL.leopard, poly([[X(40), Y(64 + lift)], [X(leap ? 90 : 56), Y(leap ? 110 : 6)], [X(leap ? 100 : 70), Y(leap ? 100 : 6)], [X(58), Y(60 + lift)]]), { lw: 1.4 })
  p.shape(PAL.leopard, ell(X(0), Y(70 + lift), 64 * s, 22 * s, leap ? -0.3 * d : 0))
  p.shape(PAL.leopard, ell(X(70), Y(86 + lift + (leap ? 20 : 0)), 20 * s, 16 * s))
  p.detail(c => {
    c.fillStyle = '#4a2a14'
    for (let i = 0; i < 18; i++) { c.beginPath(); c.arc(X(-50 + (i * 23) % 100), Y(60 + lift + (i * 7) % 22), 3.2 * s, 0, 7); c.fill() }
    c.beginPath(); c.arc(X(80), Y(90 + lift + (leap ? 20 : 0)), 2.6 * s, 0, 7); c.fill()
  })
}

export function boat(p: Painter, x0: number, x1: number, wy: number, s: number) {
  p.shape(PAL.red, c => {
    c.moveTo(x0, wy - 40 * s); c.quadraticCurveTo(x0 + 40 * s, wy + 30 * s, (x0 + x1) / 2, wy + 26 * s)
    c.quadraticCurveTo(x1 - 30 * s, wy + 24 * s, x1, wy - 34 * s); c.lineTo(x1 - 12 * s, wy - 30 * s); c.lineTo(x0 + 14 * s, wy - 30 * s); c.closePath()
  })
  // bird-head prow
  p.shape(PAL.white, c => { c.moveTo(x0 + 6 * s, wy - 36 * s); c.quadraticCurveTo(x0 - 30 * s, wy - 90 * s, x0 + 4 * s, wy - 116 * s); c.quadraticCurveTo(x0 + 26 * s, wy - 120 * s, x0 + 22 * s, wy - 100 * s); c.quadraticCurveTo(x0 + 6 * s, wy - 90 * s, x0 + 22 * s, wy - 36 * s); c.closePath() })
  p.shape(PAL.ochre, poly([[x0 + 4 * s, wy - 112 * s], [x0 - 22 * s, wy - 104 * s], [x0 + 4 * s, wy - 100 * s]]), { lw: 1 })
  p.detail(c => { c.fillStyle = PAL.black; c.beginPath(); c.arc(x0 + 10 * s, wy - 108 * s, 2.6 * s, 0, 7); c.fill() })
  p.detail(c => { c.strokeStyle = PAL.gold; c.lineWidth = 3 * s; c.beginPath(); c.moveTo(x0 + 30 * s, wy - 18 * s); c.lineTo(x1 - 30 * s, wy - 18 * s); c.stroke() })
}

export function fish(p: Painter, x: number, y: number, s: number, d: 1 | -1, col: string = PAL.ochre) {
  const X = (dx: number) => x + d * dx * s
  p.shape(col, ell(x, y, 24 * s, 9 * s), { lw: 1.2 })
  p.shape(col, poly([[X(-20), y], [X(-36), y - 10 * s], [X(-36), y + 10 * s]]), { lw: 1.2 })
}

export function turtle(p: Painter, x: number, y: number, s: number, d: 1 | -1) {
  const X = (dx: number) => x + d * dx * s
  p.shape(PAL.green, ell(X(36), y - 4 * s, 12 * s, 8 * s), { lw: 1.2 })
  for (const dx of [-26, 22]) p.shape(PAL.green, ell(X(dx), y + 6 * s, 9 * s, 5 * s), { lw: 1 })
  p.shape('#6f6a3c', ell(x, y - 6 * s, 34 * s, 18 * s))
  p.detail(c => { c.strokeStyle = '#3c3920'; c.lineWidth = 1.6 * s; for (const dx of [-12, 0, 12]) { c.beginPath(); c.moveTo(X(dx), y - 22 * s); c.lineTo(X(dx), y + 10 * s); c.stroke() } })
}

export function monster(p: Painter, x: number, y: number, s: number, d: 1 | -1) {
  const X = (dx: number) => x + d * dx * s
  const Y = (dy: number) => y - dy * s
  p.shape(PAL.green, c => {
    c.moveTo(X(-200), Y(0)); c.bezierCurveTo(X(-140), Y(40), X(-80), Y(-30), X(0), Y(10)); c.bezierCurveTo(X(60), Y(40), X(120), Y(0), X(170), Y(20))
    c.lineTo(X(176), Y(0)); c.bezierCurveTo(X(120), Y(-20), X(60), Y(14), X(0), Y(-14)); c.bezierCurveTo(X(-80), Y(-50), X(-140), Y(14), X(-200), Y(0)); c.closePath()
  })
  p.shape(PAL.white, c => { c.moveTo(X(-20), Y(8)); c.quadraticCurveTo(X(10), Y(70), X(70), Y(60)); c.quadraticCurveTo(X(30), Y(40), X(30), Y(16)); c.closePath() }, { lw: 1.6 })
  p.shape(PAL.green, ell(X(184), Y(16), 18 * s, 12 * s))
  p.detail(c => { c.fillStyle = PAL.yellow; c.beginPath(); c.arc(X(190), Y(20), 3 * s, 0, 7); c.fill() })
}

export function temple(p: Painter, x0: number, x1: number, gy: number, h: number) {
  p.shape('#c9b48c', poly([[x0, gy], [x1, gy], [x1, gy - h], [x0, gy - h]]))
  p.shape(PAL.red, poly([[x0 - 16, gy - h], [x1 + 16, gy - h], [x1 + 4, gy - h - 34], [x0 - 4, gy - h - 34]]))
  for (const cx of [x0 + 10, x1 - 22]) p.shape(PAL.ochre, poly([[cx, gy], [cx + 12, gy], [cx + 12, gy - h], [cx, gy - h]]), { lw: 1.4 })
  p.detail(c => { c.fillStyle = '#3d2a1c'; c.globalAlpha = .25; c.fillRect(x0 + 22, gy - h + 4, x1 - x0 - 44, h - 4) })
}

export function armillary(p: Painter, x: number, gy: number, s: number) {
  p.line(PAL.brown, c => { c.moveTo(x, gy); c.lineTo(x, gy - 110 * s) }, 5 * s)
  p.shape(PAL.ochre, poly([[x - 30 * s, gy], [x + 30 * s, gy], [x + 20 * s, gy - 14 * s], [x - 20 * s, gy - 14 * s]]), { lw: 1.4 })
  const cy = gy - 150 * s
  p.line(PAL.gold, c => { c.ellipse(x, cy, 44 * s, 44 * s, 0, 0, 7) }, 4 * s)
  p.line(PAL.gold, c => { c.ellipse(x, cy, 44 * s, 14 * s, 0.4, 0, 7) }, 3 * s)
  p.line(PAL.gold, c => { c.ellipse(x, cy, 14 * s, 44 * s, 0.4, 0, 7) }, 3 * s)
}

export function tree(p: Painter, x: number, gy: number, s: number) {
  p.line(PAL.brown, c => { c.moveTo(x, gy); c.quadraticCurveTo(x - 8 * s, gy - 80 * s, x + 4 * s, gy - 150 * s) }, 8 * s)
  for (const [dx, dy, r] of [[0, 170, 40], [-34, 140, 30], [34, 144, 32], [0, 120, 26]]) p.shape(PAL.green, ell(x + dx * s, gy - dy * s, r * s, r * 0.8 * s), { lw: 1.6 })
}
