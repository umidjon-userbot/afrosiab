// Downloads freely licensed photographs of the Afrasiab murals from Wikimedia Commons
// into public/photos/ and writes public/photos/manifest.json with full credits.
//
//   npm run photos
//
// Runs automatically in the GitHub Pages workflow before the build. It never fails the
// build: if Commons is unreachable the museum simply runs without photographs.
// Only files whose licence allows reuse are kept (public domain, CC0, CC BY, CC BY-SA).

import { readFile, mkdir, writeFile, rm } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import path from 'node:path'
import sharp from 'sharp'

const API = 'https://commons.wikimedia.org/w/api.php'
const UA = 'AfrosiabMemoryMuseum/1.0 (https://github.com/umidjon-userbot/afrosiab; static site build)'
const OUT = path.resolve('public/photos')
const reviewed = new Set([
  "afrasiab-details-from-the-ambassadors-painting-3-great-proce",
  "afrasiab-north-wall-of-the-hall-of-the-ambassadors-7th-centu",
  "afrasiab-south-wall-of-the-hall-of-the-ambassadors-7th-centu",
  "afrasiab-west-wall-of-the-hall-of-the-ambassadors-mid-7th-ce",
  "wall-painting-at-the-ambassador-s-hall-in-afrosiab-samarkand",
  "turkish-dignitaries-visiting-king-varkhuman-one-of-them-is-l",
  "ambassadors-from-chaganian-central-figure-inscription-of-the",
  "turkish-officers-during-a-audience-with-king-varkhuman-of-sa",
  "ambassadors-from-chaganian-central-figure-inscription-of-the-e9edd1",
  "afrasiab-east-wall",
  "afrasiab-north-wall",
  "afrasiab-south-wall",
  "afrasiab-west-wall",
  "afrasyab-chinese-embassy-left-and-turkish-courtier-right",
  "tang-dynasty-emissaries-at-the-court-of-varkhuman-in-samarka",
  "delegate-from-chaganian-in-the-afrasiab-murals-650-ce",
  "afrasiab-details-from-the-ambassadors-painting-2",
  "afrasiab-details-from-the-ambassadors-painting-1-northern-wa",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-964e63",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-98aa4d",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-a784dc",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-6bd0a9",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-b33017",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-e74e96",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-c3765a",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-58d1ae",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-242688",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-e526ab",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-cec943",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-eced97",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-8f8d12",
  "afrasiab-murals-afrasiab-museum-samarkand-uzbekistan-may-202-8bd99d",
  "samarcanda-afrosiab-museo-5",
  "ambassadors-from-chaganian-central-figure-inscription-of-the-983dd4",
  "ambassadors-painting-afrasiyab-01",
  "ambassadors-painting-afrasiyab-02",
  "ambassadors-painting-afrasiyab-03",
  "chinese-embassy-left-and-turkish-delegates-right-on-the-mura",
  "korean-ambassadors-during-a-audience-with-king-varkhuman-of-",
  "afrasiab-western-turk-dignitaries",
  "western-turk-attendants-on-the-afrasiab-murals-recognizable-",
  "afrasiab-western-turk-officer-7th-century-ce",
  "ambassador-from-chaganiyan-asafriab-paintings-648-651-ce",
  "afrasiyab-mural",
  "kara-khanid-turkic-bowman-with-long-braids-afrasiab-circa-12",
  "afrasiab-museum-samarkand-uzbekistan-may-2026-ph-khusen-rust",
  "afrasiab-museum-samarkand-uzbekistan-may-2026-ph-khusen-rust-39ba46",
  "afrasiab-museum-samarkand-uzbekistan-may-2026-ph-khusen-rust-3d5e46",
  "afrasiab-museum-samarkand-uzbekistan-may-2026-ph-khusen-rust-750c55"
])
const MAX_FILES = 70
const THUMB_W = 2560

