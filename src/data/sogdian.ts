/**
 * Latin → Sogdian script (Unicode block "Sogdian", U+10F30–U+10F59; the cursive script of the
 * Afrasiab inscription family). Sogdian is written right to left and its letters join.
 *
 * Two kinds of input are accepted at once:
 *  • scholarly transliteration letters: ʾ β γ h w z x y k δ m n s ʿ p c r š t f l
 *  • everyday Latin (Uzbek-style): vowels become the "mother" letters Sogdian used for vowels
 *    (a/o → ʾ, i/e → y, u/oʻ → w; at the start of a word i → ʾy, u → ʾw), sh → š, ch/j → c,
 *    gʻ/gh/g → γ, kh/x → x, q → k, b/v → β, d → δ, f → p.
 * This is a simplified, phonetic spelling. Real Sogdian orthography is historical, leaves most
 * short vowels unwritten and uses Aramaic word-signs (heterograms), so a name spelt here is an
 * approximation, not an attested form.
 */

export interface SogdLetter { tr: string; cp: number; name: string; type: string /* what to type */ }

export const SOGD_LETTERS: SogdLetter[] = [
  { tr: 'ʾ', cp: 0x10f30, name: 'aleph', type: "a" },
  { tr: 'β', cp: 0x10f31, name: 'beth', type: 'b' },
  { tr: 'γ', cp: 0x10f32, name: 'gimel', type: "gʻ" },
  { tr: 'h', cp: 0x10f33, name: 'he', type: 'h' },
  { tr: 'w', cp: 0x10f34, name: 'waw', type: 'u' },
  { tr: 'z', cp: 0x10f35, name: 'zayin', type: 'z' },
  { tr: 'x', cp: 0x10f36, name: 'heth', type: 'x' },
  { tr: 'y', cp: 0x10f37, name: 'yodh', type: 'i' },
  { tr: 'k', cp: 0x10f38, name: 'kaph', type: 'k' },
  { tr: 'δ', cp: 0x10f39, name: 'lamedh', type: 'd' },
  { tr: 'm', cp: 0x10f3a, name: 'mem', type: 'm' },
  { tr: 'n', cp: 0x10f3b, name: 'nun', type: 'n' },
  { tr: 's', cp: 0x10f3c, name: 'samekh', type: 's' },
  { tr: 'ʿ', cp: 0x10f3d, name: 'ayin', type: 'ʿ' },
  { tr: 'p', cp: 0x10f3e, name: 'pe', type: 'p' },
  { tr: 'c', cp: 0x10f3f, name: 'sadhe', type: 'ch' },
  { tr: 'r', cp: 0x10f40, name: 'resh', type: 'r' },
  { tr: 'š', cp: 0x10f41, name: 'shin', type: 'sh' },
  { tr: 't', cp: 0x10f42, name: 'taw', type: 't' },
  { tr: 'f', cp: 0x10f43, name: 'feth', type: 'ƒ' },
  { tr: 'l', cp: 0x10f44, name: 'lesh', type: 'l' },
]
const BY_TR = new Map(SOGD_LETTERS.map(l => [l.tr, l]))

export interface SogdToken { src: string; tr: string; glyph: string }

const VOWEL: Record<string, 'A' | 'I' | 'U'> = { a: 'A', 'ā': 'A', o: 'A', e: 'I', i: 'I', 'ī': 'I', u: 'U', 'ū': 'U' }
const SINGLE: Record<string, string> = {
  b: 'β', v: 'β', 'β': 'β', g: 'γ', 'γ': 'γ', 'ğ': 'γ', d: 'δ', 'δ': 'δ', f: 'p', 'ƒ': 'f', j: 'c', c: 'c', 'č': 'c', q: 'k', k: 'k',
  x: 'x', h: 'h', y: 'y', w: 'w', z: 'z', 'ž': 'z', l: 'l', r: 'r', s: 's', 'š': 'š', t: 't', p: 'p', m: 'm', n: 'n',
  'ʾ': 'ʾ', 'ʿ': 'ʿ', '`': 'ʿ',
}
const APOS = /[ʻ‘’'ʼ]/g

/** Convert a text. Returns tokens per letter, with spaces/punctuation passed through. */
export function toSogdian(input: string): SogdToken[] {
  const s = input.normalize('NFC').replace(APOS, "'").toLowerCase()
  const out: SogdToken[] = []
  let wordStart = true
  const push = (src: string, tr: string) => {
    for (const ch of tr) out.push({ src, tr: ch, glyph: String.fromCodePoint(BY_TR.get(ch)!.cp) })
    wordStart = false
  }
  for (let i = 0; i < s.length;) {
    const two = s.slice(i, i + 2)
    // digraphs first
    if (two === 'sh') { push(two, 'š'); i += 2; continue }
    if (two === 'ch') { push(two, 'c'); i += 2; continue }
    if (two === 'kh') { push(two, 'x'); i += 2; continue }
    if (two === 'gh' || two === "g'") { push(two, 'γ'); i += 2; continue }
    if (two === 'zh') { push(two, 'z'); i += 2; continue }
    if (two === "o'") { push(two, wordStart ? 'ʾw' : 'w'); i += 2; continue }
    const ch = s[i]
    const v = VOWEL[ch]
    if (v) {
      const tr = v === 'A' ? 'ʾ' : v === 'I' ? (wordStart ? 'ʾy' : 'y') : (wordStart ? 'ʾw' : 'w')
      push(ch, tr); i++; continue
    }
    if (ch === "'") { push(ch, 'ʾ'); i++; continue } // tutuq belgisi / hamza
    if (SINGLE[ch]) { push(ch, SINGLE[ch]); i++; continue }
    // anything else (space, punctuation, digits) passes through and ends the word
    out.push({ src: ch, tr: ch, glyph: ch })
    wordStart = /\s|[.,;:!?()«»"—-]/.test(ch) ? true : wordStart
    i++
  }
  return out
}