/** Hand-picked files (exact Commons titles) with the hotspots they illustrate. */
const CURATED = [
  { file: 'Afrasiab. West wall of the Hall of the Ambassadors. Mid 7th century CE.jpg', wall: 'west', hotspots: ['w-center', 'w-sufa'] },
  { file: 'Afrasiab. South wall of the Hall of the Ambassadors. 7th century CE.jpg', wall: 'south', hotspots: ['s-geese', 's-camel'] },
  { file: 'Afrasiab. North wall of the Hall of the Ambassadors. 7th century CE.jpg', wall: 'north', hotspots: ['n-boat', 'n-hunt'] },
  { file: 'Afrasiab East Wall.jpg', wall: 'east', hotspots: ['e-caravan', 'e-turtle'] },
  // digital restorations by the Northeast Asian History Foundation — used by the "today ↔ restored" slider
  { file: 'Afrasiab West Wall.jpg', wall: 'west', hotspots: [] },
  { file: 'Afrasiab South Wall.jpg', wall: 'south', hotspots: [] },
  { file: 'Afrasiab North Wall.jpg', wall: 'north', hotspots: [] },
  { file: 'Ambassadors from Chaganian (central figure, inscription of the neck), and Chach (modern Tashkent) to king Varkhuman of Samarkand. 648-651 CE, Afrasiyab Museum, Samarkand, Uzbekistan.jpg', hotspots: ['w-inscription', 'w-iranian'] },
  { file: 'Ambassadors from Chaganian (central figure, inscription of the neck), and Chach (modern Tashkent) to king Varkhuman of Samarkand. 648-651 CE, Afrasiyab, Samarkand.jpg', hotspots: ['w-inscription', 'w-iranian'] },
  { file: 'Delegate from Chaganian in the Afrasiab murals 650 CE.jpg', hotspots: ['w-inscription', 'w-roundels'] },
  { file: 'Tang Dynasty emissaries at the court of Varkhuman in Samarkand carrying silk and a string of silkworm cocoons, 648-651 CE, Afrasiyab murals, Samarkand.jpg', hotspots: ['w-chinese'] },
  { file: 'Afrasyab Chinese Embassy (left) and Turkish courtier (right).jpg', hotspots: ['w-chinese', 'w-turks-l'] },
  { file: 'Turkish officers during a audience with king Varkhuman of Samarkand. 648-651 CE, Afrasiyab, Samarkand.jpg', hotspots: ['w-turks-r'] },
  { file: 'Turkish dignitaries visiting king Varkhuman, One of them is labeled as coming from Argi, Karashahr in modern Xinjiang. 7th century CE.jpg', hotspots: ['w-turks-r'] },
  { file: 'Wall painting at the Ambassador’s Hall in Afrosiab, Samarkand.jpg', hotspots: ['w-turks-r', 'w-koreans'] },
  { file: "Afrasiab - details from The Ambassadors' Painting 3 - great procession.JPG", hotspots: ['s-padam', 's-geese'] },
]

/** Keyword → hotspot mapping for files found by search. */
const KEYWORDS = [
  [/goguryeo|korea/i, ['w-koreans']],
  [/tibet/i, ['w-tibetans']],
  [/boar|simurgh|roundel/i, ['w-roundels']],
  [/chaganian|chach|inscription/i, ['w-inscription', 'w-iranian']],
  [/chinese (embass|emissar|envoy|delegat)|tang dynasty emissar|bolts? of silk|cocoon/i, ['w-chinese']],
  [/turk/i, ['w-turks-r']],
  [/geese|goose/i, ['s-geese']],
  [/padam|procession|horse sacrifice|riderless/i, ['s-padam']],
  [/camel/i, ['s-camel']],
  [/varkhuman.*(horse|rid)|king.*horse/i, ['s-king']],
  [/boat|empress|princess/i, ['n-boat']],
  [/hunt|leopard/i, ['n-hunt']],
  [/east wall|india|krishna|turtle/i, ['e-sphere']],
]

const SEARCHES = ['Afrasiab North Wall', 'Afrasiab South Wall', 'Afrasiab East Wall', 'Afrasiab West Wall', 'Afrasiab mural', 'Afrasiyab mural', 'Afrasiab murals Varkhuman', 'Afrosiab fresco', 'Afrasiab Ambassadors painting', 'Afrasiyab wall painting Samarkand']
const CATEGORIES = ['Category:Afrasiab murals', 'Category:Afrasiyab museum paintings', 'Category:Paintings of the Ambassadors', 'Category:Afrasiyab Museum']

const MUST = /afra|afro|varkhuman|ambassador|sogd/i
const MURAL = /mural|paint|fresco|wall|ambassador|delegate|envoy|emissar|varkhuman|officer|dignitar|procession|boat|hunt|goguryeo|korean|geese/i
const EXCLUDE = /plate|ceramic|coin|ruins?\b|citadel|boundary|\bview\b|building|ossuar|bowl|vessel|statue|map\b|exterior|entrance|facade|reconstitution|reconstruction|cort[eé]s|moctezuma|veracruz/i
const OK_LICENSE = /public domain|^pd|cc0|cc[- ]by(-sa)?[- ]\d|cc[- ]by(-sa)?$|attribution/i
const BAD_LICENSE = /nc|nd|fair use|non-free|copyrighted/i

const sleep = ms => new Promise(r => setTimeout(r, ms))
async function get(url, tries = 5) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA } })
      if (r.status === 429 || r.status >= 500) {
        const wait = Number(r.headers.get('retry-after')) * 1000 || 2000 * (i + 1)
        console.warn(`  ${r.status}, retrying in ${wait} ms`)
        await sleep(wait); continue
      }
      return r
    } catch (e) { console.warn('  network error', e.message); await sleep(2000 * (i + 1)) }
  }
  throw new Error('giving up: ' + url)
}
const api = async params => {
  const u = new URL(API)
  for (const [k, v] of Object.entries({ format: 'json', formatversion: '2', ...params })) u.searchParams.set(k, v)
  const r = await get(u.toString())
  await sleep(400)
  return r.json()
}
const strip = s => (s ?? '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, ' ').trim()
const slug = t => t.replace(/^File:/, '').replace(/\.[a-z]+$/i, '').normalize('NFKD').replace(/[^\w]+/g, '-').replace(/^-|-$/g, '').toLowerCase().slice(0, 60)
const nice = t => t.replace(/^File:/, '').replace(/\.[a-z]+$/i, '').replace(/_/g, ' ')

async function main() {
  await rm(OUT, { recursive: true, force: true })
  await mkdir(path.join(OUT, 'thumb'), { recursive: true })
  const titles = new Map() // title -> curated entry or null
  for (const c of CURATED) titles.set('File:' + c.file, c)

  for (const q of SEARCHES) {
    try {
      const d = await api({ action: 'query', list: 'search', srsearch: q, srnamespace: '6', srlimit: '50' })
      for (const s of d.query?.search ?? []) if (!titles.has(s.title)) titles.set(s.title, null)
    } catch (e) { console.warn('search failed:', q, e.message) }
  }
  for (const cat of CATEGORIES) {
    try {
      const d = await api({ action: 'query', list: 'categorymembers', cmtitle: cat, cmtype: 'file', cmlimit: '100' })
      for (const s of d.query?.categorymembers ?? []) if (!titles.has(s.title)) titles.set(s.title, null)
    } catch (e) { console.warn('category failed:', cat, e.message) }
  }
  console.log(`candidates: ${titles.size}`)

  // metadata in batches of 40
  const all = [...titles.keys()]
  const infos = []
  for (let i = 0; i < all.length; i += 40) {
    try {
      const d = await api({ action: 'query', prop: 'imageinfo', titles: all.slice(i, i + 40).join('|'), iiprop: 'url|size|mime|extmetadata', iiurlwidth: String(THUMB_W) })
      for (const p of d.query?.pages ?? []) if (p.imageinfo?.[0]) infos.push({ title: p.title, ii: p.imageinfo[0] })
    } catch (e) { console.warn('imageinfo failed', e.message) }
  }

  const picked = []
  for (const { title, ii } of infos) {
    const m = ii.extmetadata ?? {}
    const lic = strip(m.LicenseShortName?.value)
    const desc = strip(m.ImageDescription?.value)
    const curated = titles.get(title) ?? CURATED.find(c => 'File:' + c.file === title) ?? null
    const text = `${title} ${desc}`
    if (!/image\/(jpeg|png)/.test(ii.mime)) continue
    if (!OK_LICENSE.test(lic) || BAD_LICENSE.test(lic.replace(/attribution/i, ''))) { console.log('  skip (licence)', lic, '|', title); continue }
    if (!curated && (!MUST.test(text) || !MURAL.test(text) || EXCLUDE.test(title))) continue
    const hotspots = new Set(curated?.hotspots ?? [])
    const kw = `${title} ${desc.slice(0, 240)}`
    for (const [re, hs] of KEYWORDS) if (re.test(kw)) hs.forEach(h => hotspots.add(h))
    let wall = curated?.wall
    const ar = ii.width / ii.height
    if (!wall && ar > 2.4) for (const w of ['west', 'south', 'north', 'east']) if (new RegExp(`${w}(ern)? wall`, 'i').test(title)) wall = w
    picked.push({ title, ii, lic, desc, hotspots: [...hotspots], wall, curated: !!curated })
  }
  picked.sort((a, b) => Number(b.curated) - Number(a.curated))
  const keep = picked.slice(0, MAX_FILES)

  const manifest = []
  const used = new Set()
  for (const p of keep) {
    const m = p.ii.extmetadata ?? {}
    let id = slug(p.title)
    if (used.has(id)) id += '-' + createHash('md5').update(p.title).digest('hex').slice(0, 6)
    used.add(id)
    if (!reviewed.has(id)) continue
    const src = p.ii.thumburl && p.ii.width > THUMB_W ? p.ii.thumburl : p.ii.url
    try {
      const r = await get(src)
      if (!r.ok) { console.warn('  download failed', r.status, p.title); continue }
      const buf = Buffer.from(await r.arrayBuffer())
      if (buf.length > 40e6) { console.warn('  too large', p.title); continue }
      // re-encode: a web-sized image (≤2560 px, ~80 quality) and a small thumbnail for lists and grids,
      // so phones don't have to decode dozens of multi-megabyte originals
      const base = sharp(buf, { failOn: 'none' }).rotate()
      const main = await base.clone().resize({ width: THUMB_W, height: THUMB_W, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 80, mozjpeg: true }).toBuffer({ resolveWithObject: true })
      const thumb = await base.clone().resize({ width: 640, height: 640, fit: 'inside', withoutEnlargement: true })
        .jpeg({ quality: 74, mozjpeg: true }).toBuffer()
      const ext = 'jpg'
      await writeFile(path.join(OUT, `${id}.${ext}`), main.data)
      await writeFile(path.join(OUT, 'thumb', `${id}.jpg`), thumb)
      const w = main.info.width, h = main.info.height
      manifest.push({
        id, src: `photos/${id}.${ext}`, thumb: `photos/thumb/${id}.jpg`, width: w, height: h,
        title: strip(m.ObjectName?.value) || nice(p.title),
        description: p.desc.slice(0, 600),
        author: strip(m.Artist?.value) || 'Unknown photographer',
        credit: strip(m.Credit?.value).slice(0, 300),
        license: p.lic,
        licenseUrl: strip(m.LicenseUrl?.value) || null,
        page: p.ii.descriptionurl,
        hotspots: p.hotspots,
        wall: p.wall ?? null,
      })
      console.log('  ✓', p.lic.padEnd(14), p.title)
      await sleep(300)
    } catch (e) { console.warn('  error', p.title, e.message) }
  }
  await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify({ generated: new Date().toISOString(), source: 'Wikimedia Commons', photos: manifest }, null, 1))
  console.log(`saved ${manifest.length} photographs`)
}

// Use the reviewed set by default. Refresh metadata only when explicitly requested.
if (process.argv.includes('--refresh')) await main().catch(async e => {
  console.warn('photo fetch failed — using bundled museum images:', e.message)
  await mkdir(OUT, { recursive: true })
  await writeFile(path.join(OUT, 'manifest.json'), JSON.stringify({ generated: new Date().toISOString(), photos: [] }))
})

// Restore the reviewed photographs with their original metadata during Commons outages.
const file = path.join(OUT, 'manifest.json')
const data = process.argv.includes('--refresh') ? JSON.parse(await readFile(file, 'utf8')) : {source:'Wikimedia Commons',photos:[]}
await mkdir(path.join(OUT, 'thumb'), { recursive: true })
for (const bundle of ['wall-backup.json','gallery-1.json','gallery-2.json','gallery-3.json','gallery-4.json']) {
 for (const {photo,images} of JSON.parse(await readFile(new URL(bundle, import.meta.url),'utf8'))) {
  if (data.photos.some(item => item.id === photo.id)) continue
  for (const key of ['src','thumb']) await writeFile(path.join(OUT,key==='thumb'?'thumb':'',path.basename(photo[key])), Buffer.from(images[key],'base64'))
  data.photos.push(photo)
 }
}
console.log('Reviewed images:',data.photos.length)
await writeFile(file, JSON.stringify(data))
